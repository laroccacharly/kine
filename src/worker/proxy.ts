import * as Cloudflare from "@alchemy.run/cloudflare"
import { Effect, Option, Schedule } from "effect"
import { HttpServerResponse } from "effect/http"

import { BackendUrl } from "./backend-url.ts"
import { BACKEND_RETRY_INTERVAL, BACKEND_RETRY_WINDOW, SERVICE_UNAVAILABLE } from "./constants.ts"
import { BackendStarting, BackendUnreachable } from "./errors.ts"

const BODYLESS_METHODS = new Set(["GET", "HEAD"])

/** The body read once, so every retry can send it again. */
const bufferBody = (request: Request) => {
  if (BODYLESS_METHODS.has(request.method)) {
    return Effect.succeedNone
  }
  // oxlint-disable-next-line ts-lint/no-try-promise -- the web Request's body has no Effect-native reader
  return Effect.promise(() => request.arrayBuffer()).pipe(Effect.asSome)
}

/** The same request, sent to the backend's origin. Its Upgrade header carries a WebSocket through. */
export const backendRequest = (request: Request, body: Option.Option<ArrayBuffer>, backendUrl: string): Request => {
  const incoming = new URL(request.url)
  const headers = new Headers(request.headers)
  headers.delete("host")
  return new Request(new URL(incoming.pathname + incoming.search, backendUrl), {
    method: request.method,
    headers,
    body: Option.getOrNull(body),
    redirect: "manual",
  })
}

// The global fetch, not HttpClient: only workerd's fetch hands back the WebSocket of an upgraded connection.
const fetchBackend = (request: Request) =>
  // oxlint-disable-next-line ts-lint/no-try-promise -- see above
  Effect.tryPromise({
    // oxlint-disable-next-line effecttsgo/global-fetch-in-effect -- see above
    try: () => fetch(request),
    catch: (cause) => new BackendUnreachable({ url: request.url, cause }),
  })

// oxlint-disable-next-line ts-lint/no-try-promise -- the web Response's body has no Effect-native canceller
const discardBody = (response: Response) => Effect.promise(() => response.body?.cancel() ?? Promise.resolve())

// Builds a fresh Request on each attempt: a sent one can't be sent again.
const forwardOnce = Effect.fn("worker.proxy.forwardOnce")(function* (
  incoming: Request,
  body: Option.Option<ArrayBuffer>,
  backendUrl: string,
): Effect.fn.Return<Response, BackendStarting | BackendUnreachable> {
  const request = backendRequest(incoming, body, backendUrl)
  const response = yield* fetchBackend(request)
  if (response.status === SERVICE_UNAVAILABLE) {
    yield* discardBody(response)
    return yield* new BackendStarting({ url: request.url })
  }
  return response
})

const isTransient = (error: BackendStarting | BackendUnreachable) =>
  error._tag === "BackendStarting" || error._tag === "BackendUnreachable"

const stillStarting = HttpServerResponse.jsonUnsafe({ status: "starting" }, { status: SERVICE_UNAVAILABLE })

/**
 * Forwards the request to the Modal backend, retrying while it has no container up, and returns its response
 * untouched: a raw Response keeps the WebSocket of a 101 upgrade, which a rebuilt one would drop.
 */
export const proxyToBackend = Effect.gen(function* proxyToBackend() {
  const request = yield* Cloudflare.Request
  const body = yield* bufferBody(request)
  const backendUrl = yield* BackendUrl.pipe(Effect.orDie)
  const response = yield* forwardOnce(request, body, backendUrl).pipe(
    Effect.retry({ schedule: Schedule.spaced(BACKEND_RETRY_INTERVAL), while: isTransient }),
    Effect.timeoutOrElse({
      duration: BACKEND_RETRY_WINDOW,
      orElse: () => Effect.fail(new BackendStarting({ url: request.url })),
    }),
  )
  return HttpServerResponse.raw(response)
}).pipe(Effect.catchTags({ BackendStarting: () => Effect.succeed(stillStarting), BackendUnreachable: () => Effect.succeed(stillStarting) }))
