#!/usr/bin/env python3
"""Regenerate the outlined brand paths.

The logotype and the GT monogram are cut from Inter at wght 900 -- the same
family the storefront serves for Latin body text -- so the mark and the
wordmark share one set of letterforms. Inter ships its coverage as separate
subsets, and the lockup needs three of them at once: `latin` for the Latin
basics, `greek` for U+039B and U+039E, and `latin-ext` for U+20AE and U+20B9.

Outlines are normalised to a fixed ink height and rounded to whole units. At
200 units tall, the largest place the wordmark is drawn (110px) sees at most
0.275px of rounding error.

Requires: pip install fonttools brotli
Run from apps/storefront:  python3 scripts/build-brand-paths.py
"""
import io
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen
from fontTools.misc.transform import Transform

BASE = "node_modules/@fontsource-variable/inter/files/inter-%s-wght-normal.woff2"
SUBSETS = ["latin", "greek", "latin-ext"]

fonts = {}
for name in SUBSETS:
    font = instancer.instantiateVariableFont(
        TTFont(BASE % name), {"wght": 900}, inplace=True, updateFontNames=False
    )
    fonts[name] = (font.getGlyphSet(), font.getBestCmap(), font["head"].unitsPerEm)

UPM = fonts["latin"][2]


def subset_for(ch):
    for name in SUBSETS:
        if ord(ch) in fonts[name][1]:
            return name
    raise SystemExit("no shipped Inter subset covers %r (U+%04X)" % (ch, ord(ch)))


def render(text, track, target_h, box_w=None, box_h=None):
    """Outline `text` with the SVG y-flip, normalised to `target_h` units of ink."""

    def lay(scale, dx=0.0, dy=0.0):
        """Yield each glyph with the glyph set it came from and its placement."""
        x = 0.0
        for ch in text:
            glyphs, cmap, _ = fonts[subset_for(ch)]
            glyph = glyphs[cmap[ord(ch)]]
            yield glyph, glyphs, Transform(scale, 0, 0, -scale, x * scale + dx, dy)
            x += glyph.width + track * UPM

    # Measure in the same flipped space the glyphs are finally drawn in, so the
    # offsets below place real ink rather than nominal font metrics.
    probe = BoundsPen(fonts["latin"][0])
    for glyph, _glyphs, tf in lay(1.0):
        glyph.draw(TransformPen(probe, tf))
    bx0, by0, bx1, by1 = probe.bounds

    scale = float(target_h) / (by1 - by0)
    width = (bx1 - bx0) * scale
    dx = -bx0 * scale + ((box_w - width) / 2.0 if box_w is not None else 0.0)
    dy = -by0 * scale + ((box_h - target_h) / 2.0 if box_h is not None else 0.0)

    out = []
    for glyph, glyphs, tf in lay(scale, dx, dy):
        # The glyph set must be the one this glyph belongs to; composite glyphs
        # resolve their components through it.
        pen = SVGPathPen(glyphs, ntos=lambda v: "%d" % round(v))
        glyph.draw(TransformPen(pen, tf))
        if pen.getCommands().strip():
            out.append(pen.getCommands())
    return " ".join(out), round(width)


WORDMARK, WORDMARK_W = render("HΛW¥Λ • $₮O₹Ξ", -0.012, 200)
MONOGRAM, MONOGRAM_W = render("GT", -0.02, 38, box_w=120, box_h=120)

print("wordmark  %5d chars   viewBox 0 0 %d 200" % (len(WORDMARK), WORDMARK_W))
print("monogram  %5d chars   %d units wide inside the 120 box" % (len(MONOGRAM), MONOGRAM_W))
print()
print("WORDMARK_VIEWBOX = \"0 0 %d 200\"" % WORDMARK_W)
print()
print("Paste WORDMARK_PATH into src/components/common/brand-wordmark-path.ts")
print("and GT_PATH into src/components/common/brand-mark.tsx.")
io.open("/tmp/brand-wordmark.path", "w").write(WORDMARK)
io.open("/tmp/brand-monogram.path", "w").write(MONOGRAM)
print("\nfull paths written to /tmp/brand-wordmark.path and /tmp/brand-monogram.path")

# ---------------------------------------------------------------------------
# The social card. It is the same three drawings on the identity's navy field,
# so a shared link previews what the app icon shows.
#
# Rasterise and quantise (the quantiser is what keeps it under 10 KB):
#   rsvg-convert -w 1200 -h 630 /tmp/og-card.svg -o /tmp/og-raw.png
#   python3 -c "from PIL import Image; \
#     Image.open('/tmp/og-raw.png').convert('RGB') \
#          .quantize(colors=16, method=Image.MEDIANCUT, dither=Image.NONE) \
#          .save('/tmp/og-card.png', optimize=True)"
# then base64 the result into src/routes/og[.]png.ts.
# ---------------------------------------------------------------------------
BYLINE, BYLINE_W = render("₿¥ GΛRH¥ TΞCH", 0.06, 100)

OG_CARD = f'''<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
 <defs><linearGradient id="gold" x1="0" y1="0" x2="1" y2="1">
  <stop offset="0" stop-color="#FCD96F"/><stop offset=".5" stop-color="#E2A22D"/><stop offset="1" stop-color="#8A662B"/></linearGradient></defs>
 <rect width="1200" height="630" fill="#050B1A"/>
 <g transform="translate(510,92) scale(1.5)">
  <rect width="120" height="120" rx="26" fill="#00143D"/>
  <ellipse cx="60" cy="60" rx="50" ry="23" fill="none" stroke="url(#gold)" stroke-width="7" transform="rotate(-20 60 60)"/>
  <path d="{MONOGRAM}" fill="#FEFEFE"/></g>
 <svg x="190" y="326" width="820" height="93" viewBox="0 0 {WORDMARK_W} 200" fill="#FEFEFE"><path d="{WORDMARK}"/></svg>
 <rect x="430" y="458" width="340" height="3" fill="#E2A22D"/>
 <svg x="405" y="492" width="390" height="30" viewBox="0 0 {BYLINE_W} 100" fill="#E2A22D"><path d="{BYLINE}"/></svg>
</svg>'''

io.open("/tmp/og-card.svg", "w", encoding="utf-8").write(OG_CARD)
print("byline    %5d chars   viewBox 0 0 %d 100" % (len(BYLINE), BYLINE_W))
print("social card source written to /tmp/og-card.svg")
