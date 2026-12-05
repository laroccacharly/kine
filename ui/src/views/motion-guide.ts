import { Array as Arr } from "effect"
import type { Html } from "effect/ui/html"

const phases = [
  { step: "01", name: "Accelerate", range: "0.00–0.25 rad", speed: "0 → 1 rad/s", acceleration: "+2 rad/s²", share: 1 },
  { step: "02", name: "Cruise", range: "0.25–0.75 rad", speed: "1 rad/s", acceleration: "0 rad/s²", share: 2 },
  { step: "03", name: "Brake", range: "0.75–1.00 rad", speed: "1 → 0 rad/s", acceleration: "−2 rad/s²", share: 1 },
] as const

const PhaseBar = <M>(h: Html.H<M>) =>
  h.div.class("phase-bar").attr("aria-label", "Motion phases from zero to one radian").children(
    Arr.map(phases, (phase) =>
      h.div.key(phase.name).class("phase").attr("style", `flex: ${phase.share}`).children(phase.name),
    ),
  )

const PhaseSteps = <M>(h: Html.H<M>) =>
  h.div.class("how").children(
    Arr.map(phases, (phase) =>
      h.div.key(phase.name).class("hstep").children(
        h.span.class("hn").children(phase.step),
        h.h3.children(phase.name),
        h.dl.class("facts").children(
          h.dt.children("Position"), h.dd.children(phase.range),
          h.dt.children("Speed"), h.dd.children(phase.speed),
          h.dt.children("Acceleration"), h.dd.children(phase.acceleration),
        ),
      ),
    ),
  )

const Formula = <M>(h: Html.H<M>, kick: string, title: string, formula: string, text: string) =>
  h.div.key(title).class("card").children(
    h.span.class("label").children(kick),
    h.h3.children(title),
    h.p.class("formula").children(formula),
    h.p.children(text),
  )

export const MotionGuide = <M>(h: Html.H<M>) =>
  h.article.class("guide").children(
    h.div.class("intro").children(
      h.span.class("label").children("Joint motion"),
      h.h1.children("How each joint moves"),
      h.p.class("lede").children(
        "Each joint independently decides whether to accelerate, cruise, or brake on every 1/60-second trajectory step.",
      ),
    ),
    h.section.class("block").children(
      h.span.class("label kick").children("One-joint example"),
      h.p.children("Move 1 radian from rest with a 1 rad/s speed limit and 2 rad/s² acceleration."),
      h.div.class("scale-ends").children(h.span.children("0 rad"), h.span.children("target: 1 rad")),
      PhaseBar(h),
      PhaseSteps(h),
    ),
    h.section.class("block cards").children(
      Formula(
        h,
        "When braking starts",
        "Can it still stop in time?",
        "stopping distance = speed² / (2 × acceleration)",
        "1² / (2 × 2) = 0.25 rad, so at full speed braking starts 0.25 rad before the target, at 0.75 rad.",
      ),
      Formula(
        h,
        "What braking does",
        "Acceleration opposes speed",
        "new speed = speed + acceleration × Δt",
        "With −2 rad/s² applied every 0.1 s, speed falls from 1.0 to 0.8, 0.6, 0.4, 0.2, and 0 rad/s at the target.",
      ),
    ),
  )
