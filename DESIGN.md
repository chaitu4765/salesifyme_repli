---
name: SalesifyMe
description: Sales capability intelligence in motion
colors:
  brand-orange: "#D15000"
  logo-navy: "#051C54"
  background: "#F7F7F7"
  card: "#FFFFFF"
  foreground: "#1B1B1B"
  muted: "#686868"
  border: "#E9E9E9"
typography:
  display:
    fontFamily: "Public Sans, sans-serif"
    fontSize: "clamp(30px, 3.2vw, 46px)"
    fontWeight: 700
    lineHeight: 1.08
    letterSpacing: "-0.04em"
  body:
    fontFamily: "Public Sans, sans-serif"
    fontSize: "17px"
    lineHeight: 1.65
  mono:
    fontFamily: "IBM Plex Mono, monospace"
    fontSize: "11.5px"
    lineHeight: 1.75
rounded:
  hero-action: "12px"
  testimonial: "20px"
  navigation: "32px"
spacing:
  action-gap: "12px"
  card-gap: "18px"
  phone-inset: "24px"
components:
  button-primary:
    backgroundColor: "{colors.brand-orange}"
    textColor: "{colors.card}"
    rounded: "{rounded.hero-action}"
    padding: "12px 20px"
    height: "48px"
  button-secondary:
    backgroundColor: "{colors.card}"
    textColor: "{colors.foreground}"
    rounded: "{rounded.hero-action}"
    padding: "12px 20px"
    height: "48px"
---

# Design System: SalesifyMe

## Overview

SalesifyMe uses a light sales-intelligence interface with orange actions, dark text and real product demonstrations. The rebuild combines a centered particle hero, floating navigation, halftone footer, challenge parallax, rearrangeable product cards, role profiles, an alternating process timeline and a testimonial marquee.

The challenge bento/flip-card variant is removed. Its original four photo/text rows are restored, and mobile keeps their original static layout. New examples use SalesifyMe content rather than any unrelated demo people, claims or imagery from the supplied components.

