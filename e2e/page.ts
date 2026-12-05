import { Duration, Effect, Schedule } from "effect"

import { browserAction, type Page } from "./browser.ts"
import { BUNDLE_SCRIPT, FIRST_FRAME_TIMEOUT, PAGE_LOAD_TIMEOUT, PAGE_RELOAD_INTERVAL } from "./constants.ts"
import { AppNotServed, type BrowserActionFailed } from "./errors.ts"

export interface FrameSize {
  readonly width: number
  readonly height: number
}

const bundleScriptCount = Effect.fn("e2e.page.bundleScriptCount")(function* (page: Page, url: string) {
  yield* browserAction("load the app", () => page.goto(url, { timeout: Duration.toMillis(PAGE_LOAD_TIMEOUT) }))
  return yield* browserAction("find the bundle", () => page.locator(BUNDLE_SCRIPT).count())
})

const requireBundle = Effect.fn("e2e.page.requireBundle")(function* (
  page: Page,
  url: string,
): Effect.fn.Return<void, AppNotServed | BrowserActionFailed> {
  if ((yield* bundleScriptCount(page, url)) === 0) {
    return yield* new AppNotServed({ url })
  }
})

/** Loads the app until it has its bundle: a cold container first answers with a page that never gets it. */
export const loadApp = (page: Page, url: string) =>
  requireBundle(page, url).pipe(
    Effect.retry({ schedule: Schedule.spaced(PAGE_RELOAD_INTERVAL), while: (error) => error._tag === "AppNotServed" }),
    Effect.timeoutOrElse({ duration: PAGE_LOAD_TIMEOUT, orElse: () => Effect.fail(new AppNotServed({ url })) }),
  )

const hasDecodedFrame = () => {
  const video = document.querySelector("video")
  return video !== null && video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA && video.videoWidth > 0
}

const decodedFrameSize = (): FrameSize => {
  const video = document.querySelector("video")
  return { width: video?.videoWidth ?? 0, height: video?.videoHeight ?? 0 }
}

/** Waits for the WebRTC feed to decode a frame in the page's player, and returns that frame's size. */
export const firstVideoFrame = Effect.fn("e2e.page.firstVideoFrame")(function* (page: Page) {
  yield* browserAction("wait for a video frame", () =>
    page.waitForFunction(hasDecodedFrame, null, { timeout: Duration.toMillis(FIRST_FRAME_TIMEOUT) }))
  return yield* browserAction("read the frame size", () => page.evaluate(decodedFrameSize))
})
