import { Schema } from "effect"

// The Python backend's arm resources (python/src/kine/arm_api.py), as the UI reads and writes them.

export const TipPosition = Schema.Struct({ x: Schema.Finite, y: Schema.Finite })
export type TipPosition = typeof TipPosition.Type

export const JointMotionConfig = Schema.Struct({
  max_speed_rad_s: Schema.Finite,
  acceleration_rad_s2: Schema.Finite,
  settle_rad: Schema.Finite,
})
export type JointMotionConfig = typeof JointMotionConfig.Type

export const ArmState = Schema.Struct({ target: TipPosition, motion: JointMotionConfig })
export type ArmState = typeof ArmState.Type

export const SolverResults = Schema.Struct({
  success: Schema.Boolean,
  solution: Schema.NullOr(Schema.Array(Schema.Finite)),
  reason: Schema.String,
  runtime: Schema.Finite,
})
export type SolverResults = typeof SolverResults.Type

/** A target in metres, or a pixel of the rendered frame the backend maps to one. */
export const WorldTarget = Schema.Struct({ x: Schema.Finite, y: Schema.Finite })
export const PixelTarget = Schema.Struct({ x_px: Schema.Finite, y_px: Schema.Finite })
export const TargetCommand = Schema.Union([WorldTarget, PixelTarget])
export type TargetCommand = typeof TargetCommand.Type

export const TargetUpdate = Schema.Struct({ state: ArmState, solver: SolverResults })
export type TargetUpdate = typeof TargetUpdate.Type

export const Health = Schema.Struct({ status: Schema.Literal("ok") })
export type Health = typeof Health.Type
