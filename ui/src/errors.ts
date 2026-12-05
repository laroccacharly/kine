import { Schema } from "effect"

import type { RequestAction } from "./components/app/model.ts"

export class AppElementMissingError extends Schema.TaggedError<
  AppElementMissingError,
  { readonly brand: unique symbol }
>()("AppElementMissingError", {}) {
  override get message(): string {
    return "index.html has no #app element"
  }
}

/** The browser refused to start the video, e.g. an autoplay policy. */
export class VideoPlayRefusedError extends Schema.TaggedError<
  VideoPlayRefusedError,
  { readonly brand: unique symbol }
>()("VideoPlayRefusedError", { cause: Schema.Unknown }) {}

/** What the page says when a request to the backend fails. */
export const requestFailureMessage: Record<RequestAction, string> = {
  load: "Could not load the arm from the backend.",
  target: "Could not update the target.",
  motion: "Could not save the motion settings.",
}
