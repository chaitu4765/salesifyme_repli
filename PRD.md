# SalesifyMe recreation — product requirements

Status: implementation brief and editable Framer homepage rebuild. Date: 26 November 2026, Asia/Kolkata.

## 1. Approved scope

Recreate SalesifyMe from its existing public website. Redesign the homepage hero and the user-approved navigation and interaction exceptions, adding the particle formation, dissolution, and scroll-linked visual storytelling inspired by HeyZillion, implemented in an editable Framer project. All other homepage content retains the original SalesifyMe design and data. The approved exceptions are the supplied navbar, original challenge rows with desktop parallax, and draggable wrappers around the unchanged live product cards.

The user’s later instruction overrides the initial broad request to improve the site. Competitor research informs the hero. Later explicit user requests additionally authorize the supplied navbar, challenge parallax and draggable product grid; they do not authorize unrelated redesign.

| Area | Required treatment |
| --- | --- |
| Homepage hero | New visual composition and contained particle/scroll sequence; SalesifyMe identity, product meaning, headline, CTA labels, and destinations preserved. |
| Header/navigation | Use the supplied animated pill navbar. Retain SalesifyMe logo, nine product links, four platform links, mentors, plans, login and signup destinations. |
| Homepage after hero | Preserve original order and data. The challenge uses the original photo rows with desktop parallax. The product suite supports drag and reorder. Role profiles use a responsive tabbed layout with their original photos, copy, metrics and charts. Further motion and shared layout requirements appear below. |
| Other public pages | Exact source-led recreation; no redesign, content rewriting, or new motion. |
| Authentication and application routes | Keep the existing application as the destination; no replacement backend or authenticated product implementation is authorized by this brief. |

This delivery includes requirements, design/motion specifications, source evidence, and an editable Framer homepage: the new hero plus the original dashboard/proof, all 14 following homepage sections, the supplied animated navigation and shared halftone footer. Other public and authenticated routes remain original SalesifyMe destinations; their full migration is separate work.

## 2. Product and audience

The source homepage describes a sales capability platform: assessment through SPI, targeted practice through Sales Arena, call analysis through SCI, learning through Pathfinder/LMS, and ongoing measurement through Tracer Bullet. The primary conversion audience is a sales leader or manager evaluating the platform; individual reps also enter through the free-assessment CTA. Existing audience tabs also include enablement and RevOps.

The hero must answer three questions: what SalesifyMe does, how its capability intelligence helps sales teams, and how to start an assessment or watch the demo. Keep the existing message “Transform Guesswork Into Growth.”

## 3. Current-site findings

Observed homepage strengths: complete product narrative, interactive persona and dashboard examples, explicit plan segmentation, mentorship, and two clear hero actions. The source presents substantial product detail and a distinctive orange brand.

Hero opportunity: the current centered headline, grid background, and large dashboard image communicate a familiar software landing page. A particle formation of the original SalesifyMe logo establishes the brand; particles becoming a rising capability graph can explain how scattered signals become useful coaching information.

Observed issues are recorded without changing protected content: repeated statistics across multiple sections; placeholder `#` destinations in resources and social links pointing to platform homepages; generic testimonial portraits; pricing CTAs targeting the existing final `#book-demo` section; differing descriptions of the 25% metric. These are source observations, not permission to fix or harmonize them. Any later corrections need a separate scope decision.

## 4. Hero content contract

| Element | Preserve/use |
| --- | --- |
| Main headline | Transform Guesswork Into Growth |
| Supporting line | The Science Behind Sales Success |
| Description | Know exactly where your team stands and how to elevate them. |
| Primary CTA | Start Your Free Assessment → `https://salesifyme.com/signup` |
| Secondary CTA | Watch 2-Minute Demo → original YouTube destination, including its supplied query string. |
| Original dashboard | `https://salesifyme.com/Hero-dashboard.png` |
| Original hero statistics | Win Rate +25%; Skill Growth 68%; Coaching ROI 3.5x; Deal Velocity +15%. Preserve labels and values where reused. |
| Existing proof row | 1,100+ sales professionals assessed; 68% average skill improvement; 25% win-rate boost across teams. |

