# High Definition Advisors: Website

Marketing site for High Definition Advisors, a strategy consultancy founded by Kate Hibbs Davis ("Kate HD").
Stack: Next.js (App Router) + TypeScript + Tailwind CSS, deployed on Vercel from GitHub. Copy is edited by Kate in TinaCMS (see "Content editing").

## The company (source of truth for copy)

- Helps mission-driven organizations move past fuzzy, uncertain phases of growth into real clarity.
- Superpower: sees across every part of an organization (programs, revenue, administration, external affairs) and turns it into one actionable roadmap.
- North star is sustainability: structural scaffolding for long-term stability, not quick wins.
- Kate's background: grassroots organizing campaigns to global institutions, across politics, advocacy, the arts, and international development.
- Promise: strategy is never cookie-cutter. It is a custom-built foundation to scale a mission with purpose and precision.
- NOT a real estate firm. Never describe it that way.

## Kate's background (source of truth)

Use these facts only. Never invent numbers, clients, or results. Content lives in `content/pages/about.json` (typed by `src/content/about.ts`). Kate's own draft bio (Oct 2026) is the base for the /about bio.

- Kate Hibbs Davis, Founder & Principal. More than 15 years in organizational growth, philanthropic strategy, and external relations across cultural, scientific, and civic institutions. Issues: climate resilience, access to STE(A)M education, democracy, fair banking, affordable housing, human rights. Fluent in Spanish; works in English and Spanish.
- Education: Bachelor of Arts degrees in Immigration Studies and Hispanic Studies, The College of William & Mary (Williamsburg, VA), magna cum laude and Phi Beta Kappa.
- Lives in her hometown of Chicago with her spouse, their two daughters, and their 90-pound doodle, Timber.
- Experience (most recent first, all past roles):
  - Director of External Affairs for Major and Planned Gifts, Griffin Museum of Science and Industry, Chicago (2024 to 2026). Always use this full title, in past tense: she has left the role. Led a high-volume frontline development team, oversaw principal donor strategy for executive leadership, and grew national brand engagement
  - Major Gifts Officer, Smithsonian Tropical Research Institute, Washington DC, Panama, and Chicago (2017 to 2024). Led the integration of revenue generation, program development, and institution-building. Secured over $16 million in support across two capital campaigns and brought in hundreds of new donors for environmental and biodiversity science, much of it supporting the careers of emerging tropical scientists from tropical nations
  - Fulbright Specialist, Fundraising and NGO Organizational Management, Fulbright Colombia, Bogotá (2020 to 2023). Pro bono consulting for Corporación Manos Visibles: built a comprehensive fundraising strategy, designed a diversified revenue portfolio (individuals, major gifts, corporate, events, foundations), trained staff, and proposed a structural redesign of the organization
  - Director of Development Partnerships, League of Conservation Voters, Washington DC (2015 to 2017)
  - Regional Organizer, National Community Reinvestment Coalition, Washington DC (2014 to 2015)
  - Lead Organizer, IMPACT (Interfaith Movement Promoting Action by Congregations Together), Charlottesville, VA (2010 to 2014)