[Editable Framer project](https://framer.com/projects/DWR9y7Z2cQDKmeRTYxOa). The project is an unpublished homepage rebuild; external public/authenticated routes remain original SalesifyMe destinations. See PRD.md, RESEARCH.md and VALIDATION.md for scope, evidence and validation limits.

## Colors

Use the original light surface #F7F7F7, white cards, #1B1B1B foreground, #686868 secondary text and #E9E9E9 borders. The original logo artwork's dominant solid colors are #051C54 navy and #D15000 orange; these are also the particle colors. The hero, navigation and footer remain light.

The original stylesheet at `research/salesifyme/source/ad70a9678b3edf54.css` remains authoritative for protected content, including its existing success, warning, chart and gradient treatments. Scope its retained rules beneath `.original-section`; do not globally restyle every source card to match a new component.

## Typography

The hero and body use Public Sans. Retained source headline classes use Onest and measurements may use IBM Plex Mono. The hero headline is 30–46px, 700 weight, 1.08 line height and −.04em tracking. On narrow screens it is 30px. Hero body is 17px desktop /16px narrow with 1.65 line height. Source sections keep their original type classes.

The new testimonial cards show full quotes at 16px/1.7. Footer labels and links use IBM Plex Mono at 11.5px with restrained tracking. Do not apply a global display font replacement to source content.

## Layout

Framer page `augiA20Il` has Desktop 1200px, Tablet 810px and Phone 390px variants. Shared layout `xln3zJjLE` contains the supplied navigation, page placeholder and supplied footer. All currently implemented pages use this layout; there is currently one homepage.

The hero uses a centered particle volume, with left copy at 4–28% and right copy at 72–96%, and centered assessment/demo actions below. “Transform Guesswork” and “Into Growth” occupy opposite flanks. The previous large left block, industry-first eyebrow and capability caption are omitted inside the authorized hero redesign.

Below 900px, hero text stacks above/below the particles. If that viewport is shorter than 980px, use a normal-flow 1080px scene with the stable opening logo so every action remains reachable. Desktop/tall viewports retain the local 300vh scroll sequence. The particle stage uses bounded scatter and coordinates that stay clear of the copy.

The enlarged particle artwork fits the space between the text columns and above the actions. Its scale accounts for the outer edges of the loose cloud, graph labels and rotating cube. Dot size increases with the formation so the wordmark stays legible.

The role selector sits above a single divided sheet. Desktop pairs the original photograph and role description with the KPI and gap chart. Below them, six benefits sit beside the outcomes and attributed quote. At widths up to 980px the sheet stacks, and at 680px the tabs form two columns. The stylesheet responds to the component’s own width in Framer. [Gong for Sales Teams](https://www.gong.io/solutions/sales) · [Linear Insights](https://linear.app/insights)

Challenge rows retain source order and alternating image/text arrangement. Parallax is desktop-only from 768px; phone retains static source rows. The process line is centered from 768px, with alternating text columns. Below that it uses a 48px marker column and one readable content column.

The original proof card straddles its section edge. A ResizeObserver reserves its lower overhang so all three statistics remain visible. Dashboard grid children can shrink; chart wrappers and responsive containers use available width, preserving internal table scrolling without whole-page phone overflow.

## Elevation & Depth

The navigation uses a subtle `0 6px 24px rgba(5,28,84,.07)` shadow and translucent white blur. Dragging lifts a source card using `0 24px 50px -16px rgba(5,28,84,.24)`. The particle cube uses actual projected depth rather than an oversized flat line. Existing source shadows remain local to their original cards.

## Shapes

Hero actions use 12px corners; the floating navigation is a 32px pill. Testimonial cards use 20px corners. Source cards retain their original rounded-2rem and other established silhouettes. Drag handles use inline SVG grips and 44×44px targets. Avoid replacing every radius with one universal value.

## Components

### Framer structure and editing

Five self-contained React components implement the page:

- `SalesifyHero.tsx`: particle logo/graph/cube, supplied kinetic-grid adaptation and scroll logic. Controls expose headline/copy, CTA labels/URLs, color, font, particle budget and local scroll extent.
- `OriginalSection.tsx`: generated source DOM/CSS, tabs, charts, original animations, restored challenge parallax, live product drag and process timeline. Section, initial persona/view and animation controls remain available. Data is editable in code rather than native individual canvas text layers.
- `SalesifyNavigation.tsx`: supplied Framer Motion pill with original product/platform/auth destinations.
- `SalesifyFooter.tsx`: supplied halftone footer with original footer destinations and editable wordmark/brand/motion controls.
- `SalesifyTestimonials.tsx`: source review data in the supplied two-row marquee pattern, editable heading/cycle/animation controls.

This is real DOM/canvas code in Framer, not an iframe of the live source. The source trackers and original application scripts are not executed. The local preview uses the same components with a small Framer API adapter.

### Hero motion

HeyZillion supplied the formation/dissolution and local scroll narrative reference. The renderer and geometry here are independently implemented. The first formation is the original SalesifyMe logo/wordmark, not the reference brain. [21st.dev Particle Hero](https://21st.dev/@designali-in/components/particle-hero), [Inspira Particle Image](https://inspira-ui.com/docs/en/components/special-effects/particle-image) and [Inspira Container Scroll](https://inspira-ui.com/docs/en/components/miscellaneous/container-scroll) inform the treatment; Vue source is not pasted into Framer React.

| Phase | Progress | Result |
| --- | --- | --- |
| Formation | .15s wait, 1.8s convergence | Original logo and wordmark, exact navy/orange; no crossing edges through lettering. |
| Scatter | .08–.28 | Bounded particle dissolution inside the center region. |
| Rising graph | .31–.53 | Eight rising bars with baseline/progress axes, illustrative rather than claimed data. |
| Cube | .70–.90 | Requested lattice cube, replacing the former long rising curve. |
| Release | End of local hero extent | Ordinary scrolling continues through all source content. |

Progress derives only from the hero rectangle and sticky viewport, with time-based smoothing and reverse scrolling. Do not intercept wheel/touch input or reset window scroll. Default budget is 6,000 particles, capped at 2,600 narrow; template has 5,837 artwork samples. DPR caps are 1.5 desktop/1.25 narrow. Local connections are bounded and precomputed.

The supplied kinetic grid uses 55px cells, a 260px pointer influence and 24px maximum warp. Local pointer/click response uses light navy/orange, edge pinning and expanding ripples. Pause/reduced motion, offscreen/background frame stopping and full listener/observer cleanup apply.

### Navigation and shared footer

The supplied navbar collapses after downward scrolling beyond 150px, and expands on click or after 80px upward travel. Keep nine product links, four platform anchors, mentors, plans, login and signup. Escape restores focus only when closing an open menu. Phone gets the full responsive menu.

The supplied footer has SalesifyMe's navy halftone wordmark on a light surface, orange spring displacement/click response, subtle grain, original tagline/copyright, six groups and all 23 original non-logo links. Its height follows its link content plus reserved wordmark space: six columns desktop, three medium, two phone. Cropping is intentional only for the decorative wordmark. Back to Top respects reduced motion. Place it in the shared layout rather than duplicating per page.

### Challenge parallax

Keep all four original rows and their matching photos, descriptions and impacts. The supplied feature-section scroll maps local row progress from “start end” to “center start.” Desktop text moves −50px→0 once at the column level; images fade in and clip from the left through 70% progress. Do not translate the descendant paragraph again. Below 768px and for reduced motion, restore the original static presentation.

### Live product card rearrangement

The supplied widget grid's exact tiling, fixed DOM order, touch hold and keyboard patterns wrap the original seven mounted cards. Source spans are 7×2, 5×2, 6×1, 6×1, 4×1, 4×1, 4×1 in twelve columns; rows size to real contents. Do not apply fixed square heights that crop the live UI.

Pointer movement lifts a card; touch handles hold 350ms first. Interior drop targets highlight. Alt + arrows rearrange by keyboard, with a live announcement. Placement settles over 380ms, reduced motion skips the transition. Keep DOM order/card contents mounted so messages, waveforms, SVGs, progress bars and original controls retain their state. Links/buttons do not start a card drag.

### Process timeline

Keep all four source steps, time labels, descriptions and “What Makes It Different” content. Desktop steps 1/3 occupy the left and 2/4 the right, with numbered markers and rail centered. Entry translates ±40px→0 with a 700ms fade and a 500ms marker pop. The rail fills according to local scroll progress. Phone uses one text column and a left rail. Reduced motion shows the complete static sequence.

### Testimonial marquee

Use the two original full quotes, portraits and attributions, plus all four source statistics and the privacy statement. The supplied marquee pattern uses two opposite rows, sufficient hidden decorative repeats to cover each viewport, hover/focus pause, touch pause and a global Pause/Resume button. Only the first unique pair is exposed to assistive technology. No line-clamping or invented demo reviews.

Default cycle is 32s. Focus resets the track for native keyboard browsing. Reduced motion and canvas use a static grid. Offscreen state combines intersection with document visibility. Observe live reduced-motion changes and clean up all subscriptions.

### Original dynamic data


| Component | Required behavior / original data |
| --- | --- |
| Navigation | Supplied floating pill. Nine original product links, four platform anchors, mentors/plans/auth actions. Downward scroll beyond 150px collapses to a circle. Click or 80px upward travel expands it. Light spring motion, Escape/outside dismissal, full phone menu. |
| Hero product proof | Original dashboard image, four floating metrics, and counters to 1,100+, 68%, 25%; counters animate once in view. |
| Sales Arena | Three original messages; active message cycles every 2,400ms, opacity 1 versus .55, scale 1 versus .98, .4s transition; original typing indication and 87/42/12 metrics. |
| Product SPI | Original six-axis radar: current 78/62/85/70/55/68; benchmark 95/88/92/89/82/87. Three original score bars and 72/100 overall. |
| Product SCI | Original transcript, labels and timestamp; 20 staggered waveform bars, 1.2s loop. |
| Tracer Bullet | W1–W6 heights 52/58/61/67/74/82%; bottom-origin entry, .8s with .08s stagger. |
| Pathfinder | Original three learning rows and 65% active progress. |
| Personas | Four selectable role profiles, each with its original photo, two challenges, six benefits, KPI, four gap-map bars, two outcomes and attributed quote. Arrow keys, Home and End switch roles and retain tab focus. Sales Leaders & VPs opens first. |
| Platform views | Manager: complete seven-person heatmap and source insight. Individual: original radar, labels, legend, bullets and insight. Default Manager. Arrow keys, Home and End operate tabs. |
| Learning | Source competency graphic, mapping connector, 73% learning progress, entry/draw animations and moving mapping signal. |
| Conversation intelligence | 40 animated bars, 10s scanner, delayed callouts at 3s and 8s, 15s looping visual progress; original filename, timestamps and talk/listen ratio. |
| Outcomes | Original two-series area chart, six monthly data points, original gradient fills and hover values. |
| Plans | All three original plans and features; comparison table keeps every check/cross icon. Actions target the original final CTA anchor. |

Radars do not gain hover tooltips: none are configured in the source. The large waveform’s play button and product-suite “Book a Demo” display are source visual controls without delivered click handlers. The recreation preserves those behaviors rather than inventing live audio, AI calls or backend submissions.

Exact datasets, source animation timing and mobile menu structure are recorded in `dynamic-data.json`, `chart-and-menu-config.json`, and `dynamic-inventory.md`. Randomized source waveform motion is recreated with bounded per-bar variation; a particular random frame is not a fidelity target.


### Source and verification

Complete source states and timing are archived in `research/salesifyme/browser-states.json`, `dynamic-data.json`, `dynamic-inventory.md` and `chart-and-menu-config.json`. The generator `scripts/build_original.py` reads source data and `framer/OriginalSection.runtime.tsx`; edit the runtime template before regeneration. `scripts/build_logo_points.py` preserves the kinetic-grid implementation when resampling the logo.

See VALIDATION.md for observed checks and limits. Framer has no code/publishing diagnostics at the recorded check. No production publication or domain replacement has occurred. External original routes have not been migrated.

## Do's and Don'ts

- Do preserve original source content and datasets outside explicitly requested design changes.
- Do use exact navy/orange particles and keep full copy clear of the hero geometry.
- Do keep the original mobile challenge arrangement and full testimonial text.
- Do preserve mounted live card contents during rearrangement.
- Don't restore the removed challenge bento or final long particle curve.
- Don't invent testimonials, performance metrics, backend activity or new public-route implementations.
- Don't spread new component styling into all original sections.
