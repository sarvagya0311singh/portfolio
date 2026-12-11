# DESIGN

**World: the hall.** A snooker hall at night, with one lamp-lit table played one shot at a
time. The bio says it ("snooker taught me to slow down and focus on one shot at a time"), and it
gives a game developer a page that behaves like a game without turning into an arcade costume.

## Grounds

Every section is painted in one ground (`Section` prop `ground`). Ground classes remap the
semantic tokens, so components only use `bg-canvas`, `text-fg`, `text-secondary`, and so on.

| Ground | Class | Canvas | Text / secondary / muted | Accent | Used for |
|---|---|---|---|---|---|
| Hall | `.ground-hall` (default) | `#0b1310` | `#f4edda` / `#c3cbbb` / `#8fa396` | yellow `#f3c13a` | About, Journey, Skills, case study, 404 |
| Baize | `.ground-baize` + `.felt` + `.lamp` | `#11533a`, lit to `#1a6f4d` | `#f4edda` / `#e6eadb` / `#dae3d4` | yellow | Hero, Connect, Skills table cloth |
| Ivory | `.ground-ivory` | `#f4edda` | `#0f1a14` / `#33443a` / `#55655a` | red `#a8222b` | Projects (the one light region) |

Contrast is measured against the brightest point of the lamp pool. Every text role passes 4.5:1.

**Colour balls** (`--ball-*`) are the categorical palette and the section markers, in potting
order: About is yellow, Journey green, Projects brown, Skills blue, Connect pink, and the footer
black. Journey kinds: education blue, work red, certification pink.

**Rails:** `.rail-top` / `.rail-bottom` (mahogany `#3b1e12`, lit edge `#6a3a22`) edge every baize
region; `.skills-table` is the full rail with six pockets.

## Type

| Role | Face | Setting |
|---|---|---|
| Display (`h1`, `h2`, `.display`) | Big Shoulders Display 800 | uppercase, line-height 0.84–0.9, `text-display` (≤13rem), `text-section` (≤8rem), `text-h1`, `text-h2`, `text-h3` |
| Text | Schibsted Grotesk 400–700 | 17px body, 1.6–1.7 leading, measure ≤ 62ch; italic for section subtitles |
| Labels | Schibsted 700 | 12px uppercase, 0.1–0.14em tracking |
| Data | JetBrains Mono | dates, durations, counts, coordinates, clock only |

All faces are self-hosted from `/public/fonts`, with the latin subsets preloaded and
metric-matched fallbacks.

## Components

- **Button**: pill. Primary is `bg-fg text-canvas` (ivory on baize, ink on ivory) and turns
  yellow on hover. Secondary is a 2px outline. Press is `scale(0.97)` over 160ms.
- **Section heading**: colour ball + display label, with an italic subtitle.
- **Rows** (Connect): a display label + detail + a 44px circular icon button, with 2px dividers.
- **Section nav**: colour balls. A rail on the right at xl and up; below that, a bottom bar that
  hides while you scroll down.

## Motion

Tokens: `--ease-out-expo` (0.16, 1, 0.3, 1) for one-time entrances, `--ease-out-quart`
(0.25, 1, 0.5, 1) for UI, and `--ease-in-out` for on-screen movement. These are mirrored in
`src/lib/motion.ts`.

