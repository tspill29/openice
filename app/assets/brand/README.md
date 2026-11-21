# Brand art

The `.svg` files here are the master art. The `.png` files beside `app/assets/`
are generated from them by `npm run art` — never edit a PNG by hand, it will be
overwritten.

## The mark

The mark is the **Fjallout livestock brand**: "F Hanging J", the letter F with a
J hanging from its bar, traced from the Colorado Department of Agriculture brand
application sheet (`OneDrive\Fjallout\Filings\Brand-Choices-Ronald-Spiller.html`,
choice 1 — Trey's pick, 2026-10-16). Three open strokes, no fill, no dot:

```
stem  M-48 54 V-52 C-48 -78 -34 -90 -14 -90 C4 -90 14 -80 17 -64
bar   M-98 -19 H56
jay   M20 -19 V50 C20 78 2 90 -24 90 C-56 90 -80 72 -83 40
```

in a `-150 -140 300 280` box. The glyph sits at x −98…56, so `translate(21 0)`
puts its own centre on the origin. **Do not redraw these paths.** They are a
filed brand design; the shape is the thing being registered. Stroke weight is
ours to choose — the sheet uses 9, the art uses 18, because a branding iron is
thick and a thin monoline disappears at 40 px.

## The icon

Three things, in this order:

1. A night field — the ink gradient. Outdoor hockey happens after work, in the dark.
2. A red centre line running the full width, passing behind the ice.
3. A disc of ice with the brand burned into it.

The red is `palette.poor` from `app/src/theme`. In the app that colour means bad
ice; here it means the centre line, and nothing else — it is the one mark that
makes the icon read as hockey rather than as a ranch logo. Every other colour is
a palette token used as itself.

The icon is drawn square and opaque with no rounded corners: iOS applies its own
mask, and a pre-rounded icon gets a visible double corner.

## Rebuilding

```powershell
npm run art
```
