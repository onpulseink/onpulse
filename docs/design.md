# Design

## Idea

The site should feel like looking into a tank of ink. Text and controls stay simple so the movement gets the attention.

## Colours

| Name | Value | Used for |
|---|---|---|
| Violet | `#9d6cff` | Logo |
| Light violet | `#ae86ff` | Buttons and selected items |
| Deep violet | `#6d3be0` | Fallback background |
| Ink | `#0f0e12` | Dark sections and the footer |
| Paper | `#f7f5fa` | Text on dark, and light sections |
| Mist | `#bdb2d6` | Secondary text on dark |

## Lettering

- **Unbounded** for headings, the name and family names. Its wide, rounded letters sit well next to liquid shapes.
- **Figtree** for everything else.

## Logo

<img src="../logo.svg" width="96" alt="Onpulse logo">

A single pulse line inside a circle. One rise and one fall, with round ends, drawn as a single stroke.

- On dark backgrounds: violet circle, white line.
- On violet backgrounds: white circle, violet line.
- Please don't stretch it, tilt it or change the colours.

The name is written **Onpulse**. The domain is `onpulse.ink` and the X account is `@Onpulseink`.

## Motion

- Nothing jumps. Position, rotation and size all pass through a spring or an easing curve.
- Neighbouring sculptures melt into each other, so the collection reads as one continuous body of ink.
- The drop in the opening becomes the first sculpture, so the opening is part of the page and not a loading screen.
- When the system asks for reduced motion, the page stays still.

## Layout

| Screen | What changes |
|---|---|
| Above 1020 px | Section links in the header |
| 1020 px and below | Section links move into the menu |
| 560 px and below | GitHub and X move into the menu |
| 760 px and below, upright | Text sits under the sculpture and families become a grid |
| Phone on its side | Smaller type, with families in two columns |

The layout is checked from 320 px to 1920 px wide.
