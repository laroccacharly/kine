import * as Cloudflare from "@alchemy.run/cloudflare"
import { Effect } from "effect"

import { BACKEND_HEALTH_PATH, WORKER_HEALTH_PATH } from "./constants.ts"
import { backendHealth, workerHealth } from "./health.ts"
import { proxyToBackend } from "./proxy.ts"

/** The Worker's own answers first, then everything else forwarded to the backend. */
export const handleRequest = Effect.gen(function* handleRequest() {
  const request = yield* Cloudflare.Request
  const path = new URL(request.url).pathname
  if (path === WORKER_HEALTH_PATH) {
    return yield* workerHealth
  }
  if (path === BACKEND_HEALTH_PATH) {
    return yield* backendHealth
  }
  return yield* proxyToBackend
})
