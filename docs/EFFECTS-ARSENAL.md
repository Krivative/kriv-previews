# Effects arsenal (backgrounds, movement, interaction)

2026-11-23. Kriv, on pinning /ph-rates seed 211: "keep all effects in the arsenal so we always have depth when making websites. Always take into account minuscule details like these effects, backgrounds, interactivity, etc. when using the randomizer for websites."

Nothing here is deleted when a seed is pinned. Every effect below stays in the code, stays reachable through `?seed=` outside production, and is a trait the randomizer can draw. All of them are drawn in code (no images, no paid assets), use brand colours from CSS tokens (`--ink`, `--paper`, `--care`, `--sand`, signal lime `#e7fa78`), pause off screen, draw one still frame with reduced motion, and leave the content readable without JavaScript.

Source today: `src/sections/` on branch `claude/ph-rates-seeded` (the /ph-rates page). The names start with `Ph` because they were born there. They take no PH-specific data and can be lifted into any site as they are.

## The catalog

### Hero backgrounds (`PhBackdrop.tsx`, trait `backdrop`)
| Effect | What it does | Pointer / touch | Seen in |
|---|---|---|---|
| glow | Soft colour glows in the brand spectrum (CSS only, cheapest) | none | 201-203 |
| veil | Paper with ruled lines laid over a living sea (`PhSea` tide palette); the pointer lifts a soft hole to show the water | follows pointer; drifts by itself on phones, tracking the visible part of tall sections | 204 hero; 207-212 under "How your plan builds" |
| contour | Sea-chart contour lines (marching squares over a wave field), every fourth line Care blue | lines swell around the pointer | 205, 207-212 hero |
| halftone | Printer's dot field; can print the kriv wordmark on load (clock-based, so it works in background tabs); a wave runs through it | dots swell and turn Care blue under the pointer | 206 hero; 207-209 figures; 210-212 packages + estimate |
| halftone, pinned | Same, as a one-screen sticky canvas inside a long run of sections; dots are offset by scroll so they stay printed on the page | same | 210-212 (packages and estimate as one surface) |
| sea | The living-water hero (`PhSea.tsx`, light/dark/tide palettes) | ripples | 201 |

### Section layers (`PhLayers.tsx`, traits `figuresLayer`, `detailsLayer`, pool `PH_LAYERS`)
| Effect | What it does | Pointer / touch |
|---|---|---|
| aurora | Three brand-spectrum glows (Care, lime, sand) wander slowly | the nearest glow follows the pointer |
| chart | Graph paper drifting sideways, every fourth line Care blue | bends like a lens around the pointer (a wandering lens on phones) |
| ripple | Sonar rings from a wandering point every 1.5 s | the pointer drops rings where it moves |
| drift | Thin currents like wind on water, with faded trails | currents curl around the pointer |

Rule built in: the two sections on one page never get the same layer.

### Movement (`PhEffects.tsx`, trait `motion`)
- **reveal**: the hero rises in; `[data-reveal]` items rise as they enter; `[data-count]` numbers count up; `[data-progress]` gets `--p` (0 to 1) as it scrolls, and lights its `[data-i]` children (the 14-day rail fills, a footer wordmark inks in).
- **calm**: still.

### Interaction (`PhEffects.tsx`, trait `touch`)
- **tilt**: the hero's floating cards move with the pointer at different depths (`--tx`, `--ty`).
- **magnet**: buttons marked `data-magnet` lean toward the pointer.

### Cards around the hero (trait `cards`)
- **corners**: four plan cards in the hero's corners at different depths; below 1360 px they line up under the text, two columns on phones.
- **floating** hero (trait `hero`): drifting product cards beside the headline.

### Story (`PhStory.tsx`, trait `story`)
- **pinned**: a sticky card that changes as the steps scroll past.
- **timeline**: the steps on one rail that fills as you scroll.

### Marquees (`PhMarquee.tsx`, part of `under: "rich"`)
- **line**: a thin mono ticker (a real list, such as the services); screen readers read one copy.
- **big**: large italic Fraunces facts at the foot of a band, running the other way.
- Both pause on hover and stand still with reduced motion. Content must be real data from the page (never invented claims).

