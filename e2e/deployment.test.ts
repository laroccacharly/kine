import { describe, expect } from "bun:test"
import { Effect, Redacted } from "effect"
import { HttpClient } from "effect/http"

import { openPage } from "./browser.ts"
import { FRAME_SIZE } from "./constants.ts"
import { KineUrl } from "./kine-url.ts"
import { firstVideoFrame, loadApp } from "./page.ts"
import { effectTest } from "./run.ts"

const kineUrl = KineUrl.resolve.pipe(Effect.map(Redacted.value))

const backendHealth = Effect.fn("e2e.backendHealth")(function* (url: string) {
  const response = yield* HttpClient.get(new URL("/api/health", url).href)
  return { status: response.status, body: yield* response.json }
})

// Runs against a live deployment (KINE_URL), so the browser goes through the same proxy and WebRTC path as a visitor.
describe("deployment", () => {
  effectTest("serves the app", function* servesTheApp() {
    const page = yield* openPage
    yield* loadApp(page, yield* kineUrl)
  })

  effectTest("answers the backend's health once it is up", function* answersHealth() {
    expect(yield* backendHealth(yield* kineUrl)).toEqual({ status: 200, body: { status: "ok" } })
  })

  effectTest("streams a video frame to the page", function* streamsAFrame() {
    const page = yield* openPage
    yield* loadApp(page, yield* kineUrl)
    expect(yield* firstVideoFrame(page)).toEqual(FRAME_SIZE)
  })
})
