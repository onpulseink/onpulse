# Architecture

The site is three files: markup in `index.html`, styles in `css/style.css` and one script, `js/main.js`. There is no framework, bundler or package manifest.

## Layers on the page

| Layer | Element | Role |
|---|---|---|
| Back | `#bg` canvas | Ink background, floods and the opening |
| Middle | `#art` canvas | The sculpture, on a transparent background |
| Front | HTML | Text, buttons, chart and family gallery |

Both canvases are fixed to the screen. The page scrolls over them, and the script reads the scroll position to decide what they show.

## Sections of the page

| Id | What it holds |
|---|---|
| `top` | Opening screen |
| `tour` | The collection. It is very tall, and `room` stays pinned inside it |
| `why` | How Onpulse works |
| `blocks` | Chart of recent blocks and four figures |
| `six` | One picture per family |
| `status` | What works and what is undecided |
| `safe` | Token contract address and what the page never asks for |
| `faq` | Questions |

## Main functions

| Function | What it does |
|---|---|
| `make` | Compiles a shader and looks up its uniforms |
| `fit` | Sizes both canvases for the screen and the current quality |
| `onScroll` | Turns the scroll position into a place in the opening or the collection |
| `spring` | Critically damped smoothing |
| `draw` | One frame: timing, motion, background, sculpture |
| `introStep` | Runs the opening |
| `splash` | Builds the sound of the drop |
| `again`, `turnStep` | The return to the start after the last section |
| `rpc`, `pulse` | Request the latest block and set the ripple |
| `chart` | Draws the bars and the figures |
| `stills` | Draws one picture per family with the same shader |
| `go`, `show`, `travel` | Jump to a number, update its label, scroll to a section |

## What happens in a frame

1. Measure the time since the last frame, capped so a pause doesn't cause a jump.
2. Adjust the rendering quality if frames have been slow or fast for a while.
3. Move the springs towards the current scroll position.
4. Work out the weight of each family. Usually one family has all of it. Near a boundary, two share it.
5. Update rotation, size and position.
6. Draw the ink background.
7. Draw the sculpture, unless it has scrolled out of view.

## Addresses

The only thing read from the address is `form`, a number from 1 to 480. Moving through the page doesn't change the address, and refreshing returns to the start.

## When something fails

| Problem | What the page does |
|---|---|
| No WebGL | Shows a plain gradient and hides Save image |
| Graphics context lost | Reloads when the browser restores it |
| Ink node doesn't answer | Hides the block number and tries again |
| Clipboard blocked | Shows the link in a prompt to copy by hand |
| Sound blocked | Plays the opening silently |
