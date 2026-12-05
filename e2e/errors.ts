import { Schema } from "effect"

/** Playwright failed to launch, navigate or query the page. */
export class BrowserActionFailed extends Schema.TaggedError<BrowserActionFailed, { readonly brand: unique symbol }>()(
  "BrowserActionFailed",
  { action: Schema.String, cause: Schema.Unknown },
) {}

/** The deployment never served the page with its bundle. */
export class AppNotServed extends Schema.TaggedError<AppNotServed, { readonly brand: unique symbol }>()(
  "AppNotServed",
  { url: Schema.String },
) {}