- Board and civic leadership (dates not yet known: `[Years]` placeholders in Tina):
  - Co-Chair, Capital Campaign Committee, All Saints Episcopal Church, Chicago (current): steering a $2M capital campaign (Kate's figure in Tina)
  - Board President and Fundraising Chair, Capitol Hill Chorale, Washington DC
  - The Fulbright work above also delivered bilingual major gifts training
- Lens tags on the timeline: LCV, Revenue; Capitol Hill Chorale, Revenue and Administration; STRI, Programs and Revenue; Fulbright Colombia, Revenue and Administration; Griffin Museum, External Affairs; All Saints, Revenue. The two organizing roles carry no tag.
- Places (map pins on /about): Chicago, Washington DC, Charlottesville VA, Williamsburg VA (William & Mary), Panama (STRI), and Bogotá (Fulbright). No region pin: the Latin America ring was removed (Oct 2026).

**Not yet:** no case studies, stats strip, or by-the-numbers section. This is a brand new company. /endorsements has the structure for endorsements and client logos but ships empty with a "coming soon" state: never add sample, invented, or placeholder endorsements or clients. Never use bracketed `[Organization]` placeholders for Kate's experience; use the real names above.

## Mottos and lines to weave through the site

Use these as headlines, section labels, pull quotes, and microcopy. Primary tagline appears on every page.

- **Clarity for Complex Growth** (primary tagline, always present)
- Four Lenses, One Roadmap
- From Reactive to Intentional
- Growing by design, not by opportunity
- Built for the long haul, not the quick win
- Never cookie-cutter
- Clear Strategy. Sustainable Impact. (secondary)
- Scaling Missions, Sustainably. (secondary)

Motto text lives in `content/settings/mottos.json` (editable in Tina); `pageMottos` in `src/content/mottos.ts` assigns them to pages.

**Motto statements.** Between major sections, set a motto on its own with `<MottoStatement motto bg />`: `text-motto` (clamp(1.75rem, 3vw, 2.75rem), Medium 500, charcoal), centered, with a thin resolution line rule below. Amplified, not giant. Each page uses different mottos (assigned in `pageMottos`), and a motto never repeats elsewhere on the same page (headings and labels included). Current assignment: Home: Growing by design / Never cookie-cutter. About: Built for the long haul / Clear Strategy. Sustainable Impact. Approach: From Reactive to Intentional / Scaling Missions, Sustainably. Offerings: Growing by design (one statement, between Available now and Coming soon; it repeats a Home motto, which is fine across pages). Contact and Endorsements have none.

## Design concept: the Resolution Line

Inspired by Jeanne Gang's Aqua Tower in Chicago. The rippling slab edges of the facade become thin parallel lines that ripple, calm, and converge into one crisp line. Complexity resolving into clarity.

**The whole site reads like the deck: complex at the top, clear at the bottom.**

| Where | Line treatment |
| --- | --- |
| Home hero | The full logo, large, lines lengthened, centered on the HD, left lines always flowing. On load the right lines converge into one point and a single line draws out (see below) |
| Page headers | The HD with its lines running edge to edge (`LogoLine`), converging once when it comes into view |
| CTA band | No logo. Hairlines ripple in from both edges and settle into the "Reach out" button (`ReachOut`) |
| Section dividers | Calmer 0.6px lines, only partly converged, flowing slowly (`LiveStack`). None in use: Keenan found the old one far too thick (Dec 2026) |
| Content headers | Just the resolved single line, used as a thin rule under every H2 |
| Footer | The horizontal logo, centered (its short resolved line sits between mark and wordmark) |

How the lines are built (important, avoid the "audio waveform" look):
- One master gesture curve, duplicated across the line family.
- Each line varies slightly in amplitude, horizontal lag, and small individual bulges, like Aqua Tower floor plates. NOT 9 independent random sine waves.

Rules:
- The lines and logos are flat vector SVG. No gradients, shadows, glows, or 3D on them.
- Thin, consistent stroke with `vector-effect="non-scaling-stroke"`. Rippling stacks (`strokeWidth` in `src/lib/resolution-geometry.ts`): 0.6px for section dividers, 0.75px for the compact card stacks. The single rule under headings is 1px. Slim and sleek everywhere (Keenan, Dec 2026): when in doubt, thinner.
- Lines in Deep Purple. Aqua only as the single accent where noted. (No lavender-on-dark treatment: the site has no dark backgrounds.)
- Let it breathe. Never crowd text against the line stack.
- Motion: subtle and slow, never flashy. Fully respect `prefers-reduced-motion`.

### Header

- The header logo is static and clean (`src/components/HeaderLogo.tsx`): the horizontal logo (`HorizontalLogo`, inline SVG in currentColor, purple) from `md` up, sized to fit the header without making it taller; below `md` just the HD mark (`Monogram`, 24px on phones, 28px from sm) beside the Menu button.
- Nav (`NavLinks.tsx`, items from `navItems` in `src/components/SiteLive.tsx`, link names from Site Settings): About, Approach, Offerings, Partner Projects, Endorsements (only when `showEndorsements` is on), Contact, then `LanguageSwitch` (English | Español; EN | ES on phones, always visible beside Menu). Links go inline from `xl`; below `xl` a "Menu" button (`aria-expanded`, closes on Escape and on navigation) lets a pastel purple gradient flow down over the whole screen (`.menu-sheet`: registered `--menu` drives a soft leading edge) with the same links in large type following one by one; no panel, no divider lines (Keenan, Dec 2026). It runs offwhite to lilac to blush, goes to two columns on a phone held sideways, holds the page still, and closes on a link, a tap on open space, or Escape.
- No line stack and no animation in the header. A converging stack at header size read as a broom, and the motion felt busy. Clean and fluid is the priority here.
- `HeaderShell` is transparent at the top of the page; after scrolling it gets a see-through offwhite background (65% opacity, blur, lavender rule) and the logo scales to 90%.
- The earlier animated lockups and the /lab monogram explorations are in git history (commit 81757fe and earlier, 9d19989, 1a5bdff).

### Motion system

- All timing comes from `src/lib/motion.ts`: `EASE_OUT` (soft ease-out), durations 0.4 / 0.6 / 0.8s, 16px travel, `STAGGER` 80ms, `CARD_STAGGER` 120ms, and shared variants (`fadeUp`, `staggerChildren`, `drawLine`, `pageFade`). Never hard-code new timings; extend that file. Nothing bouncy or flashy: 400 to 800ms, ease-out, 12 to 24px.
- Scroll reveals: `RevealGroup` (triggers once on entering view, staggers children) and `RevealItem` (fades up) in `src/components/Reveal.tsx`. `SectionHeader`, `PageHeader`, and `MottoStatement` reveal label, heading, rule, and body in turn. Card grids and timeline entries use `CARD_STAGGER` so they ease in one after another.
- Heading rules (`DrawRule`) draw themselves left to right via `pathLength` (stroke-dashoffset).
- Route changes: `src/app/template.tsx` fades each new page in (400ms). The first page load is never hidden.
- Buttons share `buttonClass` (`ButtonLink.tsx`), fully rounded: 200ms color ease and a 2px lift on hover. Text links use the `link-underline` utility: color and underline ease in over 200ms.
- Reduced motion: no movement, content just appears. `globals.css` forces `[data-reveal]` to full opacity with no transform and `[data-draw]` to fully drawn, overriding framer-motion's inline styles. Mark any new animated element with one of those attributes.
- Never give grid cells a solid fill that matches the section: inside a blending section they show a hard edge. Use transparent cells with border rules.
- Testing tip: headless Chrome screenshots freeze these animations (virtual time stalls IntersectionObserver, real-time mode stalls animation frames), so verify reveals by scrolling with Playwright in real Chrome instead.

- Ambient motion (Dec 2026, Keenan: the site read as static): the fluid background, the left logo lines, and full-width dividers never stop moving, slowly. Speeds are `AMBIENT` in `motion.ts`; line motion runs through `useAmbient` (`src/lib/ambient.ts`), which pauses off screen and never runs under reduced motion. Small card stacks stay still.

### Home page interactions (Dec 2026)

Dots on thin lines are the shared control. `DotTrack` is the line, the dots (real buttons, `aria-pressed`), and a ring that glides (`--glide`, `--ease-glide`).
- `Challenges` ("What we hear"): one challenge at a time, with `LineMorph`, eighteen hairlines that reshape per challenge (outgrown frame, one point, overlapping rings, scattered). A fifth challenge would reuse the first drawing. Advances by itself every 5.5s on screen until the visitor hovers, focuses, or picks a dot.
- `ShiftFlip` (From Reactive to Intentional): a `role="switch"`. One registered CSS property, `--wipe`, drives the color, both texts, and the dot, so they stay in step. Old words finish fading 20% ahead of the new ones; never let them overlap. Both sides stay in the DOM for screen readers.
- `RouteMap` (the lenses on Home; the roadmap phases on /approach): an invented city, not a real place, generated from a fixed seed in `src/lib/lens-map.ts` once the map is near the screen. Picking a stop zooms in; picking another pulls back, follows the route, and zooms in again (`MAP` in `motion.ts`). The camera writes to the SVG and pins directly, not through React state. Escape or the card's link zooms out. Each stop is a name plus its words, which float on a soft glow with no edge (`.map-card`) and arrive line by line: Keenan found the boxed cards chunky and the line stacks on them squiggly (Dec 2026). `STOPS` has four positions, so a fifth stop needs a new one. With `plan` (/approach) the route ends at one more stop, the integrated plan, and `.lens-shell[data-plan]` shifts the registered `--map-*` colors to green over one flight. `--purple` inside the map follows `--map-ink`, so pins, dots, and card text turn too; the green ink is #2F6B59, Patina Aqua deepened to pass AA as small text. Use it only there. Stop names sit in plain chips, above the stop where the route peaks and below it otherwise, so the line never crosses a name; they fade while the camera moves. Keep it quiet: no street names, no extra colors.
- `LensRow` (the four lenses on /approach): clear glass circles with a turning focus ring. Hairlines ripple in from both screen edges exactly like `ReachOut`, settle into one line, and link the lenses. Nothing blurred and no lines behind the drawings: Keenan rejected a version with both (Dec 2026, "jank", too glassy). Picking a lens brings it forward; only that lens travels, and everything else fades out and back in at its new place, so nothing ever slides over anything. A dot marks its empty slot in the small row. Positions are in `arrange()`: a row from lg, two by two below.
- `Superpower` and `WhyHd`, beside Kate's photo (sticky from md): each acts out its sentence. Tangled lines from the four lens names pull into one line; Hibbs Davis becomes High Definition around a still H and D. Each plays once on entering view and again on tap (`MOMENT` in `motion.ts`, `.moment` in globals.css). They replaced dropdown rows Keenan found boring: no accordions or plain cards for Kate's story.
- All of it has a reduced-motion path: states change at once, nothing advances by itself.

### Home hero

- `src/components/HomeHero.tsx` + `HeroLogo.tsx` (client) + `HeroLogoArt.tsx` (server). The full logo, lines running edge to edge at every width (checked 375 to 2560px). The logo box (`HERO_LOGO.box`) is `--hero-logo-width` wide (globals.css: up to 72rem, limited by screen height so the headline fits on a laptop, 130vw on phones), centered on the screen. The drawing is `HERO_LOGO.bleed` (4.5) boxes wide around it, absolutely positioned, and the full-width hero band clips it (`overflow-x-clip`, no horizontal scroll). Never scale the drawing to fill the width: that would distort the HD and ripples.
- Left lines: the logo's own data near the H (stretched 30% out from the H), then moving toward the HD as `ripplePath` (all lines share one shift, so they never cross), continued off-screen in code (`leftLinePath` in HeroLogoArt) with each line's fitted ripple (`LEFT_FIT`: two shared wavelengths, per-line amplitudes, max error 0.42), blended in over 80 units, so the pattern repeats naturally to the left edge of the drawing. Right: the converging lines as before, then one straight line to the right edge of the drawing.
- Geometry: `src/lib/hero-logo.ts` (shared, small) and `src/lib/hero-logo-art.ts` (server only: clip outlines, wordmark, left lines; generated from `public/brand/hd-full-logo.svg`). The clip outlines keep the small gap before the H and after the D. All 22 right lines follow one fitted convergence profile (`convergence(u)`, zero slope at both ends) and stop exactly at `RIGHT.point`; ONE straight line carries on to `RIGHT.end`, outside the clip. Never let the converging lines continue past the point: stacked strokes look thick and jagged.
- Motion (`HERO` in `src/lib/motion.ts`, same as the original line hero): at the start all 22 right lines run spread and parallel to the right edge, like the left side. After 0.225s, a 2.55s linear clock: each line eases in-out with outer lines lagging up to 22%, and convergence sweeps from the point back toward the D. Each line is a clipped head (D to point) plus a tail (point to edge) that rides at the height of the line's tip, so tails settle onto the center line as the lines arrive. A tail fades out over its last 2.5 units to the center line (`MERGE`, less than the closest line's 2.7 start distance), and the single straight line fades in with the line nearest the center, so the stack thins into one line with no pop and no stacked strokes. The text fades in at 2.025s. When the clock finishes, `data-hero-done` hands over to the static copy, so the last frame is exactly the static logo.
- Static vs animated: the server renders a finished copy (`hero-static`) and the animated lines in their start state (`hero-anim`). An inline script in the layout's `<head>` adds `js` to `<html>` before first paint; `globals.css` shows `hero-anim` only with `js` and no reduced-motion preference. So the server render without JS, no-JS visitors, and `prefers-reduced-motion` all see the finished logo, and nothing flashes on hydration.
- Do not tie it to scroll or pin the hero: scroll-driven pinning felt like a glitch. Scrolling must always feel normal.
- Verify changes by recording frames in real Chrome (CDP screencast) and zooming on the convergence point; compare the final frame with the reduced-motion and no-JS renders.

