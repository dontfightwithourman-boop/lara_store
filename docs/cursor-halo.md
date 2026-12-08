# Precision RGB Halo

The pointer effect is one component (`components/cursor-halo.tsx`) plus one CSS
block in `app/globals.css` under `/* precision halo */`. It adds a 5px cyan core
at the exact pointer position and a 28px ring that eases in behind it. The native
cursor is never hidden.

## Opting an element in

Add `data-cursor` (and optionally `data-cursor-label`) to any element. The
nearest ancestor wins, so a button inside a card overrides the card.

| Attribute                             | Halo     | What it says                                   |
| ------------------------------------- | -------- | ---------------------------------------------- |
| `data-cursor="product"`               | 36px     | Product surface; fill drops so the photo reads |
| `data-cursor="cta"`                   | 22px     | Primary action; tighter and a brighter ring    |
| `data-cursor="link"`                  | 18px     | Text link, with up to 3px magnetic pull        |
| `data-cursor="drag"`                  | 28px     | Draggable / pannable surface                   |
| `data-cursor="disabled"`              | 28px     | Unavailable, muted neutral grey (never red)    |
| `data-cursor-label="مشاهده محصول"`    | —        | Dark RTL capsule 14px from the ring            |

Elements with no attribute still get the `link` state when they are a link,
button, `[role="button"]` or `summary`. Disabled buttons, `[aria-disabled="true"]`
and sold-out products always resolve to `disabled`. Labels are suppressed inside
`<form>`, so checkout fields keep a clean caret.

Example:

```tsx
<article data-cursor="product">
  <Link href={...} data-cursor="product" data-cursor-label="مشاهده محصول">…</Link>
  <button data-cursor="cta">افزودن به سبد</button>
</article>
```

## Route policy

`data-cursor-mode` is set on `<html>` from the pathname:

- `full` — home, `/collections/*`, `/product/*`
- `quiet` — everything else, including `/cart` (glow × 0.6, i.e. 40% lower)
- `off` — `/checkout`, `/payment`, `/login`, `/register`, `/admin*`

Opening the cart drawer also sets `data-cart-open`, which applies the same 40%
reduction without changing the route.

## Tuning

All visual values are CSS custom properties on `:root`; the component only reads
`--chx/--chy` (halo) and `--ccx/--ccy` (core) which it writes itself.

| Variable                  | Default | Meaning                                  |
| ------------------------- | ------- | ---------------------------------------- |
| `--cursor-cyan`           | `#22d3ee` | Core and inner glow                    |
| `--cursor-violet`         | `#8b5cf6` | Outer gradient                         |
| `--cursor-blue`           | `#3b82f6` | Ring tint                              |
| `--cursor-halo-size`      | `28px`    | Ring diameter (per-state overrides)    |
| `--cursor-core-size`      | `5px`     | Core diameter                          |
| `--cursor-halo-opacity`   | `0.18`    | Glow opacity, keep within 0.12–0.20    |
| `--cursor-core-opacity`   | `0.7`     | Core opacity                           |
| `--cursor-ring-opacity`   | `0.5`     | 1px ring opacity                       |
| `--cursor-blur`           | `12px`    | Glow blur (10–16px)                    |
| `--cursor-intensity`      | `1`       | Global multiplier (quiet/cart = 0.6)   |

## Behaviour guarantees

- One `requestAnimationFrame` loop; the ring interpolates at 0.18, the core is
  written straight from the event.
- Only `transform: translate3d()` and custom properties change per frame; no
  layout reads in the loop (element rects are cached for 300ms).
- React state is never touched by pointer events.
- The loop pauses on `visibilitychange` and stops when the ring settles.
- Listeners and frames are removed on unmount and when the pointer becomes
  coarse or reduced motion is turned on.
- Disabled entirely below 1024px, on coarse pointers, and with
  `prefers-reduced-motion: reduce` (CSS `display: none` plus no listeners).
