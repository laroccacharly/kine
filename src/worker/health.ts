import { Config, Effect, Option, Schedule } from "effect"
import { HttpClient, HttpClientResponse, HttpServerResponse } from "effect/http"

import { BackendUrl } from "./backend-url.ts"
import {
  BACKEND_ATTEMPT_TIMEOUT,
  BACKEND_HEALTH_PATH,
  BACKEND_HEALTH_WAIT,
  BACKEND_RETRY_INTERVAL,
  SERVICE_UNAVAILABLE,
} from "./constants.ts"

/** The Worker's version, which `bun run deploy` waits for after deploying. */
export const workerHealth = Config.String("DEPLOY_VERSION").pipe(
  Effect.map((version) => HttpServerResponse.jsonUnsafe({ status: "ok", version })),
  Effect.orDie,
)

// Never fails: an unreachable, booting or slow backend is just not up yet.
const askBackendHealth = (backendUrl: string) =>
  HttpClient.get(new URL(BACKEND_HEALTH_PATH, backendUrl).href).pipe(
    Effect.flatMap(HttpClientResponse.filterStatusOk),
    Effect.timeout(BACKEND_ATTEMPT_TIMEOUT),
    Effect.as(true),
    Effect.orElseSucceed(() => false),
  )

/** Pings the backend's health until it answers, for up to BACKEND_HEALTH_WAIT; true once it has. */
const backendIsUp = Effect.gen(function* backendIsUp() {
  const backendUrl = yield* BackendUrl.pipe(Effect.orDie)
  const answered = yield* askBackendHealth(backendUrl).pipe(
    Effect.repeat({ until: (isUp) => isUp, schedule: Schedule.spaced(BACKEND_RETRY_INTERVAL) }),
    Effect.timeoutOption(BACKEND_HEALTH_WAIT),
  )
  return Option.isSome(answered)
})

const healthResponse = (isUp: boolean) => {
  if (isUp) {
    return HttpServerResponse.jsonUnsafe({ status: "ok" })
  }
  return HttpServerResponse.jsonUnsafe({ status: "starting" }, { status: SERVICE_UNAVAILABLE })
}

/**
 * The backend's health as the UI sees it: "ok" once the Modal container answers, else "starting" with a 503, so the
 * page renders right away and asks again while the container boots.
 */
export const backendHealth = backendIsUp.pipe(Effect.map(healthResponse))
