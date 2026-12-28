# The sculptures

There are 480 numbers in six families of 80. Two values, `A` and `B`, come from the number and set the proportions within a family:

```
f = number - 1
A = 0.5 + 0.5 × sin(0.085 × f)
B = 0.5 + 0.5 × sin(0.057 × f + 1)
```

Both move smoothly between 0 and 1 at different speeds, so neighbours look related and numbers further apart look different. The same number always gives the same two values.

## Coil, 1 to 80

<img src="images/coil.jpg" width="320" alt="Coil 021">

Two tubes wound around the same ring.

- `A` sets the gap between the tubes
- `B` sets how thick they are

## Drift, 81 to 160

<img src="images/drift.jpg" width="320" alt="Drift 121">

Five drops that keep merging and pulling apart.

- `A` sets how far the drops travel
- `B` sets their size

## Reef, 161 to 240

<img src="images/reef.jpg" width="320" alt="Reef 201">

A thin sheet folded through a ball, with holes right through it. The surface is a gyroid.

- `A` sets how tightly it folds
- `B` sets the thickness of the sheet

## Halo, 241 to 320

<img src="images/halo.jpg" width="320" alt="Halo 281">

Three rings on separate axes around a small core.

- `A` sets the size of the core
- `B` sets the thickness of the rings

## Bloom, 321 to 400

<img src="images/bloom.jpg" width="320" alt="Bloom 361">

Six deep folds wrapped around a sphere.

- `A` sets how far the folds twist from top to bottom
- `B` sets their depth

## Prism, 401 to 480

<img src="images/prism.jpg" width="320" alt="Prism 441">

A twisted square column with ridged sides.

- `A` sets the amount of twist
- `B` sets the depth of the ridges

## Small drops

Four small drops orbit every sculpture and merge with it when they come close. They swell slightly during a ripple.

## Linking to a number

Add `?form=` and a number from 1 to 480:

```
https://onpulse.ink/?form=281
```

The proportions are fixed, but the sculpture is always turning, so two saved images of the same number can show different angles.
