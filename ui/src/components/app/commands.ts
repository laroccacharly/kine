import { Command } from "effect/ui"
import { Effect, Schedule } from "effect"

import { JointMotionConfig, KineClient, TargetCommand } from "#shared"
import { BACKEND_RETRY_INTERVAL } from "../../constants.ts"
import { AppMessage } from "./messages.ts"

// Asks until the backend answers: a 503 while Modal boots it, or no answer at all, only means not yet.
export class WaitForBackend extends Command.Service<WaitForBackend>()("app/WaitForBackend", {
  success: AppMessage,
}) {
  static readonly layer = this.toLayer(
    Effect.gen(function* () {
      const client = yield* KineClient
      return () =>
        client.arm.health().pipe(
          Effect.retry({ schedule: Schedule.spaced(BACKEND_RETRY_INTERVAL) }),
          Effect.as(AppMessage.BackendReady()),
          Effect.orDie,
        )
    }),
  )
}

export class LoadArm extends Command.Service<LoadArm>()("app/LoadArm", { success: AppMessage }) {
  static readonly layer = this.toLayer(
    Effect.gen(function* () {
      const client = yield* KineClient
      return () =>
        client.arm.state().pipe(
          Effect.match({
            onSuccess: (state) => AppMessage.LoadedArm({ state }),
            onFailure: () => AppMessage.RequestFailed({ action: "load" }),
          }),
        )
    }),
  )
}

export class SendTarget extends Command.Service<SendTarget>()("app/SendTarget", {
  args: { target: TargetCommand },
  success: AppMessage,
}) {
  static readonly layer = this.toLayer(
    Effect.gen(function* () {
      const client = yield* KineClient
      return ({ target }) =>
        client.arm.setTarget({ payload: target }).pipe(
          Effect.match({
            onSuccess: (update) => AppMessage.SolvedTarget({ update }),
            onFailure: () => AppMessage.RequestFailed({ action: "target" }),
          }),
        )
    }),
  )
}

export class SaveMotion extends Command.Service<SaveMotion>()("app/SaveMotion", {
  args: { motion: JointMotionConfig },
  success: AppMessage,
}) {
  static readonly layer = this.toLayer(
    Effect.gen(function* () {
      const client = yield* KineClient
      return ({ motion }) =>
        client.arm.setMotionConfig({ payload: motion }).pipe(
          Effect.match({
            onSuccess: (state) => AppMessage.SavedMotion({ state }),
            onFailure: () => AppMessage.RequestFailed({ action: "motion" }),
          }),
        )
    }),
  )
}
