import { Component } from "effect/ui"
import { Layer } from "effect"

import { KineClient } from "#shared"
import { LoadArm, SaveMotion, SendTarget, WaitForBackend } from "./commands.ts"
import { AppDef } from "./definition.ts"
import { initialModel } from "./model.ts"
import { update } from "./update.ts"
import { appView } from "./view.ts"

const AppNoDeps = AppDef.make({
  init: ($) => $.set(initialModel).run(WaitForBackend.make()),
  update,
  view: appView,
})

const commandsLayer = Layer.mergeAll(WaitForBackend.layer, LoadArm.layer, SendTarget.layer, SaveMotion.layer).pipe(
  Layer.provide(KineClient.layer(globalThis.location.origin)),
)

export const App = AppNoDeps.pipe(Component.provide(commandsLayer))
