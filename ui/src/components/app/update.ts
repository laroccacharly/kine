import { Option, String as Str } from "effect"

import type { ArmState, JointMotionConfig } from "#shared"
import { AppDef } from "./definition.ts"
import { LoadArm, SaveMotion, SendTarget } from "./commands.ts"
import type { AppModel } from "./model.ts"

const parseFinite = (value: string): Option.Option<number> => {
  const parsed = Number(value)
  if (Str.trim(value) === "" || !Number.isFinite(parsed)) {
    return Option.none()
  }
  return Option.some(parsed)
}

const parsePositive = (value: string) => Option.filter(parseFinite(value), (parsed) => parsed > 0)

const targetDraftOf = (state: ArmState): AppModel["targetDraft"] => ({
  x: String(state.target.x),
  y: String(state.target.y),
})

const motionDraftOf = (state: ArmState): AppModel["motionDraft"] => ({
  max_speed_rad_s: String(state.motion.max_speed_rad_s),
  acceleration_rad_s2: String(state.motion.acceleration_rad_s2),
  settle_rad: String(state.motion.settle_rad),
})

const clickedPage = AppDef.update("ClickedPage", ($, { page }) => $.evolve({ page }))

const backendReady = AppDef.update("BackendReady", ($) => $.evolve({ backend: "ready" }).run(LoadArm.make()))

const loadedArm = AppDef.update("LoadedArm", ($, { state }) =>
  $.evolve({ arm: state, failure: null, targetDraft: targetDraftOf(state), motionDraft: motionDraftOf(state) }),
)

const solvedTarget = AppDef.update("SolvedTarget", ($, { update }) =>
  $.evolve({
    arm: update.state,
    solver: update.solver,
    failure: null,
    targetPending: false,
    targetDraft: targetDraftOf(update.state),
  }),
)

const savedMotion = AppDef.update("SavedMotion", ($, { state }) =>
  $.evolve({ arm: state, failure: null, motionPending: false, motionDraft: motionDraftOf(state) }),
)

const requestFailed = AppDef.update("RequestFailed", ($, { action }) =>
  $.evolve({
    failure: action,
    targetPending: (pending) => pending && action !== "target",
    motionPending: (pending) => pending && action !== "motion",
  }),
)

const feedLive = AppDef.update("FeedLive", ($) => $.evolve({ feed: "live" }))

const clickedFeed = AppDef.update("ClickedFeed", ($, target) =>
  $.evolve({ targetPending: true }).run(SendTarget.make({ target })),
)

const updatedTargetField = AppDef.update("UpdatedTargetField", ($, { field, value }) =>
  $.evolve({ targetDraft: { ...$.model.targetDraft, [field]: value } }),
)

const updatedMotionField = AppDef.update("UpdatedMotionField", ($, { field, value }) =>
  $.evolve({ motionDraft: { ...$.model.motionDraft, [field]: value } }),
)

// A field that doesn't parse leaves everything as it was; the inputs' own constraints say why.
const submittedTarget = AppDef.update("SubmittedTarget", ($) => {
  const x = parseFinite($.model.targetDraft.x)
  const y = parseFinite($.model.targetDraft.y)
  if (Option.isNone(x) || Option.isNone(y)) {
    return $
  }
  return $.evolve({ targetPending: true }).run(SendTarget.make({ target: { x: x.value, y: y.value } }))
})

const motionOf = (draft: AppModel["motionDraft"]): Option.Option<JointMotionConfig> =>
  Option.all({
    max_speed_rad_s: parsePositive(draft.max_speed_rad_s),
    acceleration_rad_s2: parsePositive(draft.acceleration_rad_s2),
    settle_rad: parsePositive(draft.settle_rad),
  })

const submittedMotion = AppDef.update("SubmittedMotion", ($) =>
  Option.match(motionOf($.model.motionDraft), {
    onNone: () => $,
    onSome: (motion) => $.evolve({ motionPending: true }).run(SaveMotion.make({ motion })),
  }),
)

// One handler per message: a new message does not compile until it has one here.
export const update = {
  ClickedPage: clickedPage,
  BackendReady: backendReady,
  LoadedArm: loadedArm,
  SolvedTarget: solvedTarget,
  SavedMotion: savedMotion,
  RequestFailed: requestFailed,
  FeedLive: feedLive,
  ClickedFeed: clickedFeed,
  UpdatedTargetField: updatedTargetField,
  UpdatedMotionField: updatedMotionField,
  SubmittedTarget: submittedTarget,
  SubmittedMotion: submittedMotion,
}
