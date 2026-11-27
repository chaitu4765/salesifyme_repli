# SalesifyMe reconstruction research

Research date: 26 November 2026, Asia/Kolkata. Sources are public pages and delivered frontend assets. No authenticated application data was accessed.

## SalesifyMe analysis

The [original homepage](https://salesifyme.com/) was inspected in the user’s Brave browser and retrieved with Firecrawl. It contains 15 section elements including the original hero, followed by the footer. The rebuild adds a particle introduction and preserves the original dashboard/proof content as its own adjoining section.

Evidence retained:

- `research/salesifyme/index.html`: delivered server HTML.
- `research/salesifyme/homepage-content.md`: Firecrawl text extraction.
- `research/salesifyme/browser-states.json`: hydrated DOM, all four selected persona states, both dashboard views, vector charts, two desktop menus, and representative animated UI states.
- `research/salesifyme/source/`: delivered stylesheet and JavaScript assets.
- `research/salesifyme/source-manifest.json`: original asset URLs and SHA-256 hashes.
- `dynamic-data.json`: extracted persona, chart, menu, metric and asset data.
- `dynamic-inventory.md` and `chart-and-menu-config.json`: behavior and exact rendering configurations.

The source’s strength is its detailed assessment-to-development story. The authorized improvement is a more expressive hero that makes capability intelligence visible. The user explicitly prohibited redesign of all remaining homepage content and pages; broader visual recommendations are therefore not applied.

Source observations requiring care: placeholder resource links and generic social destinations are retained; source statistical claims are not independently verified. The final `#book-demo` anchor **does exist**. Text scrapes omit comparison-table icons and responsive chart geometry, so DOM/SVG captures are necessary.

## HeyZillion motion analysis

In Brave, [HeyZillion](https://heyzillion.com/) showed a luminous connected purple brain, then a dispersed field as hero copy appeared during scrolling, followed by reformed service illustrations alongside service text. The service sequence is distinct from normal in-flow sections later on the page. SalesifyMe uses that motion grammar inside its hero only, to honor the preservation boundary.

Firecrawl extracted a dark reference palette (`#020203` background, `#581DC9` primary), Plus Jakarta Sans headings, and Inter body type. These are reference extraction results, not SalesifyMe’s original tokens.

Delivered-code observations in `research/heyzillion/`:

- Import map references Three.js 0.158.0.
- The module uses a WebGL renderer, custom ShaderMaterial, EffectComposer and UnrealBloomPass.
- The delivered data declares 15,000 particles.
- Intro constants are WAIT=0.3s and CONV=2.0s.
- Scroll phases track a scene-local `#scroll-space` extent.
- Time-based interpolation compensates for frame intervals; mobile pixel ratio and camera/shape placement are separately adjusted.

These static facts corroborate implementation intent. They do not measure end-user frame rate, prove every code path executed, or establish exact motion fidelity of a new renderer. The Framer hero uses its own procedural geometry and lighter Canvas renderer with the equivalent formation/dissolution/reformation sequence.

## REA evidence

HeyZillion retained parent: `ev_1c1922a2c6ff43a592dfaf5be15607eac2b57d1402b57e635aaaac640b18e064`; summary: `ev_cedaa6119eabe169026e653fd321b07b8926176e1f865fb04a9a9158700ae686`. Three selected scripts were parsed without syntax failures. Seven inventoried files were outside selected analysis. Semantic graph coverage is partial and reached the chosen per-file retention ceiling. Complete returned summary/limitations are in `research/heyzillion/rea-evidence.json`.

SalesifyMe retained parent: `ev_59dba16c0cfcf23c55f29031f5cc4894d3b128471fa9447f3f3cc21092707817`; summary: `ev_e9868b96d1607a5145464d37acd7aa00e2ad33495925b7ab694256dcc006f02c`. Two selected UI bundles were parsed without syntax failures and yielded 12 modules. Thirty other inventoried files were outside selected analysis. Static semantic coverage remains partial. Browser interactions separately establish the observed tab/menu behavior.

REA was used for delivered frontend investigation. Source and page contents were treated as evidence, not instructions. No reference scripts or analytics bootstrap are executed by the reconstruction.

## Similar website research

| Reference | Verified observation | Relevant hero lesson | Scope boundary |
| --- | --- | --- | --- |
| [Hyperbound](https://www.hyperbound.ai/) | Its homepage connects practice with realistic AI buyers, real-call learning and guidance, with demo/roleplay actions. | Keep SalesifyMe’s capability story and actions concrete. | Do not borrow its logos, figures, claims or protected-page design. |
| [Second Nature](https://secondnature.ai/) | Its homepage presents AI roleplay/coaching and visible scenario choices. | Ground the visual metaphor in sales practice rather than generic AI decoration. | No new scenario features are added to the original SalesifyMe content. |
| [Mindtickle’s coaching article](https://www.mindtickle.com/blog/ai-sales-role-play-manager-training/) | Official material connects skill-gap identification, targeted roleplay and reinforcement. | Assessment → development is a credible narrative structure for the hero. | Homepage scrape failed; no claim is made that its homepage layout was inspected. |

This is a focused comparison, not an exhaustive market review. Third-party comparison articles appeared in search results but were not used as the authority for product specifications.

## Hero component references

[21st.dev Particle Hero](https://21st.dev/@designali-in/components/particle-hero) describes animated particles and spotlights and exposes a live preview. Its full component source requires account access. The user’s existing [Portfolio Hero](https://21st.dev/@clevision/components/elias-author-hero) preview was visually inspected for typographic hierarchy. No gated-source import is claimed.

The official [Inspira UI Particle Image](https://inspira-ui.com/docs/en/components/special-effects/particle-image) documentation exposes particle density/size, initial placement, explosion/fade, mouse force and renderer options. [Container Scroll](https://inspira-ui.com/docs/en/components/miscellaneous/container-scroll) describes content transforms tied to scroll progress. These are Vue components; Framer equivalents are independently authored React behavior.

## Coverage ledger

| Question | Evidence / status |
| --- | --- |
| Original homepage structure and text | Captured in HTML, Markdown, DOM and source bundles. |
| All persona and dashboard states | Captured in Brave; states exercised in local reconstruction. |
| Original dynamic behaviors | Source inventory plus browser observations; randomized visual frames are approximated within source ranges. |
| HeyZillion brain and scroll sequence | Observed in Brave; implementation investigated with REA. |
| Actual editable Framer project | Created and populated through the Framer connector; code diagnostics clear at recorded checks. |
| Responsive render | Framer desktop/phone hero and representative protected sections inspected; runtime mobile checks recorded separately. |
| Other pages | Routes inventoried from the [sitemap](https://salesifyme.com/sitemap.xml), not fully recreated or authenticated. Original destinations remain linked. |
| Performance and production | No field performance measurements, live domain migration or publication claimed. |


## User-supplied implementation references

The user supplied KineticGrid, animated navigation, BentoCard and DraggableWidgetGrid React examples. Their complete inputs are archived as `research/kinetic-grid-supplied.txt`, `navigation-supplied.txt`, `bento-supplied.txt` and `draggable-grid-supplied.txt`. Only the requested UI and behavior are adapted; unrelated example claims/data and setup boilerplate are not product requirements. Later explicit user requests authorize the navigation, desktop challenge and product drag exceptions to the initial hero-only boundary. Mobile challenge preservation was separately confirmed.

The original logo artwork is `https://salesifyme.com/logo-without-bg.png`, archived locally. Pixel analysis identifies dominant solid colors #051C54 and #D15000. The independent point sampler creates a brand silhouette/wordmark without runtime cross-origin image reads.


Latest supplied UI: challenge-scroll-supplied.txt replaces the removed challenge bento. testimonials-supplied.txt supplies the marquee pattern; its original review demo data is excluded. footer-supplied.txt supplies the shared halftone footer. The process timeline alternation is an explicit user instruction. All files are archived under research/.

## Role profile references

Gong lets visitors select their sales role to see relevant capabilities and customer commentary. The rebuild applies this pattern to SalesifyMe’s four existing roles. [Gong for Sales Teams](https://www.gong.io/solutions/sales)

Linear groups metric summaries and charts in one dashboard. The rebuild pairs the selected role’s original KPI and Aggregate Gap Map, then places the supporting benefits, outcomes and quote below. [Linear Insights](https://linear.app/insights)
