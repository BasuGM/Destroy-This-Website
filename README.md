# Destroy This Website

[![Verify and deploy](https://github.com/BasuGM/Destroy-This-Website/actions/workflows/pages.yml/badge.svg)](https://github.com/BasuGM/Destroy-This-Website/actions/workflows/pages.yml)
![Node.js 24](https://img.shields.io/badge/Node.js-24-43853D?logo=nodedotjs&logoColor=white)
![Next.js 16](https://img.shields.io/badge/Next.js-16-black?logo=nextdotjs)
![React 19](https://img.shields.io/badge/React-19-087EA4?logo=react&logoColor=white)
![TypeScript 5](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)

**[Play Destroy This Website ↗](https://basugm.github.io/Destroy-This-Website/)** · [Controls](#controls) · [Screenshots](#screenshots) · [Architecture](#architecture) · [Run locally](#run-locally)

Forma promises to bring clarity to your work. Grab **clarity** and throw it into the dashboard.

[![Forma's intact desktop page with a running paper mascot, a release calendar and five tools](docs/images/hero.png)](https://basugm.github.io/Destroy-This-Website/)

## Controls

Start with **Grab** selected and sound muted. A tap follows a link. Move six pixels to start dragging instead. On touchscreens, swipe the blank space around the pieces to scroll.

| Key | Tool | Try it |
| :---: | --- | --- |
| `1` | Grab | Flick a word at another piece to knock it loose. |
| `2` | Bomb | Tap the space between two words to blast them apart. |
| `3` | Gravity | Drop the whole page. Follow **View wreckage** to the pile below. Gravity stays on until Restore. |
| `4` | Magnet | Hold to gather nearby pieces, then release to let them coast. |
| `5` | Black Hole | Tap to open a vortex for 1.4 seconds. Pieces disappear into its core. |
| `R` | Restore | Bring every piece home, clear damage and return to Grab. |

Press **Escape** to cancel an active tool. The speaker button enables locally generated sound. Reduced motion makes Restore instant and limits particles.

## Screenshots

### After the blast

![Desktop view of displaced headline words and illustrations after using Bomb](docs/images/blast.png)

The dock stays put as the page comes apart. Each visible piece counts once when it moves at least 24 pixels from home or disappears into a vortex. At 100% damage, Forma has a final message for you.

### The same page on a phone

| Intact | In motion | Restored |
| :---: | :---: | :---: |
| ![Phone layout with Grab selected](docs/images/mobile.png) | ![Scattered letters and artwork on a phone](docs/images/mobile-blast.png) | ![The mobile headline and dashboard back in place](docs/images/mobile-restored.png) |
| The status row sits above five touch targets. | The gaps stay open while the pieces move. | The damage counter returns to zero. The first-throw hint stays dismissed. |

## Architecture

Next.js exports one static route. The browser runs the simulation, renders the effects and generates sound. Each movable piece has a stationary outer slot and an inner visual. The slot preserves the layout while the visual travels across the page.

```mermaid
flowchart LR
    Page["Forma page"] --> Slots["Measure slots after fonts load"]
    Slots --> World["Matter.js bodies"]
    Input["Pointer, keyboard and dock"] --> Controller["Play controller"]
    Controller --> Fields["Throw and field calculations"]
    Fields --> World
    World --> Paint["CSS transforms on inner visuals"]
    World --> Damage["Unique damage counter"]
    Damage --> UI["Dock and tab title"]
    Controller --> FX["Canvas particles and Web Audio"]
```

### How Restore works

The engine advances in fixed 60 Hz steps. It stops scheduling frames when the bodies sleep and effects finish. Restore hands control of the visuals to Motion so the engine cannot overwrite the return animation.

```mermaid
flowchart TD
    R["Restore"] --> Stop["Cancel input, effects and physics updates"]
    Stop --> Check{"Reduced motion or no loose pieces?"}
    Check -->|No| Snapshot["Read current positions, angles and scales"]
    Snapshot --> Spring["Stagger the spring return and reveal consumed pieces"]
    Check -->|Yes| Reset["Clear transforms and remeasure slots"]
    Spring --> Reset
    Reset --> Ready["Rebuild pinned bodies, reset damage and select Grab"]
```

## Stack

| Responsibility | Technology | Source |
| --- | --- | --- |
| Page and dock | Next.js App Router, React, TypeScript | [page.tsx](web/app/page.tsx) |
| Artwork and typography | SVG, CSS, Inter Variable, Geist Mono | [Artwork](web/app/art.tsx) · [Styles](web/app/style.css) |
| Physics and restoration | Matter.js, Motion | [Controller](web/app/play.ts) · [Fields](web/helpers/fields.ts) |
| Layout and damage | DOM measurements, TypeScript | [Slots](web/helpers/slots.ts) · [Progress](web/helpers/game.ts) |
| Effects and audio | Canvas 2D, Web Audio API | [Effects](web/app/play.ts) |
| Verification and deployment | Node.js 24, Playwright, GitHub Actions, GitHub Pages | [Workflows](.github/workflows) |

## Run locally

Use Node.js 24 and npm. From the repository root, run

```sh
cd web
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). To preview the static export, stop the development server and run these commands from `web/` with Python 3 installed.

```sh
npm run build
python3 -m http.server 8766 --bind 127.0.0.1 --directory out
```

Open [the static preview](http://127.0.0.1:8766/). In a second terminal, run the checks from `web/`.

```sh
npm run lint
npm run typecheck
npm test
npm run qa
```

The local QA suite uses Google Chrome. It captures five viewport widths from 320 to 1440 pixels in `web/qa/` and checks that restored pieces land within one CSS pixel. See [browser checks](web/README.md) for touch and lifecycle tests.

## Deployment

[Next.js CI](.github/workflows/nextjs.yml) checks pull requests against both the site root and `/Destroy-This-Website/`. On pushes to `main`, [the Pages workflow](.github/workflows/pages.yml) runs the same checks and publishes the tested project-path export. A failed check blocks deployment.
