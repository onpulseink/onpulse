# Development

## Setup

You need a browser and any static file server. With Python installed:

```sh
python -m http.server 4173
```

Open http://localhost:4173 and refresh after each change. Opening `index.html` straight from the disk mostly works, but a server is closer to the real site.

## Common changes

| To change | Edit |
|---|---|
| The Robinhood Chain nodes | `RPC` in `js/main.js` |
| Family names and descriptions | `KINDS` in `js/main.js` |
| Time between requests | The `setTimeout(pulse, 4000)` call in `pulse` |
| Ripple strength | `force` in `pulse` |
| Colours | The variables at the top of `css/style.css` |
| The shape of a family | Its function in `sculpture-shader`, inside `index.html` |

The number of families and the 80 numbers in each are used in several places, including the slider and the shader. Changing them takes more than one edit.

## Formatting

The code is formatted with [Prettier](https://prettier.io) using the settings in `.prettierrc`:

```sh
npx prettier --write index.html css/style.css js/main.js
```

Shader code is left as written.

## Before publishing

Check at 320, 375, 768, 1280 and 1920 px wide, and on a phone turned sideways:

- [ ] Nothing overlaps or runs off the side
- [ ] The opening plays once and the text appears after it
- [ ] Refreshing returns to the start
- [ ] Every menu item lands on its section
- [ ] The slider, family names and Random change the sculpture
- [ ] Save image and Copy link work
- [ ] Scrolling past the end returns to the start
- [ ] The block number updates
- [ ] The browser console shows no errors
- [ ] With reduced motion on, the page is still and readable

## Publishing

The site is static, so any host works. Onpulse uses Vercel with no build command and the repository root as the output folder. `.vercelignore` keeps the documentation out of the published site.

The share image is linked by its full address in the `og:image` tag. Change it if you publish somewhere else.
