# How it works

## Reading the chain

The page calls `eth_getBlockByNumber` on a public Robinhood Chain RPC node and keeps three values from each block: its number, gas used and transaction count. If the first node fails, it tries a second one.

| Setting | Value |
|---|---|
| Time between requests | 4 seconds, after the previous one finishes |
| Request timeout | 8 seconds |
| Blocks kept for the chart | 24 |
| Paused when | the tab is hidden |

On the first successful read the page also requests 23 earlier blocks, 40 apart (about four seconds), so the chart has something to show straight away. If that request fails, the chart fills up as new blocks arrive.

Robinhood Chain produces blocks faster than the page reads them, so it samples the chain. It does not show every block.

## Turning gas into movement

`usual` is the running average of gas used. For each new block:

```
strength = clamp(0.3 × gas / usual, 0.08, 0.8)
usual    = 0.85 × usual + 0.15 × gas
```

A block with average gas gives a strength of 0.3. A block with twice the average gives 0.6. The strength then fades out over the next couple of seconds.

The shader uses that value to push the surface in and out with three crossed sine waves, which reads as a ripple passing through liquid. The colour and position of the sculpture don't depend on the chain.

If the node doesn't answer, the block number is hidden and the sculptures keep moving on their own. The page never invents block data.

## Drawing the sculpture

Each sculpture is a signed distance function: a formula that says how far any point in space is from the surface. For every pixel the shader steps along a ray by that distance until it reaches the surface, up to 110 steps.

Shapes are joined with a smooth minimum, which is what makes two drops stretch towards each other and merge like liquid.

Reflections come from a small set of soft lights defined in the shader. There are no image textures or 3D model files in the project.

## Moving between numbers

Scrolling changes a position from 1 to 480. The position follows the scroll through a critically damped spring, which catches up quickly without overshooting. At the edge of a family, the two shapes are blended for a short stretch so one melts into the next.

## The opening

A drop falls onto white, ink spreads from the point where it lands, and the drop opens into the first sculpture. It takes about 3.4 seconds. Any scroll, tap or key press speeds it up.

The sound is generated in the browser when the drop lands. Browsers can block sound until a visitor has interacted with the page, so the first visit is often silent.

## Keeping it smooth

The rendering resolution adapts to the device. When frames take longer than 26 ms for a while, the resolution drops by 18%. After a long run of fast frames, it goes up by 12%. There is a lower limit so the sculpture never turns to blur.
