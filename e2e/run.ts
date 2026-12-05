import { BunServices } from "@effect/platform-bun"
import { it } from "bun:test"
import { Effect, Layer, type Scope } from "effect"
import { FetchHttpClient } from "effect/http"
import * as Credentials from "effect-lib/credentials"

const testLayer = Layer.mergeAll(BunServices.layer, FetchHttpClient.layer, Credentials.layer(Credentials.defaultKeyring()))

type TestServices = Layer.Success<typeof testLayer> | Scope.Scope

// One test written as an Effect: the generator runs in a scope that closes when the test ends, and a failure fails
// the test with its Cause.
export const effectTest = (
  name: string,
  body: () => Generator<Effect.Effect<any, any, TestServices>, void, never>,
): void =>
  // oxlint-disable-next-line effecttsgo/any-unknown-in-error-context -- a test fails with whatever its Effect fails with
  it(name, () => Effect.runPromise(Effect.gen(body).pipe(Effect.scoped, Effect.provide(testLayer))))
