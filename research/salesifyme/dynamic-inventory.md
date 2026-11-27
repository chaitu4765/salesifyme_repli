# Original SalesifyMe homepage — dynamic UI inventory

Captured 26 November 2026. Source: [SalesifyMe](https://salesifyme.com/). This document is an implementation inventory, not a claim of full runtime verification. Do not alter the original designs, copy, labels or sample data outside the new hero.

## Evidence and files

- Homepage server markup: `research/salesifyme/index.html`.
- Original stylesheet: `research/salesifyme/source/ad70a9678b3edf54.css`.
- Homepage component bundle: `research/salesifyme/source/page-61a2f4d3f233c792.js` (130,037 decoded characters).
- Header/footer/navigation bundle: `research/salesifyme/source/819-f9e86ce010b8c32a.js`.
- Exact extracted data: `research/salesifyme/dynamic-data.json`.
- All original publicly linked JavaScript chunks downloaded into `source/`; no authenticated source was accessed. Exact original URLs and SHA-256 hashes are in `source-manifest.json`.
- REA parent evidence `ev_59dba16c0cfcf23c55f29031f5cc4894d3b128471fa9447f3f3cc21092707817`; summary view `ev_e9868b96d1607a5145464d37acd7aa00e2ad33495925b7ab694256dcc006f02c`.
- REA parsed two selected bundles with zero parse failures and recovered 12 modules. Graph coverage is partial: 30 other inventoried files were not analyzed; semantic retention reached 8,000 nodes/file, with 4,340 semantic unknowns. Static observations do not prove runtime execution.

## Section order and anchors

There are 15 homepage `section` elements in server markup, followed by the footer:

1. Hero (no ID): headline, source dashboard and floating metrics, in-view counters.
2. `#problem`: four alternating challenge image/copy rows.
3. Product suite (no ID): asymmetric bento with five interactive-looking demonstrations.
4. `#personas`: four true interactive tabs.
5. `#platform-views`: manager and individual true interactive tabs.
6. `#how-it-works`: four-step timeline.
7. Learning management (no ID): animated competency mapping and 73% progress.
8. `#voice-intelligence`: animated waveform/scan and delayed behavior tags.
9. `#differentiation`: six differentiator images with copy.
10. `#outcomes`: line-chart case study and exact metrics.
11. `#mentors`: three mentor profile cards and destination link.
12. `#pricing`: three plans and feature comparison.
13. Security (no ID): three security/privacy/governance columns.
14. `#testimonials`: original quotes, generic source portraits, proof metrics.
15. `#book-demo`: final CTA and static sample metrics.

The original `#book-demo` target **does exist**. Pricing actions scroll to the final CTA section; it is not a broken anchor. Preserve the exact existing semantics.

## Header and menus

Header is a real interactive component, animated with Framer Motion in the source. It hides by translating `y:-100%` when scrolling downward beyond 150px, and reappears on upward scrolling. Preserve its white/light original style, original logo assets and rounded orange Get Started action.

Desktop Products menu is a Radix menu. It displays a five-column grid, 1000px maximum width with 32px viewport clearance, and these nine product links (exact subtitles/hrefs are also in the JSON):

| Product | Subtitle | Route |
| --- | --- | --- |
| SPI Core | Skill Assessment | `/products/spi-core` |
| Pathfinder | Personalised Growth Plans | `/products/pathfinder` |
| Sales Arena | AI Roleplay Practice | `/products/sales-arena` |
| SCI | Call Conversation Intelligence | `/products/sci` |
| Scout | AI Hiring Interviews | `/products/scout` |
| Vault | Content Resource Library | `/products/vault` |
| LMS | Extended Learning Modules | `/products/lms` |
| Tracer Bullet | Progress Tracking | `/products/tracer-bullet` |
| Communication | Team Collaboration | `/products/communication` |

The Platform menu links to `/#personas`, `/#platform-views`, `/#how-it-works`, `/#outcomes`. The mobile toggle opens/closes a drawer. The delivered mobile JSX maps the Platform group and Mentors/Plans/Login/Get Started; it does **not** map the desktop Products grid into the mobile drawer. Copy this behavior unless a separate change is authorized. Menu links close the drawer.

## Product-suite animated demonstrations

These are visual demonstrations, not live application sessions. The homepage component bundle has **zero direct `onClick` or `onMouse` handlers**. Do not invent actual AI sessions, audio processing, or submitted demo forms behind visual controls.

### Sales Arena

Three rendered messages stay present. An active-message index cycles every **2400ms**, modulo three. Active message opacity 1/scale 1; others opacity .55/scale .98; transition .4s. All enter at y=4→0. Three typing dots bounce y=[0,-4,0] over .7s forever, with 0/.2/.4s delays.

Exact messages and avatars are in `roleplayMessages` in the JSON. The sample stats are Score 87/100, Talk Ratio 42%, Scenarios 12 done. The colored Live Session dot pulses.

### SPI Performance Index

Recharts radar compares You versus Top 10% across Discovery 78/95, Negotiation 62/88, Closing 85/92, Product 70/89, CRM 55/82, Strategy 68/87. Preserve original orange current fill .35 opacity and dashed indigo benchmark fill .08 opacity. The three visible metric rows Discovery 78, Negotiation 62, Closing 85 animate widths from zero in-view, 1.2s easeOut. Overall SPI Score 72/100, 46 scenarios, +8 this month.

### SCI Conversation Intelligence

Twenty waveform bars animate heights [.5×base, base, .5×base], 1.2s easeInOut forever, stagger .06s×index. Exact base heights: [6,14,8,18,10,22,12,16,8,20,14,10,18,8,24,12,16,6,20,14]. Timestamp 3:42. Transcript and tags remain original source text.

### Tracer Bullet

Six W1–W6 bars with exact heights [52,58,61,67,74,82]% grow scaleY 0→1 from their bottom edge in-view, .8s easeOut and .08s stagger. Static sample headline 82, +12% this week; Velocity +12%, Consistency 94%, Rank #3.

### Pathfinder

Original rows Discovery Mastery, Objection Handling (active, 65%), Closing Techniques. Active progress fills from 0→65% over 1.2s in-view. Original “AI-mapped to your SPI gaps” and Auto-updated footer retained.

The product-suite title has an in-view opacity/y reveal, .6s, from y=24; its content panels are original hover-elevation surfaces. The “Book a Demo” action in this bento is a styled `div` without delivered click behavior. Preserve its source behavior or log a separate requested fix.

## Persona tabs

True Radix tabs, default `sales-leaders`. No automatic role rotation is present in the component. Exact content for all four states is in `personas` in `dynamic-data.json`, including images, descriptions, challenges, six benefits per persona, metric title/value, two outcomes, quote and author. Do not reuse the leader text in all four states.

| ID | Title | Image | Metric |
| --- | --- | --- | --- |
| sales-leaders | Sales Leaders & VPs | `/sl-img.png` | Avg. Team SPI Score 4.12 |
| sales-managers | Sales Managers | `/sm-img.png` | Team Completion Rate 89% |
| enablement-directors | Enablement Directors | `/ed-img.png` | Training Program ROI 3.5x |
| revops-leaders | RevOps Leaders | `/rl-img.png` | Forecast Accuracy Lift +12% |

The component includes a decorative aggregate gap map in each role view. Browser DOM capture is needed for the exact resolved SVG geometry and colored cells. Use actual captured markup, not a new invented heatmap.

## Manager / individual analytics tabs

Default `manager`. Manager is the original seven-person five-competency heatmap (Amit V., Priya K., Ravi S., Jaya M., Vikas T., Ananya S., Rohan M.), with original coaching insight. Preserve colored dots **and** numeric percentages.

Individual is a Recharts radar. Exact dataset in `individualRadar` JSON:

| Competency | Current Rep | Top Performer |
| --- | --- | --- |
| Discovery | 85 | 90 |
| Negotiation | 48 | 85 |
| Closing | 65 | 88 |
| Product Knowledge | 82 | 75 |
| Objection Handling | 52 | 80 |
| Pipeline Rigour | 78 | 92 |

Individual text: “Know exactly where you stand — and how to grow.” Description: “Every sales rep receives a personalized capability profile, benchmarked against their team and top performers.” Six original bullets: Total capability score (SPI Score); Rank inside their team; Strongest competencies; Improvement areas; Personalized Action Plan; Benchmarking vs. Top 10% performers. Exact original insight: “A rep may excel in Product Knowledge & Discovery but score low in Objection Handling & Negotiation, creating a deal-conversion bottleneck. SalesifyMe highlights this automatically.”

## Learning-management motion

Section activates once at 30% in-view. Numeric progress animates 0→73 over 1s. Original capability diamond draws pathLength 0→1 / opacity 0→1 over 1.5s, delay .3s. Marker appears with a spring after 1.2s. Dashed mapping connector draws over 1s with 1.5s delay; a dot travels its path every 2s, delay 2s. Learning-card entrance x=20→0, opacity 0→1, blur 10px→0 over .8s after 2s; progress bar animates width 0→73% over 2s after 2s. Preserve wording and competency labels.

## Voice-intelligence motion

Forty waveform bars animate once the section is in-view: randomized ranges 30–70%, then 10–90%, then 30–70%; duration 1–3s, infinite easeInOut. Scanner moves left 0→100% over 10s repeatedly. First callout appears at 3s, second at 8s; .5s opacity/scale/y reveal. Playback progress fills 0→100% over 15s repeatedly. Button is visually rendered without a source click handler; do not claim real audio plays. Preserve sample filename, 02:14/04:45 timeline, original callout timestamps and talk-to-listen ratio.

## Charts, counters, static content

Case-study Recharts data in `caseStudy`: Month 1 before/after 45/48; Month 2 52/55; Month 3 48/62; Month 4 61/75; Month 5 55/82; Month 6 65/89. It is an **AreaChart** with two monotone Area series, not a plain LineChart. Results and outcome strips are in JSON. Capture rendered chart geometry and hover tooltip states through the browser to reproduce them; SSR can leave responsive Recharts containers without actual SVG. Detailed props, gradients and tooltip-resolution rules are in `chart-and-menu-config.json`.

In-view counters use IntersectionObserver threshold .1, once, and 75 increments at 20ms (~1.5s). The source hero/proof values are 1,100+, 68%, 25%. Root SSR contains zeroes until hydration/in-view, so do not freeze a zero-only proof strip when rebuilding.

Mentors, pricing, security, testimonials, and final CTA are source content surfaces with links and CSS hover states. No additional homepage click-state handlers are present in the selected page bundle. The pricing comparison table’s check/cross icons are meaningful content, not blanks. Preserve them from SVG/DOM, since text extraction omits them.

## Exact style authority

Do not approximate the incumbent with Firecrawl’s small branding summary. Use the original CSS and DOM class strings. The exact light variables are in `lightTokens` JSON. Main values: primary HSL 22.97 100% 40.98% (#D15000), text #1B1B1B, muted text #686868, surface #F7F7F7, cards white, border #E9E9E9. Original CSS includes heading and data type classes, custom semantic colors, and responsive utilities. Original fonts include Public Sans, Onest and IBM Plex Mono; use each original class rather than applying the hero font globally.

Container breakpoints: max widths 640/768/1024/1280/1536px at matching minimum viewport widths. Many sections separately use max-w-7xl (1280px). Some original class strings use `max-7xl` (without w); preserve actual computed layout rather than silently normalizing typos.

## Remaining capture requirements

Needed browser evidence: all four selected persona panels; individual dashboard SVG and legend; case-study SVG and tooltip; desktop Products/Platform menu states; mobile drawer; waveform/tag appearance; source section bounds at desktop/phone. The product and individual radars have **no configured tooltip**; the individual radar includes a Recharts Legend (default horizontal/center/bottom, iconSize 14). The JSON/source analysis fully recovers textual data, but static markup cannot establish the final responsive chart geometry or every interaction’s rendered appearance. These limits must remain explicit until browser verification is completed.
