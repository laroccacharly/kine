import { Array as Arr } from "effect"
import type { Html } from "effect/ui/html"

import type { ArmState, SolverResults } from "#shared"

export interface SolverStatusProps {
  readonly result: SolverResults | null
  readonly state: ArmState | null
  readonly failure: string | null
}

const statusText = (success: boolean) => {
  if (success) {
    return "Solved"
  }
  return "No solution"
}

// The joints are numbered from the base, as the feed draws them from the shoulder out.
const Joints = <M>(h: Html.H<M>, solution: ReadonlyArray<number> | null) => {
  if (solution === null) {
    return h.p.class("readout-empty").children("No joint angles")
  }
  return h.dl.class("readout-list is-joint").children(
    Arr.map(solution, (value, index) =>
      h.div.key(`joint-${index}`).class("readout-row").children(
        h.dt.children(`Joint ${index + 1}`),
        h.dd.children(value.toFixed(4), h.span.class("u").children("rad")),
      ),
    ),
  )
}

const Target = <M>(h: Html.H<M>, state: ArmState | null) => {
  if (state === null) {
    return null
  }
  return h.dl.class("readout-list is-target").children(
    h.div.key("x").class("readout-row").children(
      h.dt.children("Target x"),
      h.dd.children(state.target.x.toFixed(2), h.span.class("u").children("m")),
    ),
    h.div.key("y").class("readout-row").children(
      h.dt.children("Target y"),
      h.dd.children(state.target.y.toFixed(2), h.span.class("u").children("m")),
    ),
  )
}

const Results = <M>(h: Html.H<M>, result: SolverResults, state: ArmState | null) => [
  h.div.key("status").class("readout-status", !result.success && "is-bad").children(
    h.span.class("dot").attr("aria-hidden", "true"),
    statusText(result.success),
  ),
  h.p.key("runtime").class("readout-big").children(
    (result.runtime * 1000).toFixed(1),
    h.span.class("u").children("ms"),
  ),
  Joints(h, result.solution),
  Target(h, state),
  h.p.key("reason").class("readout-reason").children(result.reason),
]

const Body = <M>(h: Html.H<M>, props: SolverStatusProps) => {
  if (props.failure !== null) {
    return h.p.class("notice is-bad").children(props.failure)
  }
  if (props.result === null) {
    return h.p.class("notice").children("Click the feed or move the arm to a target to run the solver.")
  }
  return Results(h, props.result, props.state)
}

export const SolverStatus = <M>(h: Html.H<M>, props: SolverStatusProps) =>
  h.section.class("rail-section solver").attr("aria-labelledby", "solver-heading").children(
    h.h2.attr("id", "solver-heading").class("rail-title").children("Solver"),
    Body(h, props),
  )
