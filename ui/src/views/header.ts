import { Array as Arr } from "effect"
import type { Html } from "effect/ui/html"

import type { AppPage } from "../components/app/model.ts"

export interface HeaderProps<M> {
  readonly page: AppPage
  readonly onPage: (page: AppPage) => M
}

const pages: ReadonlyArray<{ readonly page: AppPage; readonly label: string }> = [
  { page: "live", label: "Live arm" },
  { page: "motion", label: "How motion works" },
]

const Logo = <M>(h: Html.H<M>) =>
  h.span.class("logo").children(
    h.svg.attrs({ viewBox: "0 0 24 24", width: "22", height: "22", "aria-hidden": "true" }).children(
      h.path.attrs({ d: "M5 3v16h16" }),
      h.path.attrs({ d: "m5 19 6-6" }),
      h.path.attrs({ d: "m2 6 3-3 3 3" }),
      h.path.attrs({ d: "m18 16 3 3-3 3" }),
    ),
    h.span.children("Kine"),
  )

const ariaCurrent = (current: boolean) => {
  if (current) {
    return "page"
  }
  return "false"
}

export const Header = <M>(h: Html.H<M>, props: HeaderProps<M>) =>
  h.header.children(
    h.nav.class("nav").attr("aria-label", "Main navigation").children(
      Logo(h),
      h.div.class("nav-links").children(
        Arr.map(pages, ({ page, label }) =>
          h.button
            .key(page)
            .attr("type", "button")
            .class("nav-link", page === props.page && "is-current")
            .attr("aria-current", ariaCurrent(page === props.page))
            .on("click", props.onPage(page))
            .children(label),
        ),
      ),
    ),
  )
