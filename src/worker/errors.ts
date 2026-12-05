import { Schema } from "effect"

/** The fetch to the Modal backend failed before it answered. */
export class BackendUnreachable extends Schema.TaggedError<BackendUnreachable, { readonly brand: unique symbol }>()(
  "BackendUnreachable",
  { url: Schema.String, cause: Schema.Unknown },
) {}

/** Modal answered 503: no backend container is up yet. */
export class BackendStarting extends Schema.TaggedError<BackendStarting, { readonly brand: unique symbol }>()(
  "BackendStarting",
  { url: Schema.String },
) {}
