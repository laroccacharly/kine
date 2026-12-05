import { Array as Arr } from "effect"
import type { Html } from "effect/ui/html"

import type { MotionField, TargetField } from "../components/app/model.ts"
import { NumberField } from "./number-field.ts"

const submitLabel = (pending: boolean, idle: string, busy: string) => {
  if (pending) {
    return busy
  }
  return idle
}

export interface TargetFormProps<M> {
  readonly draft: { readonly x: string; readonly y: string }
  readonly pending: boolean
  readonly onInput: (field: TargetField, value: string) => M
  readonly onSubmit: M
}

export const TargetForm = <M>(h: Html.H<M>, props: TargetFormProps<M>) =>
  h.form.class("rail-section is-target").on("submit", () => props.onSubmit).children(
    h.h2.class("rail-title").children(h.span.class("ring").attr("aria-hidden", "true"), "Target"),
    h.div.class("field-pair").children(
      NumberField(h, {
        id: "target-x",
        label: "X",
        unit: "m",
        step: "any",
        value: props.draft.x,
        onInput: (value) => props.onInput("x", value),
      }),
      NumberField(h, {
        id: "target-y",
        label: "Y",
        unit: "m",
        step: "any",
        value: props.draft.y,
        onInput: (value) => props.onInput("y", value),
      }),
    ),
    h.button
      .attr("type", "submit")
      .class("btn solid")
      .disabled(props.pending)
      .children(submitLabel(props.pending, "Move arm", "Moving arm…")),
  )

export interface MotionFormProps<M> {
  readonly draft: Readonly<Record<MotionField, string>>
  readonly pending: boolean
  readonly onInput: (field: MotionField, value: string) => M
  readonly onSubmit: M
}

const motionFields: ReadonlyArray<{
  readonly field: MotionField
  readonly label: string
  readonly unit: string
  readonly step: string
}> = [
  { field: "max_speed_rad_s", label: "Max speed", unit: "rad/s", step: "0.05" },
  { field: "acceleration_rad_s2", label: "Acceleration", unit: "rad/s²", step: "0.05" },
  { field: "settle_rad", label: "Settle threshold", unit: "rad", step: "0.0001" },
]

export const MotionForm = <M>(h: Html.H<M>, props: MotionFormProps<M>) =>
  h.form.class("rail-section").on("submit", () => props.onSubmit).children(
    h.h2.class("rail-title").children("Motion"),
    Arr.map(motionFields, ({ field, label, unit, step }) =>
      NumberField(h, {
        id: `motion-${field}`,
        label,
        unit,
        step,
        min: "0",
        value: props.draft[field],
        onInput: (value) => props.onInput(field, value),
      }),
    ),
    h.button
      .attr("type", "submit")
      .class("btn line")
      .disabled(props.pending)
      .children(submitLabel(props.pending, "Save motion", "Saving motion…")),
  )
