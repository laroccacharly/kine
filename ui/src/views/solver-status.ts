import { Array as Arr } from "effect"
import type { Html } from "effect/ui/html"

import type { ArmState, SolverResults } from "#shared"

export interface SolverStatusProps {
  readonly result: SolverResults | null
  readonly state: ArmState | null
  readonly failure: string | null
}

const Unit = <M>(h: Html.H<M>, unit: string) => {
  if (unit === "") {
    return null
  }
  return h.span.class("u").children(unit)
}

const Chip = <M>(h: Html.H<M>, key: string, value: string, unit: string, bad = false) =>
  h.div.key(key).class("chip", bad && "is-bad").children(
    h.span.class("ck").children(key),
    h.span.class("cv").children(value, Unit(h, unit)),
  )

const Row = <M>(h: Html.H<M>, key: string, value: string) =>
  h.div.key(key).class("row").children(h.dt.class("rk").children(key), h.dd.class("rv").children(value))

const metres = (value: number) => `${value.toFixed(2)} m`

const targetText = (state: ArmState | null) => {
  if (state === null) {
    return "none"
  }
  return `${metres(state.target.x)}, ${metres(state.target.y)}`
}

const jointsText = (solution: ReadonlyArray<number> | null) => {
  if (solution === null) {
    return "none"
  }
  return Arr.join(Arr.map(solution, (value) => value.toFixed(4)), ", ")
}

const statusText = (success: boolean) => {
  if (success) {
    return "ok"
  }
  return "fail"
}

const Results = <M>(h: Html.H<M>, result: SolverResults, state: ArmState | null) =>
  h.div.children(
    h.div.class("chips").children(
      Chip(h, "status", statusText(result.success), "", !result.success),
      Chip(h, "runtime", (result.runtime * 1000).toFixed(1), "ms"),
    ),
    h.dl.class("rows").children(
      Row(h, "reason", result.reason),
      Row(h, "target", targetText(state)),
      Row(h, "joints", jointsText(result.solution)),
    ),
  )

const Body = <M>(h: Html.H<M>, props: SolverStatusProps) => {
  if (props.failure !== null) {
    return h.p.class("notice is-bad").children(props.failure)
  }
  if (props.result === null) {
    return h.p.class("notice").children("Click the feed or send a target to run the solver.")
  }
  return Results(h, props.result, props.state)
}

export const SolverStatus = <M>(h: Html.H<M>, props: SolverStatusProps) =>
  h.section.class("solver").attr("aria-labelledby", "solver-heading").children(
    h.h2.attr("id", "solver-heading").class("label").children("Solver results"),
    Body(h, props),
  )
