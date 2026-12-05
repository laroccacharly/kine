import { Mount } from "effect/ui"

import { requestFailureMessage } from "../../errors.ts"
import { ArmFeed, type FeedEvent } from "../../mounts/arm-feed.ts"
import { MotionForm, TargetForm } from "#views/controls"
import { Header } from "#views/header"
import { MotionGuide } from "#views/motion-guide"
import { SolverStatus } from "#views/solver-status"
import { AppDef } from "./definition.ts"
import { AppMessage } from "./messages.ts"
import type { AppModel, RequestAction } from "./model.ts"

const feedMessage = (event: FeedEvent): AppMessage => {
  switch (event._tag) {
    case "Live":
      return AppMessage.FeedLive()
    case "Clicked":
      return AppMessage.ClickedFeed({ x_px: event.x_px, y_px: event.y_px })
  }
}

interface FeedStatus {
  readonly badge: string
  readonly title: string
  readonly text: string
}

const feedStatus = (model: AppModel): FeedStatus | null => {
  if (model.backend === "starting") {
    return { badge: "Starting backend", title: "Starting the backend", text: "The solver is waking up. This takes a few seconds after a quiet spell." }
  }
  if (model.feed === "connecting") {
    return { badge: "Connecting", title: "Waiting for the camera", text: "The arm feed appears once the signaling server connects. Disable your VPN if it never does." }
  }
  return null
}

// The video is only rendered once the backend is up, so its mount connects to a backend that answers.
const Video = AppDef.fragment((h, model: AppModel) => {
  if (model.backend === "starting") {
    return null
  }
  return h.video
    .attrs({ autoplay: "", muted: "", playsinline: "", "aria-label": "Arm camera, click to set the target" })
    .onMount(Mount.map(ArmFeed(), feedMessage))
})

const Waiting = AppDef.fragment((h, status: FeedStatus) =>
  h.div.class("stage-wait").children(
    h.span.class("spinner").attr("aria-hidden", "true"),
    h.p.class("stage-title").children(status.title),
    h.p.children(status.text),
  ),
)

const Overlay = AppDef.fragment((h, model: AppModel) => {
  const status = feedStatus(model)
  if (status === null) {
    return [
      h.span.key("badge").class("badge is-live").children(h.span.class("pulse"), "Live"),
      h.span.key("hint").class("lbl").children("Click the feed to set a target"),
    ]
  }
  return [
    Waiting(h, status),
    h.span.key("badge").class("badge").children(h.span.class("pulse"), status.badge),
  ]
})

const Feed = AppDef.fragment((h, model: AppModel) =>
  h.section.class("stage").attr("aria-label", "Arm feed").children(Video(h, model), Overlay(h, model)),
)

const failureText = (failure: RequestAction | null) => {
  if (failure === null) {
    return null
  }
  return requestFailureMessage[failure]
}

const Inputs = AppDef.fragment((h, model: AppModel) =>
  h.aside.class("rail").attr("aria-label", "Arm inputs").children(
    TargetForm(h, {
      draft: model.targetDraft,
      pending: model.targetPending,
      onInput: (field, value) => AppMessage.UpdatedTargetField({ field, value }),
      onSubmit: AppMessage.SubmittedTarget(),
    }),
    MotionForm(h, {
      draft: model.motionDraft,
      pending: model.motionPending,
      onInput: (field, value) => AppMessage.UpdatedMotionField({ field, value }),
      onSubmit: AppMessage.SubmittedMotion(),
    }),
  ),
)

const Results = AppDef.fragment((h, model: AppModel) =>
  h.aside.class("rail is-results").attr("aria-label", "Solver results").children(
    SolverStatus(h, {
      result: model.solver,
      state: model.arm,
      failure: failureText(model.failure),
    }),
  ),
)

// Hidden rather than removed on the other page, so the WebRTC connection outlives a look at the guide.
const Live = AppDef.fragment((h, model: AppModel) =>
  h.div.class("console", model.page !== "live" && "is-hidden").children(
    Inputs(h, model),
    Feed(h, model),
    Results(h, model),
  ),
)

const Guide = AppDef.fragment((h, model: AppModel) => {
  if (model.page !== "motion") {
    return null
  }
  return MotionGuide(h)
})

export const appView = AppDef.view((h, model) =>
  h.div.class("app").children(
    Header(h, { page: model.page, onPage: (page) => AppMessage.ClickedPage({ page }) }),
    h.main.class("wrap", model.page === "live" && "is-live").children(Live(h, model), Guide(h, model)),
  ),
)