Do not invent performance results, customer logos, integrations, ratings, certification badges, or claims. The existing “Industry’s First” statement is source copy, not an independently verified market position. Any omission or rearrangement inside the hero must be explicit in the implementation; changes cannot leak into protected sections.

## 5. Functional requirements

| ID | Priority | Requirement and acceptance |
| --- | --- | --- |
| H-01 | P0 | Editable Framer hero exists on a real page with desktop, tablet, and phone breakpoints. Content and motion controls are exposed. |
| H-02 | P0 | Visible particles form a recognizable SalesifyMe logo sampled from the original artwork, disperse into a wider field on scroll, and reform into a rising graph followed by the requested lattice cube. This must be an animated render, not a video or static picture. |
| H-03 | P0 | Motion progress depends on the hero’s own scroll extent. Scrolling down and back up reverses the sequence predictably. No wheel/touch interception, forced scroll reset, or whole-document progress dependency. |
| H-04 | P0 | Scope all pinning and rendering to the hero. The scene releases before the original challenge section and does not add motion to protected content. |
| H-05 | P0 | Both original CTA labels and URLs work with pointer and keyboard. Text and actions remain readable while particles move. |
| H-06 | P0 | Reduced motion presents a stable logo/capability illustration and ordinary content flow; disabling animation never hides the offer or actions. |
| H-07 | P0 | Phone layout preserves complete text and touch targets without horizontal scrolling. Decorative particles yield space to content. |
| H-08 | P1 | Pointer movement adds restrained depth/parallax on fine pointers. It must not be required to understand or use the hero. |
| H-09 | P1 | Pause animation when hidden, offscreen, or paused by the visitor; cancel frames/listeners on unmount. Limit particle density and pixel ratio on smaller devices. |
| H-10 | P1 | Preserve the existing dashboard asset as the final hero product anchor, rather than replacing actual product evidence with invented UI. |

## 6. Protected homepage inventory

The exact extracted text is retained in `research/salesifyme/homepage-content.md`. Preserve these sections in this order after the hero:

1. Challenge: “Sales Performance Is Visible. Sales Capability Is Not.” Four original problem panels and their images.
2. Product suite: Sales Arena, SPI, SCI, Tracer Bullet, Pathfinder, original UI examples and platform-results strip.
3. User profiles retain the four original role tabs and every tab’s content. The selected role brings its photograph, primary challenges, KPI and capability gap map together. The benefits, two strategic outcomes and attributed executive quote remain visible within each profile.
4. Analytics: manager/individual tabs, original heatmap, named sample rows and insight.
5. Process: the four original assessment/report/action/reassessment steps.
6. Learning management: competency gaps, curriculum mapping, original progress example.
7. Sales conversation intelligence: original waveform, timestamps, ratios, behavioral tags, controls.
8. Differentiation: six original differentiators and image assets.
9. Strategic impact: original case study, charts, figures, and captions.
10. Expert mentorship: original mentor names, bios, specialties, ratings, links.
11. Plans: Pilot Pack, Growth Program, Executive Suite, features and comparison table.
12. Security: original security/privacy/governance content.
13. Testimonials: original statements, roles, portraits, metrics, privacy line.
14. Final conversion section: original copy, CTA and sample performance panel.
15. Footer: original columns, links, legal copy, logos and social destinations.

Preserve interactive states as well as the first visible state. Do not flatten tabs, comparison tables, menus, media controls, or forms into screenshots.

## 7. Page and route preservation

