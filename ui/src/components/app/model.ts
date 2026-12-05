import { Schema } from "effect"

import { ArmState, SolverResults } from "#shared"
import { DEFAULT_TARGET } from "../../constants.ts"

export const AppPage = Schema.Literals(["live", "motion"])
export type AppPage = typeof AppPage.Type

/** Which request a failure came from, so the page can say what went wrong. */
export const RequestAction = Schema.Literals(["load", "target", "motion"])
export type RequestAction = typeof RequestAction.Type

export const TargetField = Schema.Literals(["x", "y"])
export type TargetField = typeof TargetField.Type

export const MotionField = Schema.Literals(["max_speed_rad_s", "acceleration_rad_s2", "settle_rad"])
export type MotionField = typeof MotionField.Type

// What the fields hold as typed, parsed only when the form is sent.
const TargetDraft = Schema.Struct({ x: Schema.String, y: Schema.String })
const MotionDraft = Schema.Struct({
  max_speed_rad_s: Schema.String,
  acceleration_rad_s2: Schema.String,
  settle_rad: Schema.String,
})

export const AppModel = Schema.Struct({
  page: AppPage,
  // The backend sleeps on Modal after a quiet spell; nothing else is asked of it until it answers.
  backend: Schema.Literals(["starting", "ready"]),
  feed: Schema.Literals(["connecting", "live"]),
  arm: Schema.NullOr(ArmState),
  solver: Schema.NullOr(SolverResults),
  failure: Schema.NullOr(RequestAction),
  targetDraft: TargetDraft,
  motionDraft: MotionDraft,
  targetPending: Schema.Boolean,
  motionPending: Schema.Boolean,
})

export type AppModel = typeof AppModel.Type

export const initialModel: AppModel = {
  page: "live",
  backend: "starting",
  feed: "connecting",
  arm: null,
  solver: null,
  failure: null,
  targetDraft: DEFAULT_TARGET,
  motionDraft: { max_speed_rad_s: "", acceleration_rad_s2: "", settle_rad: "" },
  targetPending: false,
  motionPending: false,
}
