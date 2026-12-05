import * as Cloudflare from "@alchemy.run/cloudflare"
import { Config, Effect } from "effect"
import { FetchHttpClient } from "effect/http"
import * as Deploy from "effect-lib/deploy"

import { BackendUrl } from "./backend-url.ts"
import { COMPATIBILITY_DATE, DEFAULT_DEV_PORT, UI_DIST, WORKER_NAME, WORKER_ROUTES } from "./constants.ts"
import { customDomain } from "./domain.ts"
import { handleRequest } from "./routes.ts"

// Serves the built UI from Cloudflare and forwards the API and WebRTC signaling to the Modal backend, waiting out its
// cold start so the page renders at once. The video itself flows browser <-> Modal over WebRTC, never through here.
export default class Worker extends Cloudflare.Worker<Worker>()(
  "Worker",
  Effect.gen(function* workerProps() {
    return {
      name: WORKER_NAME,
      main: import.meta.url,
      ...(yield* customDomain),
      compatibility: { date: COMPATIBILITY_DATE },
      dev: {
        port: yield* Config.Int("DEV_PORT").pipe(Config.withDefault(DEFAULT_DEV_PORT)),
        strictPort: true,
      },
      env: {
        // The commit deployed, read again when the Worker runs; this checkout's under `alchemy dev`.
        DEPLOY_VERSION: yield* Deploy.workerVersion(import.meta.dir),
        KINE_BACKEND_URL: yield* BackendUrl,
      },
      assets: {
        directory: UI_DIST,
        notFoundHandling: "single-page-application",
        runWorkerFirst: WORKER_ROUTES,
      },
    }
  }),
  // oxlint-disable-next-line effecttsgo/strict-effect-provide -- the Worker's entry point
  Effect.succeed({ fetch: handleRequest.pipe(Effect.provide(FetchHttpClient.layer)) }),
) {}