Public sitemap-discovered routes include `/about`, `/careers`, `/contact`, `/mentors`, `/issc-2025`, `/privacy-policy`, `/terms-of-service`, and `/products/{spi-core,pathfinder,sales-arena,sci,scout,vault,lms,tracer-bullet,communication}`. Authentication routes include `/login`, `/signup`, and `/forgot-password`.

The sitemap also lists logged-in representative, leader, and admin routes. Their presence in a sitemap does not establish public access or captured content. Do not infer or fabricate their designs. Preserve links to the existing application until separately supplied source/access enables a faithful migration. Capture each public page and its responsive/interactive states before implementing it; the homepage snapshot alone is insufficient for exact replication of those pages.

## 8. Visual fidelity and content acceptance

For protected content, the incumbent is the design authority. Compare equal viewports and selected states. Check text, numbers, URLs, images, section ordering, typography, spacing, border radii, shadows, and layout. Account for font loading and animation settlement when comparing screenshots. Any unexplained mismatch is a defect, not a design improvement.

Use original assets and CSS where source access permits. With Framer reconstruction, sample exact computed styles at component/state level; do not treat Firecrawl’s representative branding summary as a complete style system. Preserve spelling and metric labels rather than editing them during migration.

## 9. Performance and accessibility targets

Targets, not measured results: LCP ≤2.5s, INP ≤200ms, CLS ≤0.1 at the 75th percentile after launch. Target smooth 60fps on a representative desktop and at least 30fps on a midrange phone during the hero. Measure before claiming these goals are met.

Hero text contrast must meet WCAG AA; keyboard focus remains obvious; touch targets are at least 44×44 CSS px; decorative canvas is hidden from assistive technology; the headline and links are real semantic DOM. Never encode competencies by color alone. Offer pause/resume for the continuously moving decoration. The existing site’s unrelated accessibility behavior remains protected by scope; record regressions separately.

## 10. Verification plan and release gates

| Check | Evidence required |
| --- | --- |
| Hero visual | Desktop and phone screenshots plus a rendered scroll walkthrough. |
| Scroll | Start, scatter, reformation, end, and reverse-scroll observations. Check hero release and normal next-section scrolling. |
| Responsive | 1440, 1200, 810, 390 and 320px; short landscape viewport; orientation/resize. |
| Interaction | Primary/secondary CTAs, pause, focus, keyboard, touch scrolling, reduced motion and no-canvas fallback. |
| Protected content | Source-versus-rebuild screenshots and text/asset/URL comparison for all recreated sections and public pages. |
| Application | Existing login/signup/application destination checks; no claim that Framer replaces authentication. |
| Performance | Frame timings and device traces; published field metrics after launch. |

No production domain changes or publishing are part of this task. The full recreation is accepted only after protected sections and routes are implemented and verified; a hero prototype does not satisfy that later migration gate.

## 11. Implementation sequence

1. Freeze source snapshots and route inventory; record the hero boundary.
2. Build and verify the Framer hero and its responsive/reduced-motion states.
3. Recreate non-hero homepage sections exactly, using incumbent styles and data.
4. Capture and recreate remaining public pages individually; retain existing app destinations.
5. Compare protected content and verify performance, accessibility, and complete navigation before any publication.

## 12. Sources