### Footers that play with the logo (`PhLogoPlay.tsx`, trait `footer`)
| Effect | Colour | What it does |
|---|---|---|
| wordmark | ink | giant spectrum kriv× |
| inkfill | ink | kriv× inks in as you reach the end of the page |
| lime (repel) | signal lime | letters lean away from the pointer; the × faces it and spins on click |
| care (wave) | Care blue | letters bob like water, higher near the pointer; click to splash |
| sand (drag) | Operations sand | pick up any letter and throw it; it springs home |
| band | plain | quiet footer |
Taps make letters jump on phones; with reduced motion the logo stays still. `PhLogoPlay` takes `letters`, `lastClass`, `className`, `hint` and `spin`, so any brand's mark can be the toy: PCO Dental uses its A5 ring with P, C, O and the teal line (`spin={false}` keeps the line level).

### Used on
- /ph-rates (seed 211, live).
- PCO Dental (`src/sections/pco/pco-fx.ts`): **seed 514 pinned and live (23 Nov 2026)**; every other seed stays reviewable with `?fx=` off production: 302 / 303 / 319 (generation 1, Kriv likes 303), 412 / 404 / 420 (generation 2), 537 / 509 / 514 (generation 3, whole site for parents): every arsenal layer recoloured through tokens (`--ink`, `--care`, `--sand`, `--spark`).

## The randomizer checklist (every website, not only /ph-rates)

When a randomizer composes a site, it rolls the small things too, not just the colours and fonts. Each candidate should state its pick for every line:

1. **Hero background**: glow / veil / contour / halftone / sea, or a new one.
2. **Background per section**: every section that would otherwise sit still gets a layer from the pool (aurora / chart / ripple / drift / halftone / veil), no two neighbours the same, and the text stays readable (low strength, panels where needed).
3. **Movement**: reveal or calm; count-ups for real figures; scroll progress for timelines.
4. **Interaction**: tilt / magnet / none; something answers the pointer in the hero and near the end.
5. **Marquee**: none, one or two, carrying real content (services, offer facts), placed where it reads as part of the page.
6. **Footer and logo**: one of the logo-play footers, the business's own mark in place of kriv× for client sites.
7. **Closing band**: tight spacing, readable contrast in every colourway.
8. **Fallbacks**: reduced motion, no JavaScript, phones (no sideways scroll), background tabs.

New effects are added to this file and to a trait pool, so the arsenal only grows. Pinning a seed never removes an effect.

## Generation 2 (23 Nov 2026, Kriv on PCO Dental: "completely new effects and style")

### More section layers (`PhLayers2.tsx`, registered in `PhLayers.tsx`)
| Effect | What it does | Pointer / touch |
|---|---|---|
| bubbles | small clear bubbles rising with a wobble, like rinse water | the pointer pops the bubbles it touches |
| glints | four-point sparkles that twinkle like light on a clean surface | they gather and brighten near the pointer |
| silk | bundles of fine parallel lines that sway like ribbons | the pointer presses a soft dent into them |
| caustics | the moving light pattern on the floor of a clear pool (drawn small, scaled up soft) | brighter by the pointer |
| nodes | drifting points that link up when close, like a care network | the pointer becomes a node and pulls links to it |

### More interaction (`FxPlus.tsx`)
- **spotlight**: a soft light in the accent colour follows the pointer across each section.
- **3D cards**: `[data-tilt]` cards turn toward the pointer with a moving glare.
- **scroll bar**: a thin progress bar across the top (`--scroll`).
- **hero parallax**: `--hs` (0 to 1 over the first screen) drives a drifting, turning hero object.

