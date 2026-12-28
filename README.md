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
- [Controls](#controls)
- [Built with](#built-with)
- [Running it locally](#running-it-locally)
- [Project layout](#project-layout)
- [Documentation](#documentation)
- [Browser support](#browser-support)
- [Performance](#performance)
- [Privacy](#privacy)
- [Accessibility](#accessibility)
- [Questions](#questions)
- [Status](#status)
- [Contributing](#contributing)

## What you can do

- Scroll through all 480 sculptures. Neighbouring numbers melt into each other instead of switching.
- Drag or swipe a sculpture to turn it, or tap it to send a ripple through it.
- Open a number directly: [`onpulse.ink/?form=281`](https://onpulse.ink/?form=281).
- Save any sculpture as a 1400 × 1400 PNG.
- See the last 24 blocks the page has read, each linked to the Ink explorer.

## The six families

<table>
<tr><td width="33%" align="center"><a href="https://onpulse.ink/?form=21"><img src="docs/images/coil.jpg" alt="Coil 021"></a><br><b>Coil</b><br>1 to 80</td>
<td width="33%" align="center"><a href="https://onpulse.ink/?form=121"><img src="docs/images/drift.jpg" alt="Drift 121"></a><br><b>Drift</b><br>81 to 160</td>
<td width="33%" align="center"><a href="https://onpulse.ink/?form=201"><img src="docs/images/reef.jpg" alt="Reef 201"></a><br><b>Reef</b><br>161 to 240</td></tr>
<tr><td width="33%" align="center"><a href="https://onpulse.ink/?form=281"><img src="docs/images/halo.jpg" alt="Halo 281"></a><br><b>Halo</b><br>241 to 320</td>
<td width="33%" align="center"><a href="https://onpulse.ink/?form=361"><img src="docs/images/bloom.jpg" alt="Bloom 361"></a><br><b>Bloom</b><br>321 to 400</td>
<td width="33%" align="center"><a href="https://onpulse.ink/?form=441"><img src="docs/images/prism.jpg" alt="Prism 441"></a><br><b>Prism</b><br>401 to 480</td></tr>
</table>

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

```
strength = clamp(0.3 × gas / usual, 0.08, 0.8)
```

| Block | Gas compared with usual | Ripple strength |
|---|---|---|
| Nearly empty | 10% | 0.08 (the floor) |
| Quiet | 50% | 0.15 |
| Average | 100% | 0.30 |
| Busy | 200% | 0.60 |
| Very busy | 300% | 0.80 (the ceiling) |

## Controls

| Action | Mouse or keyboard | Touch |
|---|---|---|
| Move through the collection | Scroll, or the slider | Swipe up or down, or the slider |
| Previous or next number | Left and right arrow keys | Drag the slider |
| Turn the sculpture | Drag it | Swipe sideways on it |
| Send a ripple | Click the sculpture | Tap the sculpture |
| Jump to a family | Click its name | Tap its name |
| Pick any number | Random | Random |
| Go back to the start | Keep scrolling past the end | Keep swiping past the end |

## Built with

| Part | Choice |
|---|---|
| Page | HTML, CSS and JavaScript, no framework |
| Graphics | WebGL 1 with two GLSL fragment shaders |
| Chain data | Ink JSON-RPC, `eth_getBlockByNumber` |
| Sound | Web Audio, generated in the browser |
| Lettering | Unbounded and Figtree |
| Hosting | Static files on Vercel |

There are no runtime dependencies.

## Running it locally

There is no build step and there are no packages to install. Serve the folder with any static server:

```sh
git clone https://github.com/onpulseink/onpulse.git
cd onpulse
python -m http.server 4173
```

Then open http://localhost:4173.

To use a different Ink node, change the `RPC` constant at the top of [`js/main.js`](js/main.js). The node has to allow requests from browsers (CORS).

## Project layout

```
index.html                 markup and the two shaders
css/style.css              layout, type and responsive rules
js/main.js                 motion, rendering and live data
preview.jpg                image shown when the link is shared
apple-touch-icon.png       home screen icon
logo.svg                   logo
docs/                      documentation and images
.github/ISSUE_TEMPLATE/    forms for bugs and ideas
```

The shaders sit in their own `<script>` blocks in `index.html`: `ink-shader` draws the ink behind the page and `sculpture-shader` draws the sculpture.

## Documentation

| Page | What it covers |
|---|---|
| [How it works](docs/how-it-works.md) | From an Ink block to a ripple on screen |
| [The sculptures](docs/sculptures.md) | The six families and what each number changes |
| [Architecture](docs/architecture.md) | How the script is organised and what happens in a frame |
| [Rendering](docs/rendering.md) | Distance functions, ray marching, light and the ink background |
| [Design](docs/design.md) | Colours, lettering, logo and layout |
| [Development](docs/development.md) | Common changes, testing and publishing |
| [Security](SECURITY.md) | What the site never asks for, and how to report a problem |
| [Changelog](CHANGELOG.md) | What changed and when |

## Browser support

The site needs WebGL 1, which current versions of Chrome, Edge, Firefox and Safari all include. Without it the page still works as text over a plain gradient, and Save image is hidden.

If the system is set to reduce motion, the opening is skipped and the sculptures stay still.

## Performance

The sculpture is ray marched for every pixel, which is heavy for older graphics chips. The page watches its own frame time and lowers the rendering resolution when it falls behind, then raises it again when there is room.

## Privacy

There are no accounts, cookies or analytics. The page contacts two outside services: a public Ink RPC node for block data and Google Fonts for the lettering. Both can see your IP address, as any website can.

## Accessibility

- Controls are real buttons, links and a range input, so they work from the keyboard and show a visible focus ring.
- Icon buttons and chart bars have text labels for screen readers.
- The page respects the system setting for reduced motion.
- Zooming is not blocked.

The sculptures themselves are visual. Each one has its family, number and a short description as text next to it.

## Questions

**Is this an NFT collection?**
Not at the moment. The sculptures exist as code on the site and nothing has been put on the chain.

**What is $ONPULSE?**
A community token on Ink, launched on 28 December 2026. It gives no rights to the sculptures and no promise of profit, and you don't need it to use the site. Tokens like this can lose all of their value.

**Is the movement really tied to Ink?**
The ripples are. Each one is sized from the gas used in a real block, and every bar in the chart links to that block in the Ink explorer. The slow turning is there all the time.

**Does it show every block?**
No. Ink produces blocks faster than the page reads them, so it samples the latest one every few seconds.

**Will the same number always look the same?**
Its proportions will. The sculpture keeps turning, so the angle differs from one visit to the next.

**What happens if the Ink node is down?**
The block number disappears and the sculptures keep moving without new ripples. The page never fills the gap with made-up data.

**Do I need a wallet?**
No. The site has nothing to connect a wallet to.

**Is Onpulse run by Ink?**
No. It is an independent project that reads public data from the Ink network.

**Can I reuse the code or the images?**
No licence has been chosen yet, so all rights are reserved for now. Open an issue if you have something in mind.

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

**$ONPULSE is live on Ink.** This is the only contract address, and it is also published at [onpulse.ink](https://onpulse.ink). Any other token using our name isn't ours.

```
0x1067c532a28FB33E325007E98300c9Df4a4702d8
```

It launched on 28 December 2026 through [Hookit](https://www.hookit.fun/token/0x1067c532a28FB33E325007E98300c9Df4a4702d8). The wallet that launched it bought about 0.6% of the supply at launch. Each trade pays a fee of up to 2.5%, and part of that fee goes to us.

Onpulse is an independent project and is not affiliated with Ink.

## Contributing

Bug reports and ideas are welcome. [CONTRIBUTING.md](CONTRIBUTING.md) explains what to include.
