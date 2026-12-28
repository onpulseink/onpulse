# Rendering

Everything on screen that looks like ink is calculated for each pixel in a fragment shader. There are no 3D models and no image textures.

## Distance functions

A signed distance function takes a point in space and returns how far it is from a surface: positive outside, negative inside. A sphere is the simplest example:

```glsl
float sphere(vec3 p, float radius) {
  return length(p) - radius;
}
```

Each family has its own function: `coil`, `drift`, `reef`, `halo`, `bloom` and `prism`. `map` combines them.

## Merging like liquid

Taking the smaller of two distances places two shapes side by side with a hard seam. A smooth minimum rounds the seam off, so the shapes pull towards each other as they get close:

```glsl
float sm(float a, float b, float k) {
  float h = max(k - abs(a - b), 0.) / k;
  return min(a, b) - h * h * k * .25;
}
```

`k` controls how far the pull reaches. The five Drift drops use 0.5, and the small drops around every sculpture use 0.24.

## Ray marching

For each pixel, the shader sends a ray from the camera and moves along it by the distance `map` returns. That distance is always safe to travel, because nothing is closer. The loop stops when it is almost touching the surface, when it leaves the sphere that contains the sculpture, or after 110 steps.

Rays that miss that sphere are thrown away before the loop starts, which saves most of the work around the edges.

## Edges

WebGL's own smoothing doesn't help with shapes drawn this way. The shader remembers the closest each ray came to the surface and uses it to fade the outline over about a pixel.

## Light

The surface normal comes from four extra samples of the distance function. Reflections are looked up in `env`, a small invented room: a dark violet floor, one large soft light above, two narrow lights at the sides and a glow from below. A sharper reflection near the outline gives the wet look.

Dark violet is used on the opening screen and pale violet inside the collection. The change follows the scroll.

## The ripple

```glsl
d -= F * .05 * sin(p.x * 7. + T * 5.) * sin(p.y * 7. - T * 4.) * sin(p.z * 7.);
```

`F` is the ripple strength from the latest block and `T` is time. Three crossed waves push the surface in and out by a small amount. Scrolling quickly and tapping the sculpture add to the same value.

## The ink background

The background uses layered noise, with each layer bending the coordinates of the next. That bending is what turns soft clouds into the thin curling edges ink makes in water.

The opening uses the same field. A front spreads from the point where the drop lands, and the noise breaks up its edge.

## Quality

The sculpture and the background are drawn at a reduced resolution and scaled up. The factor starts at 0.8 and moves with the measured frame time. Lowering it has a large effect, because the cost depends directly on the number of pixels.

Save image ignores this setting and draws the current sculpture again at 1400 × 1400.
