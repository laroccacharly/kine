import type { Html } from "effect/ui/html"

export interface NumberFieldProps<M> {
  readonly id: string
  readonly label: string
  readonly unit: string
  readonly value: string
  readonly step: string
  // A positive field refuses zero and below before the form is sent.
  readonly min?: string
  readonly onInput: (value: string) => M
}

export const NumberField = <M>(h: Html.H<M>, props: NumberFieldProps<M>) =>
  h.div.class("field").children(
    h.label.attr("for", props.id).children(props.label, h.span.class("unit").children(props.unit)),
    h.input
      .attrs({ id: props.id, type: "number", step: props.step, required: "", inputmode: "decimal" })
      .attr("min", props.min)
      .value(props.value)
      .on("input", ({ value }) => props.onInput(value)),
  )