### Style traits a seed can roll (PCO `pco-fx.ts`, reusable as a pattern)
- palette (variants inside the brand: clinic, pearl, mint, dusk), heading type (sans / the brand's serif), corners (soft / crisp), buttons (pill / outline);
- entry: how things arrive (rise / wipe open / blur into focus).

## Generation 3: the whole site, graphics included

A seed can rebuild the content half of a site, not just decorate it: layout (split / centred / stacked with shortcuts), section order, headline,
and code-drawn graphics in one of three art styles (`src/sections/pco/PcoArt.tsx`: fine line, glass, blueprint with labels).
PCO's version is written for parents whose children are old enough for braces and adults weighing bigger treatments:
questions to ask the clinic, treatment examples clearly marked "to confirm with the clinic" (the clinic has not confirmed
its services), and a consultation-to-follow-up plan. (Illustrative photos were added later for 514; see the photos section below.)

Checklist addition: when the audience is set (for PCO, parents), the randomizer rolls layout, graphics and copy angle for that audience,
and never claims a service, price or result the business has not confirmed.


## Photos with the effects (23 Nov 2026, PCO 514)
- **Annotated photo**: a real-looking photo with a code-drawn diagram floating on it as a card (hero).
- **X-ray card**: the photo turns into its diagram on hover or keyboard focus with a circular wipe; on touch screens the diagram sits as a small inset.
- **Lit steps**: each timeline step has a photo that saturates when the scroll rail reaches it.
- **Photo parallax**: `[data-parallax]` images drift a few pixels against the scroll (`--py`, FxPlus) and zoom slightly on hover.
- Generated photos are always labelled "Illustrative photo" and never presented as the business's own place, team or customers. Make them with the business's Magnific page (Unlimited, run in the app) and keep the prompts on the board.


## Complete index (everything built so far, 23 Nov 2026)

Pinning 514 on PCO removed nothing: every item below stays in code and in its pool, ready for any new site.

| Kind | Items | Where |
|---|---|---|
| Hero backgrounds | glow, veil, contour, halftone (and pinned halftone), sea | `PhBackdrop.tsx`, `PhSea.tsx` |
| Section layers, gen 1 | aurora, chart, ripple, drift (+ contour, halftone as layers) | `PhLayers.tsx`, `PcoFxLayer.tsx` |
| Section layers, gen 2 | bubbles, glints, silk, caustics, nodes | `PhLayers2.tsx` |
| Movement | reveal / calm, count-ups (`data-count`), progress rails (`data-progress`, lit `data-i` steps), entries rise / wipe / blur | `PhEffects.tsx`, `pco.module.css` |
| Interaction | tilt, magnet buttons, spotlight, 3D cards with glare, scroll progress bar, hero parallax (`--hs`), photo parallax (`--py`) | `PhEffects.tsx`, `FxPlus.tsx` |
| Hero objects | molar float / still / parallax (drifts and turns with scroll), tilt toward the pointer | PCO `pco-fx.ts` trait `molar` |
| Marquees | line, big; one or two (campaign titles, trial facts) | `PhMarquee.tsx` |
| Logo footers | wordmark, inkfill, repel, wave, drag, band; any brand's letters; tones sage / mint | `PhLogoPlay.tsx` |
| Style traits | palette (clinic, pearl, mint, dusk), heading type (sans / serif), corners (soft / crisp), buttons (pill / outline), pointer (spotlight / cards / both), bar on/off | PCO `pco-fx.ts` |
| Whole-site traits | layout (split / centred / stacked + shortcuts), section order, headline, two extra section layers | PCO `pco-fx.ts`, `PcoFamily.tsx` |
| Graphics | code-drawn subjects (braces, implant, crown, plan) in line / glass / blueprint | `PcoArt.tsx` |
| Photos with effects | annotated photo, collage, x-ray card, lit steps, photo parallax, "Illustrative photo" labels | `PcoFamily.tsx`, `pco.module.css` |
| Sports layers, gen 4 | objects balls / paddles / merch / mix × motion bounce / rally / drift / orbit / knock × touch hit / follow / tilt / throw; kits pickleball, tennis | `SportsLayer.tsx`, `sports-fx.ts` |


## Generation 4: sports objects (29 Nov 2026, EKOURT Pickleball)

Kriv: every section of the EKOURT site rolls its own interactive background built from pickleball things (paddles, balls,
EKOURT merch), and no two sections roll the same. Built so any sports client can reuse it.

### Sports layer (`src/sections/SportsLayer.tsx`, pools in `src/sections/sports-fx.ts`)
A canvas under the section's content. Each roll is three picks:

| Trait | Options | What it does |
|---|---|---|
| objects | balls / paddles / merch / mix | pickleballs with holes that spin / paddles with edge guard, stripe and taped grip / a V-neck jersey with side panels and a short mark (EK) plus a crew tee with the wordmark / all of them |
| motion | bounce | gravity and a springy floor; they keep bouncing and wrap sideways |
| | rally | balls arc from side to side; with paddles in the set, one paddle at each end tracks the ball and swings through |
| | drift | everything floats slowly and wraps |
| | orbit | rings around the middle, alternate rings turning the other way |
| | knock | objects rest in place; a ball is shot across every couple of seconds and knocks them away; they spring home |
| touch | hit | the pointer swats what it touches; a click or tap bursts nearby objects away |
| | follow | paddles (or everything, when there are no paddles) gather round the pointer or the last tap |
| | tilt | objects turn and lift toward the pointer like hovered cards (a tap tilts them on phones) |
| | throw | pick one up and fling it; on phones a finger on an object grabs it, anywhere else the page scrolls as usual |

- `rollSportSections(seed, sections, want)` rolls a whole page: all four object sets, all five motions and all four
  interactions appear before any repeats, neighbours never share objects, motion or interaction, no two sections share a
  triple. `want` pins a section to some sets (EKOURT's merch band always shows merch or the mix).
- `sportHint(roll, kit)` gives the small on-page hint ("Hit a ball", "Move · the paddles follow", "Grab one and throw it").
- Kits: `pickleball` (holed ball, solid paddle) and `tennis` (seamed ball, strung racket). Merch is shared. A new sport
  is one ball and one bat drawing in `SportsLayer.tsx`.
- Colours from tokens on the page: `--ink`, `--paper`, `--court`, `--turf`, `--spark`, `--ball` (+ `--ball-light`,
  `--ball-dark`). Strength is the canvas `opacity`, set per band so text stays readable; light bands also get a soft halo
  in their own colour behind the words.
- Pauses off screen, one still frame with reduced motion (no listeners either), never takes clicks (links and buttons
  under it always work), no sideways scroll on phones.

### EKOURT as a randomizer site (`/for/ekourt`, `src/sections/ekourt/`)
- Sections: hero (EKOURT's own court photo), courts, booking, merch, visit (the sign photo), footer. Each gets a sports
  layer; the merch marquee and the facts marquee carry only real items.
- Other traits a seed rolls: palette (court / night / turf), hero side (left / right), footer (PhLogoPlay with the letters
  E K O U R T: repel / wave / drag), one or two marquees.
- `?fx=<seed>` outside production; a collapsible seed bar shows the roll and links the candidates. Candidates 800 (night,
  wave), 847 (turf, repel, two marquees), 930 (court, drag). Nothing pinned yet: Kriv picks.
- Facts only: 4 indoor courts, Lapu-Lapu City, soft opening 28 Nov 2026, the sign's tagline, the booking demo at
  pickleball.kriv.agency. Hours say "to confirm"; merch is labelled concept, not on sale, no prices.

Checklist addition: for a sports or venue client, the section backgrounds can come from the sports layer pool; roll them
per section with `rollSportSections` so the page never repeats a background.


## Generation 5: calm and realistic (29 Nov 2026, EKOURT, Kriv's review of 800 / 847 / 930)

Kriv: "too much playing around ... have our current effects on the arsenal redesigned as small balls ... reduce the paddles
and make the icons more realistic instead of cartoonish." He liked 800's merch band and the direction of 930's bookings.
Then: "there should be no recycled effect for the three samples to choose from."

### Realistic drawings (`src/sections/sports-draw.ts`, used by generations 4 and 5)
- **Ball**: plastic body lit from the top left, rim shade, specular highlight, 26 holes with a dark inside and a lit lip,
  foreshortened as the ball turns. Small balls come from cached sprites (`ballSprite`, `putBall`), so hundreds stay cheap.
- **Paddle**: quiet carbon weave, sheen band, thin accent stripe, black edge guard with a highlight, throat, wrapped grip
  with cylinder shading and an end cap, small wordmark.
- **Shirt**: curved shoulders and waist, lit from the left with shaded sides, soft folds, back of the neck inside the
  collar, ribbed collar, stitched hems; jersey with narrow mesh panels and a small print, tee with a chest wordmark.
- `ShirtArt` draws the same shirt still for product cards; `/for/ekourt/kit` (review only) shows every drawing at full size.

### 18 calm layers (`SportsArsenal.tsx` + `sports-fx-more.ts`, pool `SPORT_FX`, component `SportsFx`)
| Layer | Built from | What it does | Pointer / touch |
|---|---|---|---|
| field | halftone | a grid of tiny balls; a slow diagonal band swells them | swells and spins the ones near it |
| rise | bubbles | small balls rising with a wobble | bats them aside; a tap bursts them |
| trail | drift | balls on slow currents with faint trails | currents curl round the pointer |
| net | nodes | drifting balls tied by thin net cords | the pointer joins the net |
| rings | ripple | a ball drops and bounces; each bounce rings out on the floor | a tap drops a ball there |
| orbit | 930's bookings | balls on a tilted ring in depth, near ones bigger | grab one and throw it; it finds its place |
| merch | 800's merch | jerseys and tees resting; a ball knocks through now and then | they gather round the pointer |
| rally | (paddles) | the only paddles: two small paddles and one ball in a slow rally | a tap makes the next swing early |
| rack | new | shirts on hangers along a rail (right of the copy; below it on phones) | the pointer brushes them |
| spin | new | shirts on a slow carousel in depth, each turning | the pointer steers the turn |
| court | chart | a court in perspective with one ball rallying over the net | the view leans with the pointer |
| stream | new | a river of balls in three depth lanes | the pointer parts it |
| rain | new | balls fall one at a time, bounce and roll away | the pointer deflects them |
| bokeh | aurora / caustics | out-of-focus balls drifting in depth, a few in focus | the pointer shifts the depth |
| lines | chart | faint court lines with balls rolling along them | the lines bend round the pointer |
| shine | glints | resting balls catching the light in turn | the ones near the pointer glint |
| pile | new | a stacked heap of balls in a corner | the pointer pushes in; a tap pops balls up; they settle |
| wave | silk | two rows of balls on a slow travelling wave | the pointer lifts the wave |

Line colours (cords, rings, trails, court lines) come from `--fx-line`, set per band (dark on light bands, light on dark).
All: paused off screen, one composed still frame with reduced motion (checked: 18 of 18 drawn, zero redraws), no clicks taken.

### EKOURT generation 5 (seeds 1000 and up)
- Merch rolls one of merch / rack / spin; booking one of orbit / court / stream; hero, courts, visit and footer take four
  different layers from the other twelve. No hint chips (discovered, not announced).
- Samples **1000** (turf: rain, bokeh, orbit, merch, rings, rally), **1138** (night: shine, field, stream, rack, lines,
  wave), **3376** (court: rise, net, court, spin, pile, trail): 18 different backgrounds, none repeated. Older seeds
  (800, 847, 930) still give generation 4.

## Rule: no plain colour backgrounds (Kriv, 29 Nov 2026, for all future websites)
No surface is a flat fill: every band, header strip, marquee and card gets light (gradient pools, a court-colour glow) and
texture (fine grain, weave, paper) under its effects. The base must carry the look alone, because canvas effects pause off
screen and stand still with reduced motion. EKOURT's version: `--grain-dark` / `--grain-light` SVG noise in
`ekourt.module.css` with gym-light pools.

Checklist addition: **9. Backgrounds**: no flat `background: <colour>` anywhere; name each surface's light and texture.


## 29 Nov 2026 additions (EKOURT 3376 refined)
- **atom** layer (`sports-fx-more.ts`): balls as nuclei joined by double bonds, small balls orbiting on tilted rings in depth;
  the nucleus nearest the pointer leans toward it and its electrons speed up; a tap excites an atom (bigger rings, then
  settles). Placed in open space (beside the heading, below the content). Kriv: "more atom like connections".
- **Logo play with vector parts** (`PhLogoPlay` `parts` + `partStyles`): any real logo, split into pieces placed in % of the logo box,
  plays like the letters (repel / wave / drag; the last piece spins). EKOURT: E, K, "urt" and the ball, traced locally
  from the PNG (`src/sections/ekourt/ekourt-logo-vector.ts`, script in KRIV Brain `outputs/ekourt/brand/vectorize.cjs`).
- **Court-surface band** (`data-tone="acrylic"` in `ekourt.module.css`): the court itself as a background (acrylic blue in a green surround, painted
  lines, gym light, grain). **Pickleball cursor**: the logo's ball as the pointer, with a blue ring on links and controls.
- Per-seed refinements live in `EK_OVERRIDES`; new sections take layers the seed does not use yet (`extra`).
