<p align="center"><img src="logo.svg" width="88" alt="Onpulse logo"></p>
<h1 align="center">Onpulse</h1>
<p align="center">480 digital sculptures that ripple with the gas used in the latest Ink block.</p>
<p align="center"><a href="https://onpulse.ink">Website</a> · <a href="https://x.com/Onpulseink">X</a> · <a href="docs/sculptures.md">The sculptures</a> · <a href="docs/how-it-works.md">How it works</a></p>

![A dark violet ink sculpture beside the words Watch Ink move](preview.jpg)

A block explorer shows you numbers. Onpulse shows you the same activity as movement: when a block on [Ink](https://inkonchain.com) uses more gas than usual, the ink on screen ripples harder.

## Contents

- [What you can do](#what-you-can-do)
- [The six families](#the-six-families)
- [From block to ripple](#from-block-to-ripple)
- [Running it locally](#running-it-locally)
- [Project layout](#project-layout)
- [Browser support](#browser-support)
- [Performance](#performance)
- [Privacy](#privacy)
- [Status](#status)

## What you can do

- Scroll through all 480 sculptures. Neighbouring numbers melt into each other instead of switching.
- Drag or swipe a sculpture to turn it, or tap it to send a ripple through it.
- Open a number directly: [`onpulse.ink/?form=281`](https://onpulse.ink/?form=281).
- Save any sculpture as a 1400 × 1400 PNG.
- See the last 24 blocks the page has read, each linked to the Ink explorer.

## The six families

| Numbers | Family | Shape |
|---|---|---|
| 1 to 80 | **Coil** | Two tubes wound around the same ring |
| 81 to 160 | **Drift** | Five drops that keep merging and pulling apart |
| 161 to 240 | **Reef** | A thin sheet folded through a ball, with holes right through it |
| 241 to 320 | **Halo** | Three rings on separate axes around a small core |
| 321 to 400 | **Bloom** | Six deep folds wrapped around a sphere |
| 401 to 480 | **Prism** | A twisted square column with ridged sides |

The number sets the proportions, so 281 is built the same way every time. [docs/sculptures.md](docs/sculptures.md) lists what changes inside each family.

## From block to ripple

1. Every four seconds the page asks a public Ink node for the latest block.
2. It compares the gas used with a running average of recent blocks.
3. The ratio becomes the strength of the ripple, held between a floor and a ceiling so a quiet block still registers and a busy one doesn't tear the shape apart.

The formula and the numbers behind it are in [docs/how-it-works.md](docs/how-it-works.md).

## Running it locally

There is no build step and there are no packages to install. Serve the folder with any static server:

```sh
git clone https://github.com/onpulseink/onpulse.git
cd onpulse
python -m http.server 4173
```

Then open http://localhost:4173.

To use a different Ink node, change the `RPC` constant near the top of the main script in `index.html`. The node has to allow requests from browsers (CORS).

## Project layout

```
index.html              the whole site: markup, styles, shaders, script
preview.jpg             image shown when the link is shared
apple-touch-icon.png    home screen icon
logo.svg                logo
docs/how-it-works.md    live data, motion and rendering
docs/sculptures.md      the six families and their parameters
SECURITY.md             how to report a problem, and what this site never asks for
```

Everything the browser needs is in `index.html`. The two shaders sit in their own `<script>` blocks: `ink-shader` draws the ink behind the page and `sculpture-shader` draws the sculpture.

## Browser support

The site needs WebGL 1, which current versions of Chrome, Edge, Firefox and Safari all include. Without it the page still works as text over a plain gradient, and Save image is hidden.

If the system is set to reduce motion, the opening is skipped and the sculptures stay still.

## Performance

The sculpture is ray marched for every pixel, which is heavy for older graphics chips. The page watches its own frame time and lowers the rendering resolution when it falls behind, then raises it again when there is room.

## Privacy

There are no accounts, cookies or analytics. The page contacts two outside services: a public Ink RPC node for block data and Google Fonts for the lettering. Both can see your IP address, as any website can.

## Status

Working today:

- [x] All 480 sculptures
- [x] Ripples driven by gas used on Ink
- [x] A link for every number
- [x] PNG export

Not decided yet:

- [ ] How the sculptures will be released
- [ ] Whether they will cost anything
- [ ] The release date

There is no Onpulse token or mint. Onpulse is an independent project and is not affiliated with Ink.