## Color tokens

Define as CSS variables in `globals.css` and map into Tailwind theme.

**Fluid background** (Dec 2026, Keenan's call; it replaces the flat offwhite and the old "logo only on flat color" rule for the website only, print stays flat). `FluidBackground` is one fixed WebGL canvas in the layout, behind every page: pastel purples (`--fluid-*`) folding into each other, with the deeper lilac breathing in and out every 16s. Without WebGL a CSS gradient shows; reduced motion gets one still frame. Sections are translucent veils (`--veil-*`) over it, and `fluid` (hero, page headers, mottos, footer) is fully open. On `fluid`, body text is charcoal, never slate (slate fails AA on the deepest lilac), and never aqua. Keep `--fluid-deep` no darker than it is.

**Background rule: backgrounds are always light and pastel.** Section backgrounds may only be fluid, lavender-tint, stone, aqua-light, or lavender-light; cards and panels are solid offwhite or a light token. Never use purple, charcoal, or any dark color as a section, band, or panel background. Purple is for text, labels, lines, buttons, and the monogram only. Charcoal is for text only.

**Color blocking.** Alternate section backgrounds through fluid, lavender-tint, stone, and aqua-light so every page has rhythm. Never put two identical backgrounds back to back (the footer and page headers are fluid, so the sections next to them are not). Use the `<Section bg="...">` component so each page's sequence is explicit, and check the full order whenever a section is added or moved. Cards and panels inside a section use a different light color from the section itself.

Soft gradient blends are allowed only between section backgrounds. The logos and resolution lines stay flat, no gradients.

**Section blends.** Neighboring sections melt into each other instead of meeting at a hard edge. Every full-width band (`<Section>`, `PageHeader`, `HomeHero`, `MottoStatement`, `CtaBand`) takes `blendTo`, the next band's background: its bottom `min(var(--blend), 45%)` (the default bottom padding, so text never sits on it) fades from its own color to that color with a plain `linear-gradient`, so the next band starts on its own flat color with no seam. Set `blendTo` on every band and update it whenever the order changes. `CtaBand` always blends into the fluid footer, and the footer has no top border. Only these veils blend (fluid, lavender-tint, lavender-light, stone, aqua-light). Keep it subtle: light shifting across a wall, never a rainbow. AA holds across every blend for charcoal, slate, and purple text; aqua large text passes on all blends in use but not on lavender-light, so never set aqua text on lavender-light.

| Token | Hex | Use |
| --- | --- | --- |
| purple | #4B2E83 | Logos, labels, rules, resolution line, buttons, text. Never a background |
| aqua | #4F8F7C | One accent per section max. Large text (24px+) and graphics only |
| lavender | #B8A9D6 | Form borders and subtle rules on tinted backgrounds |
| lavender-light | #E6E0F0 | Dividers, borders, occasional light background |
| aqua-light | #DCEBE5 | Highlight panels |
| charcoal | #2B2A2E | Body text, headlines. Never a background |
| slate | #5E5A63 | Secondary text, captions |
| offwhite | #FBF9F6 | Primary background |
| lavender-tint | #F1EDF6 | Section backgrounds |
| stone | #F3EFE8 | Quiet panels |

Balance: off-white 60%, charcoal 20%, purple 12%, aqua 5%, lavender 3%. Warm neutrals do most of the work.

## Typography

One family: Poppins via `next/font/google` (weights 400, 500, 600, 700). Hierarchy from size, weight, and color, not extra typefaces. Headings went from 600 to 500 with -0.015em tracking in Dec 2026 to look sleeker (website only).

| Role | Weight | Desktop size | Line height |
| --- | --- | --- | --- |
| Display / H1 | Medium 500 | clamp(2.5rem, 5vw, 5rem) | 1.1 |
| H2 | Medium 500 | clamp(2rem, 3.5vw, 3.5rem) | 1.15 |
| H3 / Subhead | Medium 500 | 1.5rem | 1.25 |
| Body | Regular 400 | 1.125rem | 1.5 |
| Label | Medium 500, ALL CAPS | 0.8rem | tracking 0.25em, purple |

Pattern for every section: purple tracked label above, charcoal H2, single resolution line rule below.

## Logo usage

- Files live in `public/brand/`, all single-color purple #4B2E83 with text already outlined:
  - `hd-full-logo.svg`: full logo (the HD mark with the hidden K, rippling lines resolving through it, "High Definition / ADVISORS").
  - `hd-horizontal-logo.svg`: horizontal logo (HD mark, short line, "High Definition / ADVISORS").
  - `hd-mark.svg`: the HD mark on its own.
  - `hd-badge.svg`: rounded purple square with the HD cut out, for favicon and app icon.
- Which goes where: header = horizontal (mark only below `md`); home hero = full (rebuilt inline with lengthened, animated lines, see "Home hero"); footer = horizontal; page headers = the HD with its lines (`LogoLine`); small spots and icons = mark (`Monogram`) or badge (`src/app/icon.svg`, `src/app/apple-icon.png` 180x180). The social image `src/app/opengraph-image.png` (1200x630) is the full logo over "Clarity for Complex Growth" in Poppins Medium charcoal on offwhite; its alt text is `opengraph-image.alt.txt`.
- On the site, logos are always single-color purple. `Monogram` and `HorizontalLogo` draw the outlines inline in currentColor from `src/lib/logo-paths.ts` (copied from the SVG files; update both together). The full logo file is the source for the hero geometry and the social image.
- Logo only on light color: the fluid background or a flat pastel. Never on photos or busy patterns. Never redraw, recolor in parts, or re-space the wordmark.

## Photography

- Kate's photos are Tina image fields labeled "Replace with new photo" (Home "Who we are" and About). `KateHeadshot` takes `src` and `alt` from content.
- Home "Who we are" uses Kate's new portrait, `public/uploads/images/kate_1.webp` (960x1200 WebP from `kate_1.png`, which is the unused original), in a 4:5 frame with a 1.5px purple border (`<KateHeadshot size="portrait" position="center 30%">`): 240x300 beside the text from md, full content width (up to 24rem) stacked above it on phones. The photo is itself 4:5, so nothing is cropped. It is a full photo, not a cutout.
- /about uses Kate's headshot `public/uploads/images/kate_2.webp` (1091x1442 full photo, black turtleneck against a stone wall, retouched by Keenan in Photoshop, Dec 2026) in the large circle (`<KateHeadshot size="large" position="center 20%">`): 160px on mobile, 220px from md, 1.5px purple ring, vertically centered beside her title and name, bio below. Alt text: "Kate Hibbs Davis, Founder and Principal of High Definition Advisors".
- The old transparent cutout `public/uploads/images/kate-headshot.png` (rembg from an 800x800 original on bright yellow) is no longer shown; it stays as `KateHeadshot`'s fallback when the Tina field is empty. A cutout always sits on lavender tint.
- No blur placeholder on transparent images (it shows through the transparent areas).

## Site map

1. `/` Home (backgrounds: hero fluid, lavender-tint, stone, motto fluid, stone (flips to pastel purple), lavender-tint, motto fluid, CTA lavender-tint)
   - Hero (fades in on load, see above): the full logo, "Clarity for Complex Growth", one-sentence positioning, "Start a conversation" to /contact as a `ReachOut` button (`compact`), lines and all
   - "Who we are" right after the hero, on lavender-tint: portrait, "Meet Kate.", one sentence in first person, then two animated moments: "My superpower" and "Why HD?", tying her initials to seeing an organization in high definition (marked as a draft in Tina until Kate approves it), and a "Read Kate's full bio" link to /about
   - "What we hear" strip: the problem (growth outpaced structure, revenue concentrated, roles blurred, story scattered)
   - Motto statement
   - From Reactive to Intentional: one band that flips between the two states (`ShiftFlip`)
   - Four Lenses, One Roadmap: the zooming map (`RouteMap`)
   - Motto statement
   - Closing CTA band on lavender-tint, "Reach out" button, no logo (shared by every page that uses `CtaBand`). Light background, never purple
2. `/about` About Kate (backgrounds: header fluid, lavender-tint, lavender-light, motto fluid, lavender-tint, motto fluid, lavender-light, CTA lavender-tint: purples only, so the page never steps between colored blocks)
   - Nothing boxy on this page (Keenan, Dec 2026): no cards, panels, tag pills, or straight rules. Shared pieces: `FlowRule` (rippling divider; with `at` it opens under one spot), `FlowList` (each item hangs on its own line running out of one point), `Current` (tall lines beside the bio, lg up), `Unfold` (900ms open and close). Hairlines in a bundle never fully close, because stacked they read as one thick line. Text here is charcoal, not slate
   - Kate Hibbs Davis, Founder & Principal: headshot on lavender tint, the full bio (Kate's draft, lightly tightened), quick facts (languages, education, home)
   - Core competencies (`Competencies`): three big lines that open one at a time (`Unfold`), all closed at first (Keenan, Dec 2026), items in a `FlowList` whose lines run out from the title as it opens. Keenan asked for dropdowns (Dec 2026) because three columns were wordy, then rejected pills as "tags". Kate's words stay as they are: Strategic Leadership & Governance; Advancement & Revenue Generation; Stakeholder Engagement & Alliances
   - Motto statement
   - Interactive bio (`ResumeTabs.tsx`), straight on the background, with a `FlowRule` under the tabs that opens below the chosen one; real WAI-ARIA tabs (arrow keys, Home, End; inactive panels stay in the DOM, hidden):
     - Who I Am: short first-person intro and three values (draft in Tina for Kate to rewrite)
     - Where I've Been (`ResumeMap.tsx`): SVG map of the Americas (the land is drawn with slowly drifting ripples, edges faded, no panel), pins placed from latitude and longitude in Tina. The outline is one static path generated by `npm run build:map` (`scripts/build-map-geometry.mjs`, Natural Earth via world-atlas, plain equirectangular so pins use the same linear math) into `src/lib/map-geometry.ts`; no map library ships. DC, Charlottesville, and Williamsburg would overlap, so pins inside the Mid-Atlantic bounds render in a zoomed inset in the open Atlantic, rounded like a lens, joined by a circle and a curved leader line. Pins are real `<button>`s laid over the SVG (`aria-pressed`), the card announces via `aria-live`, and a plain list of places repeats the pins for small screens. A pin marked as a region would show as a ring (none in use)
     - What I've Done (`ResumeTimeline.tsx`): a vertical current of hairlines that swells beside the open entry, newest first (Kate reordered it Dec 2026; the top entry gets the aqua accent), roles plus board and civic work. Entries show the organization only: Kate asked to drop titles and dates (Nov 6 2026), so the schema has no role or years fields. Each entry is a `<button aria-expanded>` that opens its detail (location, description, "Board and civic" tag, lens names as plain text), no box and no line stack: Keenan found the stacks ugly and chewy (Dec 2026). All start closed. The most recent entry has the aqua dot
   - "Where she's worked" (hidden when Kate empties its organizations in Tina, as she did Dec 2026): organization names set large as text in a ruled grid, inside the same lavender-tint section as the tabs so they read as one continuous area. Cells are transparent (inner rules only) and the section has extra bottom padding so the blend starts below the grid. No logos: they need each organization's permission and would read as HD Advisors clients
   - Motto statement
   - Philosophy ("How Kate works"): never cookie-cutter, structure that lasts
3. `/approach` Scope of work
   - Four Lenses: Programs (what you deliver and for whom), Revenue (funding mix and paths to growth), Administration (people, systems, governance), External Affairs (partners, policy, reputation), as four actual lenses to pick and focus (`LensRow`), each with its one-line summary and detail
   - Emblems (`LensIllustrations.tsx`), also on the Home map cards: Programs, a hub reaching six people; Revenue, rising stacks of coins; Administration, an org structure; External Affairs, a globe; the plan, four lines joining into one. Rules: simple emblems, no hands or figures (an earlier pair of hands read badly), flat, unfilled, one 1.25px non-scaling stroke, purple with at most one aqua accent
   - Phased roadmap as the zooming map (`RouteMap`): 01 Listen and Assess, 02 Align and Prioritize, 03 Build the Structure, 04 Launch and Sustain, then "One integrated plan", where the whole map turns green; leaving it turns back to purple. Timeframes are optional Tina fields (empty now). No line stack on these
   - Who we work with: mission-driven orgs, nonprofits, foundations
4. `/contact`
   - Fluid, not blocky (Keenan, Dec 2026): no boxes. Each field sits on one thin line (`FieldLine`) that opens into ripples while someone writes, livelier with each keystroke, and settles when they move on; under reduced motion it only thickens. The send button matches `ReachOut`; the thank-you is a `FluidCard`
   - Form: name, email, organization, what's going on (textarea), optional budget/timeline select
   - Server Action + zod validation + honeypot field, sends via Resend to Kate's inbox
   - Success state: "Thanks. Clarity starts with a conversation."
5. `/offerings` Consulting Offerings (backgrounds: header fluid, lavender-tint, motto fluid, stone, CTA lavender-tint)
   - Header "Consulting Offerings | Fall 2026": the season is a Tina field (`PageHeader titleAside`; on phones it drops to its own line without the divider)
   - Available now: one row per offering, alternating sides, no cards (Keenan, Dec 2026: this is what Kate sells, so it has to be the most fun page). Each has a line drawing that acts out Kate's own copy (`OfferingScene`, geometry in `src/lib/offering-scenes.ts`): quick wins crash while the long haul climbs; a bowling strike; a ship steadying as the sea calms; a whisper that a microphone turns into big sound. Plays once on view (`SCENE` in `motion.ts`), again on tap. No pull quotes or big lines from her copy beside the drawings: Keenan found them cringe (Dec 2026); her jokes stay in the paragraphs. The `drawing` field picks the scene, so reordering in Tina keeps them matched
   - Titles split at the first ": " or " + ": the name large, the rest smaller in purple
   - Coming soon: `Horizon`, one thin line with a half-risen sun over each title. Ends with the CtaBand
   - Available now: Your Roadmap to Sustainability and Scale; Coaching Fundraisers to Reach New Heights + Building a Culture of Philanthropy; Your Right Hand While in Transition: Interim and Fractional Leadership; The CEO Whisperer: Finding Your Leader's Fundraising Voice and Style for Maximum Impact. Coming soon: Your Impact, Your Way: Philanthropic Advisory; In the Room(s) Where It Happens: Revenue Meets Brand Engagement
6. `/endorsements` Endorsements + Clients
   - Endorsement cards (quote, name, title, organization, optional photo) and a ruled client logo grid, each rendered only when Tina has entries. With neither, a "coming soon" band with an unresolved line stack
   - Hidden by default: `showEndorsements` (Site Settings, "Show the Endorsements page in the menu") is off, which removes it from the header and footer nav and makes the route return a 404 (`notFound()` in its `page.tsx`); content stays in the repo. Turning it back on also needs its menu link name refilled (Kate blanked it Dec 2026)

7. `/partner-projects` Partner Projects (backgrounds: header fluid, lavender-light, CTA lavender-tint)
   - "Better, together." header, then one `FluidCard` per partner (three across from xl when there are three): logo, name, what Kate does with them, external link in a new tab. Seven hairlines ripple around the card's edge, fanning open on one part that drifts slowly around, and settle into one crisp line on hover or focus. The lines never fully close at rest, because stacked hairlines read thick. Keep its inside plain. Logos (Tina `badge` field) are the partners' own logos in their own colors (the one exception to single-color purple), each a link to the partner's site (new tab), alt "<name> logo". They share one box so they read as the same size: max 80px tall (64px on phones) and 15rem wide (18.75rem from lg), in a fixed-height row so titles line up. Fun(d) Camp `fund-camp-logo.png` fills the height; Curmudgeon Group `curmudgeon-group-wordmark.png` and Carnelian `carnelian-logo.png` fill the width (the red `curmudgeon-group-stamp.png` is the unused backup). Files in `public/uploads/images/`, trimmed of padding, palette PNGs, at least as wide as the largest image Next requests (the `width={0}` sizing renders a too-small source smaller). Partners: Fun(d) Camp (fundcamp.net), Curmudgeon Group (curmudgeongroup.co), Carnelian Ventures (carnelianventures.com, added Dec 2026). Tina collection "Partner Projects Page" (`content/pages/partners.json`)
8. `/es`, `/es/about`, and so on: the Spanish version of every page (see "Spanish version"). `/espanol` redirects to `/es`

Global: sticky minimal header (horizontal logo left, or the HD mark on phones; nav right, Menu button on phones), footer with the horizontal logo, tagline, and contact links.

## Spanish version (Dec 2026)

Every page exists at its English address and under `/es`, both prerendered. One click on `LanguageSwitch` changes the language in place, with no reload.

- The address is the only source of truth (`src/lib/locale.ts`: `localeOf`, `basePath`, `localPath`, `bilingual`). Every page gets both languages as `Localized` data; `SiteLive` reads the pathname and `useSite()` gives `locale`, `ui`, and `href()`. Every internal link goes through `href("/about")`, never a bare path.
- `switchLanguage` (`src/lib/switch-language.ts`) calls `history.pushState`, so components stay mounted: open sections, the hero, and the form keep their state, and the background never stops. A view transition blurs the old words into the new ones, and the first visible piece of text is held at the same height, since Spanish runs longer. Without view transitions, or under reduced motion, it swaps at once.
- The choice is remembered (`hd-language` in localStorage). Only a visit to `/` from outside the site is sent to `/es`; a shared link always opens in its own language.
- Copy: `content/es/` mirrors `content/`. In Tina each page has a twin, "Español: ...", built from the English collection by `spanish()` in `tina/config.ts`. Photos, contact details, and the Endorsements switch are set once, in English. Editing one language never changes the other, so a new English line needs its Spanish too, and lists must stay in the same order.
- Fixed interface words: `src/content/ui.ts`. Page titles, descriptions, and hreflang: `src/content/meta.ts`. Form errors: `src/app/contact/actions.ts`.
- Voice: neutral Latin American Spanish, *usted*. "High Definition" and the company name always stay in English (Keenan, Dec 2026). The first translation went live Dec 17 2026 as a draft (Keenan's call); Kate edits it in Tina, so never regenerate or overwrite `content/es/`.

## Technical conventions

- App Router. Each `page.tsx` is a thin server file (metadata + JSON import) that renders a client view in `src/views/*View.tsx`, so Tina can preview edits live (see "Content editing"). Other components stay Server Components unless they animate or need state.
- Reusable `<ResolutionLine variant="partial" | "rule" />` component that generates SVG paths from parameters (line count, master curve, per-line lag/amplitude, convergence x).
- Content in `content/**/*.json` (edited in TinaCMS), imported by thin typed modules in `src/content/*.ts`, so copy edits never touch layout. Multi-paragraph fields are textareas split on blank lines (`toParagraphs` in `src/lib/text.ts`).
- Metadata per page via `generateMetadata`; OG image using the Primary colorway.
- Accessibility: semantic landmarks, visible focus states in purple, aqua never for small text, AA contrast.
- Responsive down to 360px. On mobile the line stack shortens but still resolves.
- Env vars: `RESEND_API_KEY`, `CONTACT_TO_EMAIL`. Never commit `.env.local`.
- Contact details are real (Site Settings): kate@katehd.com, https://www.katehd.com/ (Kate removed her phone number Oct 2026; an empty phone is left out). `ContactLinks` renders them as mailto, tel (+1), and website links in the footer and on /contact; a value still in [brackets] shows as plain text.
- No em dashes in any site copy.

## Content editing (TinaCMS)

- Schema: `tina/config.ts`. Kate edits at `/admin`; each save commits JSON to GitHub and Vercel rebuilds. Pages import the JSON at build time, so visitors never depend on Tina.
- Visual editing with click-to-edit. Each view calls `useLive(liveQueries.<page>, data, "pages/<file>")` (`src/lib/tina-live.ts`, wrapping Tina's `useTina`); outside the editor it returns the JSON unchanged. The third argument makes the sidebar open on that page's form. Site Settings and Mottos (header, footer, hero sentence, mottos, CTA band) load once in the layout through `<SiteLive>` (`src/components/SiteLive.tsx`); components read them with `useSite()`.
- Every element that shows a field spreads `{...edit(object, "field")}` (or `edit(object, "list", index)` for a string in a list), which adds Tina's `data-tina-field` so Kate can click it on the page. `SectionHeader` and `PageHeader` take `source` (plus `fields` or `labelEdit` when names differ). Use the list index as the React key and wrap lists in `list()` so typing or adding an item never remounts or crashes. Any new copy goes in content JSON + schema + view, never hard-coded.
- Queries use Tina's generated fragments (`tina/__generated__/types.ts`), so `tinacms build` must run before `next build` (the build script does this, with `--local` when there is no `TINA_TOKEN`).
- Collections, all with plain-English labels: Home Page, About Kate, Consulting Offerings, Endorsements Page, Endorsements (one file per entry, `content/endorsements/`), Clients (`content/clients/`), Approach Page, Partner Projects Page, Contact Page, Site Settings (company copy, contact placeholders, CTA band, menu link names, footer headings, `showEndorsements`), Mottos. Page collections are single fixed files (no create or delete), each with a `router` to its page; Site Settings and Mottos open on the home page.
- Endorsements and Clients are read from their folders at build time (`src/content/endorsements.ts`, module-scope `readFileSync`, allowed in prerender) and sorted by an `order` field. They edit as forms (no `router`): only the Endorsements Page document previews live.
- Placeholders Kate fills are bracketed in content (`[Kate to finish this sentence]`, `[Kate to write this description.]`, `[Years]`). Drafts written for Kate carry an "This is a draft" toggle (Home "Why HD?" callout, About "Who I Am"); it is a note for Kate and does not hide anything.
- Uploads go to `public/uploads/`. `next.config.ts` allows `assets.tina.io` images, which Tina serves while Kate previews an upload. Generated `public/admin/` and `tina/__generated__/` are gitignored; commit `tina/tina-lock.json`.
- Scripts: `npm run dev` runs Tina's local editor with `next dev` (`dev:site` for Next alone). `npm run build` runs `tinacms build` (Tina Cloud when `TINA_TOKEN` is set, otherwise `--local`), then `next build`. Tina Cloud is connected in Vercel (Production and Preview); every branch must push an up-to-date `tina/tina-lock.json` or the build fails its schema check, so regenerate it (`tinacms build --local --skip-cloud-checks`) after any schema change.
- Kate's how-to guide: `docs/editing-guide.md`. Update it whenever a collection or label changes.
- History: a first live-preview editor for four pages (Oct 19 2026, commit 78556ca) was replaced by a form-only setup for all six pages, then by this visual setup (Oct 28 2026), after the editor showed an empty sidebar because pages had a `router` but never called `useTina`.
- Env vars (Vercel): `NEXT_PUBLIC_TINA_CLIENT_ID`, `TINA_TOKEN` from the Tina Cloud project linked to the GitHub repo.