| Moment | Motion |
|---|---|
| Hero load | The lamp warms (1.1s opacity). Items rise 14px over 600ms with a 60ms stagger. The name never animates (it's the LCP element). |
| The break (signature) | 650ms after load the cue ball breaks the rack (canvas physics). The pointer acts as a cue afterwards. Idle costs nothing. |
| Section heading | The ball rolls in (700ms, −240°) and the heading wipes on (clip-path, 600ms). Once per section. |
| Scroll reveals | `useEntrance` arms only elements that are below the fold after hydration. 24px / 600ms, children staggered 70ms. |
| Skills | Physics starts only once the table is 35% in view, so the drop is seen. |
| Hover / press | 200ms colour; 160ms press scale. Hover motion is gated to fine pointers. |

Reduced motion keeps opacity changes only. Canvases draw a still rack, and physics falls back to
a static grid.

## Signature features

| Feature | Where | Notes |
|---|---|---|
| Cue-ball cursor | `layout/Cursor.tsx` | Fine pointers only, off under reduced motion. Exact dot plus trailing ring; `data-cursor="…"` turns it into a labelled ivory pill. |
| Magnetic buttons | `primitives/Magnetic.tsx` | Hero CTAs and "Open case". Spring pull capped at ~12px; mouse only. |
| Working pockets | `widgets/SkillsSandbox.tsx` | A chip thrown into a pocket sinks (260ms), the Pots score ticks, and it drops back in, so no skill is lost. |
| Scoreboard ticker | `layout/Ticker.tsx` | Broadcast-style strap at the top of the footer; existing facts only; pauses on hover, static under reduced motion. |
| Sticky footer reveal | `.site-main` / `.site-footer` | The page lifts off the pinned black-ball footer and its full-width name sign-off. |
| Console | `layout/Console.tsx` | Press ` or the corner button. Answers come from the content files; `rack` re-breaks the hero table. |
| Film grain | `.film-grain` | One static noise layer at 6% opacity. |

## Hero: the playable table (Dec 2026)

- **Layout:** a black hall (`.hero-hall`, `#050806`) with a soft lamp glow. On desktop the name
  lockup sits in a narrow left column and the table takes about 70–75% of the width
  (`--table-w`); on phones the name is on top and the table spans the width. The controls sit
  under the table.
- **Name lockup:** first name in Bodoni Moda italic (self-hosted, preloaded), surname in Big
  Shoulders, role in tracked caps with a yellow ×.
- **Opening:** the lockup starts at 2.5× (1.6× on phones), roughly centred, holds, then shrinks
  into its column (1.9s, `--ease-in-out`). The table slides in from 1.05s. It plays only on a real
  page load (`html.intro-played`) and never under reduced motion.
- **Game (`widgets/SnookerGame.tsx`):**
  - A 1000 × 500 unit table with 15 reds and the colours on their spots.
  - "Play" takes the table. Only the white is struck: point to aim (whole table, rails
    included), press and hold for power (the meter swings), release to shoot. On a keyboard,
    ←/→ aims, Space powers and R restarts.
  - Potted balls leave play and score their value; potting the white is a −4 foul and it
    returns to the D.
  - Physics use adaptive sub-steps (≤ ⅕ ball radius per step), so cut shots leave on the right
    line. The best score is stored per browser.

## Colour direction A: "the colours, potted in order" (Dec 2026)

Each section takes a deep version of its ball colour; `<main>` is painted by `ScrollTint`, which
blends between neighbouring sections as you scroll (and updates the phone's theme colour).
Without JS each section paints its own colour.

| Section | Tone | Background | Accent |
|---|---|---|---|
| Hero | hall | `#120b08` (mahogany shadow) | yellow |
| About | `tone-amber` | `#3a2a0e` | `#f3c13a` |
| Journey | `tone-baize` | `#0e3a28` | `#7fe0a8` |
| Projects | `tone-mahogany` (ivory cards) | `#2b150d` | `#ff8b75` |
| Skills | `tone-royal` | `#102456` | `#8cc4ff` |
| Connect | `tone-plum` | `#3a1028` | `#f4a3c4` |
| Footer | black | `#0b0806` | gold |

Contrast measured on every tone: text ≥ 10.9:1, secondary ≥ 9.3:1, muted ≥ 6.3:1, accent ≥ 7.6:1.

## Motion and interaction kit

- `SlidingTabs`: one pill slides to the selected tab (Skills filters, case-study tabs). Full
  tab semantics and arrow keys.
- `FlipNumber`: split-flap digits for every score and timer.
- Section titles drift sideways with scroll (`useScroll` on the heading row).
- Projects: on desktop the section pins and scroll drives the cards sideways; phones and
  reduced motion get a snap carousel instead.
- Case study: Overview · Architecture · Challenges · Screens tabs (swipe on touch). The cover
  morphs from the card via the View Transitions API (`viewTransition` links +
  `view-transition-name: cover-<slug>`).
- `Tilt`: 3D tilt with glare on project covers (fine pointers only).
- `lib/sound.ts`: synthesised sounds (no files), off by default, with a toggle near the console.
- `lib/achievements.ts`: nine badges with a toast on unlock, listed by the console's
  `achievements` command.
- Snooker shot replay: potting shots are recorded and can be replayed at half speed with
  trails.

## The hero snooker table (rebuilt Dec 2026)

- One canvas draws the whole table (wood, cloth, cushions, jaws, pockets, balls) from the same
  geometry the physics uses, so pockets and cushions line up at every size. All six pockets are
  the same size (about 1.6 balls across) and sit the same distance behind the cushion line.
- Cushions are line segments at the green's edge, and the angled jaws lead into each pocket. A
  ball whose centre crosses the cushion line can only be in a pocket mouth, so it always drops.
- Narrow containers (≤ 560px) draw the table upright with baulk at the bottom, sized to fit one
  screen along with the power cue.
- Power cue: a slot beside the table (underneath on phones) with the white at one end. Pull the
  cue back and let go to shoot. Holding the mouse on the table still works, and so do Space and
  the arrow keys.
- Rules live in `lib/snookerRules.ts` (unit tested): reds then colours, colours respotted while
  reds remain, then the colours in order, with fouls at 4–7 and the white in hand in the D.
