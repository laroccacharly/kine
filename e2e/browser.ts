import { Effect } from "effect"
import { chromium, type Page } from "playwright"

import { BrowserActionFailed } from "./errors.ts"

/** Runs one Playwright call, failing with the action it was doing. */
export const browserAction = <A>(action: string, run: () => Promise<A>) =>
  Effect.tryPromise({ try: run, catch: (cause) => new BrowserActionFailed({ action, cause }) })

const launchBrowser = browserAction("launch chromium", () => chromium.launch())

/** A page in a fresh headless Chromium, closed with the test's scope. */
export const openPage = Effect.gen(function* openPage() {
  const browser = yield* Effect.acquireRelease(launchBrowser, (opened) => Effect.promise(() => opened.close()))
  return yield* browserAction("open a page", () => browser.newPage())
})

export type { Page }
