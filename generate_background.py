"""
generate_background.py
----------------------
Creates background.svg: a soft, scattered flower pattern for the website.

Uses only Python's standard library, so there is nothing to pip install.

Run it with:
    python generate_background.py          (Windows: py generate_background.py)

Change the SETTINGS below and run it again for a brand-new look.
Change SEED to get a different random arrangement with the same style.
"""

import math
import random

#  SETTINGS 
WIDTH, HEIGHT = 1920, 1080      # size of the artwork (it scales to fit any screen)
SEED = 7                        # arrangement
FLOWER_COUNT = 90               # number of flowers
LEAF_COUNT = 140                # number of leaves scattered between them
MIN_SIZE, MAX_SIZE = 28, 95     # flower radius range in pixels
BLUR_CHANCE = 0.25              # fraction of flowers that are blurred (gives depth)

# Background gradient (top -> bottom)
BG_TOP = "#fff1f5"
BG_BOTTOM = "#ffdbe8"

# Each palette is (petal colour, flower centre colour)
PALETTES = [
    ("#ff8fab", "#ffd166"),   # pink
    ("#ffb3c6", "#ffe066"),   # light pink
    ("#ffffff", "#ffc857"),   # white daisy
    ("#cdb4db", "#fff3b0"),   # lavender
    ("#ffc8a2", "#f4a261"),   # peach
    ("#f78fb3", "#fff200"),   # hot pink
    ("#bde0fe", "#ffe066"),   # baby blue
]

LEAF_COLORS = ["#a7c957", "#8fbc8f", "#b7d9a8", "#7fb069"]

OUTPUT = "background.svg"
# ======================================================================


def f(n):
    """Format a number compactly for SVG."""
    return f"{n:.1f}"


def leaf(cx, cy, size, angle, colour, opacity):
    return (
        f'<ellipse cx="0" cy="0" rx="{f(size * 0.32)}" ry="{f(size)}" '
        f'fill="{colour}" opacity="{opacity:.2f}" '
        f'transform="translate({f(cx)} {f(cy)}) rotate({f(angle)})"/>'
    )


def flower(cx, cy, radius, petal_colour, centre_colour, rotation, style, opacity, blurred):
    """
    Build one flower as an SVG group.
    style: 'round'  -> 5-7 plump petals
           'daisy'  -> 12-16 thin petals
           'tiny'   -> a small cluster of dots
    """
    parts = []

    if style == "tiny":
        for i in range(5):
            a = math.radians(i * 72)
            px, py = math.cos(a) * radius * 0.45, math.sin(a) * radius * 0.45
            parts.append(
                f'<circle cx="{f(px)}" cy="{f(py)}" r="{f(radius * 0.32)}" fill="{petal_colour}"/>'
            )
        parts.append(f'<circle cx="0" cy="0" r="{f(radius * 0.2)}" fill="{centre_colour}"/>')
    else:
        if style == "round":
            count = random.randint(5, 7)
            rx, ry, offset = radius * 0.32, radius * 0.52, radius * 0.5
        else:  # daisy
            count = random.randint(12, 16)
            rx, ry, offset = radius * 0.12, radius * 0.5, radius * 0.5
        for i in range(count):
            angle = i * 360 / count
            parts.append(
                f'<ellipse cx="0" cy="{f(-offset)}" rx="{f(rx)}" ry="{f(ry)}" '
                f'fill="{petal_colour}" transform="rotate({f(angle)})"/>'
            )
        parts.append(f'<circle cx="0" cy="0" r="{f(radius * 0.22)}" fill="{centre_colour}"/>')

    filt = ' filter="url(#soft)"' if blurred else ""
    return (
        f'<g transform="translate({f(cx)} {f(cy)}) rotate({f(rotation)})" '
        f'opacity="{opacity:.2f}"{filt}>' + "".join(parts) + "</g>"
    )


def build_svg():
    random.seed(SEED)
    out = []
    out.append(
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {WIDTH} {HEIGHT}" '
        f'preserveAspectRatio="xMidYMid slice">'
    )
    out.append(
        "<defs>"
        f'<linearGradient id="bg" x1="0" y1="0" x2="0" y2="1">'
        f'<stop offset="0" stop-color="{BG_TOP}"/><stop offset="1" stop-color="{BG_BOTTOM}"/>'
        "</linearGradient>"
        '<filter id="soft" x="-30%" y="-30%" width="160%" height="160%">'
        '<feGaussianBlur stdDeviation="3"/></filter>'
        '<radialGradient id="glow" cx="0.5" cy="0.5" r="0.6">'
        '<stop offset="0" stop-color="#ffffff" stop-opacity="0.55"/>'
        '<stop offset="1" stop-color="#ffffff" stop-opacity="0"/>'
        "</radialGradient>"
        "</defs>"
    )
    out.append(f'<rect width="{WIDTH}" height="{HEIGHT}" fill="url(#bg)"/>')

    # Leaves first (they sit behind the flowers)
    for _ in range(LEAF_COUNT):
        out.append(
            leaf(
                random.uniform(0, WIDTH),
                random.uniform(0, HEIGHT),
                random.uniform(14, 38),
                random.uniform(0, 360),
                random.choice(LEAF_COLORS),
                random.uniform(0.35, 0.7),
            )
        )

    # Flowers: draw big ones first so small ones end up on top
    sizes = sorted(random.uniform(MIN_SIZE, MAX_SIZE) for _ in range(FLOWER_COUNT))
    sizes.reverse()
    for r in sizes:
        petal, centre = random.choice(PALETTES)
        style = random.choices(["round", "daisy", "tiny"], weights=[5, 3, 2])[0]
        blurred = random.random() < BLUR_CHANCE and r > (MIN_SIZE + MAX_SIZE) / 2
        out.append(
            flower(
                random.uniform(0, WIDTH),
                random.uniform(0, HEIGHT),
                r,
                petal,
                centre,
                random.uniform(0, 360),
                style,
                random.uniform(0.55, 0.92),
                blurred,
            )
        )

    # Soft light in the middle so the text card stays readable
    out.append(f'<rect width="{WIDTH}" height="{HEIGHT}" fill="url(#glow)"/>')
    out.append("</svg>")
    return "\n".join(out)


if __name__ == "__main__":
    svg = build_svg()
    with open(OUTPUT, "w", encoding="utf-8") as fh:
        fh.write(svg)
    print(f"Saved {OUTPUT} ({len(svg) / 1024:.0f} KB). Open index.html to see it.")