- [SalesifyMe homepage](https://salesifyme.com/)
- [SalesifyMe sitemap](https://salesifyme.com/sitemap.xml)
- [HeyZillion motion reference](https://heyzillion.com/)
- [21st.dev Particle Hero](https://21st.dev/@designali-in/components/particle-hero)
- [Inspira UI Particle Image](https://inspira-ui.com/docs/en/components/special-effects/particle-image)
- [Inspira UI Container Scroll](https://inspira-ui.com/docs/en/components/miscellaneous/container-scroll)

See `RESEARCH.md` for competitor comparisons, extraction limitations and REA evidence.

## 13. Required homepage dynamic parity

The complete original homepage is required in the Framer build, including real persona and dashboard tabs; desktop/mobile navigation; the cycling Sales Arena conversation; SPI radar and score bars; SCI waveforms; Tracer Bullet bars; Pathfinder progress; animated learning mapping and 73% progress; call scanner/callout/progress demonstrations; original area-chart values and hover state; counters; all plans and comparison icons; mentorship, security, testimonials, final CTA and footer. Preserve source visual controls that lack source click behavior. See `DESIGN.md` and `research/salesifyme/dynamic-inventory.md` for exact states and timing.

The hero scroll morph sequence is the desktop/tall-viewport experience. Widths below 900px stack the flanking text above/below the centered particles. Ordinary-motion compact phones below 980px viewport height use a normal-flow centered logo illustration and source content so CTAs remain reachable. This is a documented responsive fidelity boundary, not a claim that every phone runs the pinned sequence.


## 14. Final visual and interaction requirements

- Opening formation: original SalesifyMe logo and wordmark. Navy #051C54 and orange #D15000 are sampled from the actual source artwork. No network lines cross the wordmark.
- Hero theme: off-white #F7F7F7, dark text, Public Sans and original orange actions. Center particles, put the headline/supporting copy on either side on desktop, and remove the previous large text block and capability caption.
- Background: adapt the supplied KineticGrid to a light navy/orange grid, local pointer warp and click ripples. Scope it to the hero and honor pause/reduced motion.
- Scroll sequence: logo formation → bounded scatter → clearly rising bars with axes → lattice cube. The later cube request replaces the former final rising line. Copy and CTAs remain separate DOM and do not intersect the particle area.
- Navigation: supplied Framer Motion pill, collapsing after downward scrolling past 150px, reopening on click or after 80px upward travel. Real products/platform menus, responsive phone menu, Escape/outside dismissal and keyboard access.
- Challenge: restore all four original image/text rows, with the supplied left-to-right image reveal and one bounded text-column parallax transform on desktop. Below 768px retain the original static mobile layout. The bento/flip-card variant is removed.
- Product suite: retain all seven original cards, their dimensions/spans, content, colors, charts and animations. Add pointer dragging, 350ms touch hold on handles, Alt + arrow reordering, drop feedback and a live announcement. Rearrange grid placement without remounting card contents. Do not substitute screenshots.
- Proof statistics: reserve the absolute card's bottom overhang so 1,100+, 68% and 25% are fully visible. Charts and dashboard containers must fit phone width.

The supplied component boilerplate describes a shadcn application. The actual delivery is Framer, so its useful visual/interaction code is adapted to self-contained Framer React components; unrelated demo copy and unused shadcn dependencies are excluded.


## 15. Shared footer, testimonials and process timeline

- All pages in the Framer rebuild use the shared navigation/footer layout. The current project has one implemented homepage. External original SalesifyMe routes have not been migrated and cannot receive this footer through that layout.
- Footer: supplied interactive HalftoneWordmarkFooter, using the SalesifyMe wordmark, exact navy/orange, light background, six link groups and all 23 original non-logo footer links. Responsive content determines height; no link columns are covered by the wordmark. Keep pointer repulsion/click ripples, grain, reduced motion and Back to Top.
- Testimonials: supplied two-row counter-direction marquee, using exactly two original full quotes, original portraits/attributions, four original metrics and original privacy statement. Do not invent additional reviews or clamp away text. Decorative repeats must be hidden from assistive technology and each loop group must span the viewport. Include hover/focus/touch pause, explicit Pause/Resume and a static reduced-motion layout.
- Process: center the line on desktop. Steps 1 and 3 appear on the left; 2 and 4 on the right. Keep all original timing labels, descriptions and differentiators. Reveal from alternating sides as each step enters, animate the numbered markers, and fill the line with local scroll progress. Phone uses a readable single column with its line alongside the steps.
- Every new motion surface must respond when reduced-motion preference changes while the page is open. Clear observers/listeners/frames on unmount.
