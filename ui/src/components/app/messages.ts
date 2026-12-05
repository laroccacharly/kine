import { UiSchema } from "effect/ui"
import { Schema } from "effect"

import { ArmState, TargetUpdate } from "#shared"
import { AppPage, MotionField, RequestAction, TargetField } from "./model.ts"

export const AppMessage = UiSchema.TaggedEnum({
  ClickedPage: { page: AppPage },
  BackendReady: {},
  LoadedArm: { state: ArmState },
  SolvedTarget: { update: TargetUpdate },
  SavedMotion: { state: ArmState },
  RequestFailed: { action: RequestAction },
  FeedLive: {},
  ClickedFeed: { x_px: Schema.Finite, y_px: Schema.Finite },
  UpdatedTargetField: { field: TargetField, value: Schema.String },
  UpdatedMotionField: { field: MotionField, value: Schema.String },
  SubmittedTarget: {},
  SubmittedMotion: {},
})

export type AppMessage = typeof AppMessage.Type
