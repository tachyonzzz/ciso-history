# CISO logo: how to rebuild it in Illustrator

## Files
- `ciso-emblem.svg`: the round emblem, fully editable. Open it directly in Illustrator (File > Open).
- `ciso-lockup.svg`: the emblem with the "CISO" wordmark beside it, for headers and slides.
- `ciso-emblem-trace.png`: a 2400 px picture to place under your artboard and trace.

Each part of the SVG is its own named group, so it opens as separate pieces: outer-ring, ring-text, side-stars, inner-field, shield-quarters, the four icon-… groups, and shield-outline.

## To trace it yourself
1. New document, 400 × 400 px artboard.
2. File > Place `ciso-emblem-trace.png`, size it to 400 × 400, set its opacity to 40%, and lock that layer.
3. Make a new layer above it and build the shapes in this order (bottom to top):

| Part | How to draw it | Size and position (from the top-left corner) |
|---|---|---|
| Outer ring | Ellipse tool, navy fill | circle 392 px wide, centered at 200, 200 |
| Gold lines | Two circles, no fill, gold 2.5 pt stroke | 370 px and 280 px wide, centered |
| Ring text | Type on a Path tool on a circle about 320 px wide | Georgia Bold 18 pt, gold, letter spacing 1.5 |
| Side stars | Star tool, 5 points | 16 px wide, at x 30 and x 370, y 200 |
| Inner field | Ellipse, cream fill | 276 px wide, centered |
| Shield | Pen tool: flat-ish top, straight sides, curved point at the bottom | 180 px wide (x 110 to 290), 244 px tall (y 78 to 322) |
| Four quarters | Rectangles split at x 200 and y 196, then a clipping mask using the shield shape | blue / red top, brown / green bottom |
| Icons | Light bulb (circle + trapezoid + two rounded bars), plus sign, gear (Star tool with 16 points, then round it), wheel (circle + 8 spokes) | each about 50 px wide, centered in its quarter |
| Shield outline | Copy the shield shape, no fill, gold 4.5 pt stroke, plus a cross line at x 200 and y 196 | on top of everything |

## Colors
| Use | Hex |
|---|---|
| Navy ring | #1C2A44 |
| Gold lines and text | #B8913F |
| Cream field and icons | #F4EEE1 |
| Technology (blue) | #23446F |
| Healthcare (red) | #8F1D1D |
| Manufacturing (brown) | #7B4A1D |
| Transportation (green) | #2D5140 |

## Font
Ring text and wordmark use Georgia, which comes with Mac and Windows. Before you send the file to anyone, select the text and choose Type > Create Outlines so it looks the same on every computer.
