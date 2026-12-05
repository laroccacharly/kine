import * as Cloudflare from "@alchemy.run/cloudflare"
import * as Alchemy from "alchemy"
import * as Effect from "effect/Effect"
import { encryptedState } from "effect-lib/alchemy"

import Worker from "./src/worker/index.ts"

export default Alchemy.Stack(
  "kine",
  {
    providers: Cloudflare.providers(),
    state: encryptedState,
  },
  Effect.gen(function* stack() {
    const worker = yield* Worker
    return { url: worker.url }
  }),
)
