"""easyLyf app icon: purple rounded square + white lightning bolt."""

from PIL import Image, ImageDraw

SS = 4  # supersample factor
SIZE = 1024
S = SIZE * SS

# easyLyf palette (globals.css --accent-purple #8b5cf6)
TOP = (167, 121, 250)      # lighter purple
BOTTOM = (109, 40, 217)    # deep purple (#6d28d9)
BOLT = (255, 255, 255)

# ── vertical gradient ───────────────────────────────────────────
grad = Image.new("RGB", (1, S))
for y in range(S):
    t = y / (S - 1)
    grad.putpixel(
        (0, y),
        (
            round(TOP[0] + (BOTTOM[0] - TOP[0]) * t),
            round(TOP[1] + (BOTTOM[1] - TOP[1]) * t),
            round(TOP[2] + (BOTTOM[2] - TOP[2]) * t),
        ),
    )
bg = grad.resize((S, S), Image.NEAREST).convert("RGBA")

# ── rounded-square mask ─────────────────────────────────────────
mask = Image.new("L", (S, S), 0)
ImageDraw.Draw(mask).rounded_rectangle([0, 0, S - 1, S - 1], radius=int(S * 0.225), fill=255)

icon = Image.new("RGBA", (S, S), (0, 0, 0, 0))
icon.paste(bg, (0, 0), mask)

# ── lightning bolt (normalized 0..100 box) ──────────────────────
BOLT_PTS = [
    (61.5, 4.0),
    (23.0, 57.5),
    (45.0, 57.5),
    (38.5, 96.0),
    (77.0, 42.5),
    (55.0, 42.5),
]

BOX = S * 0.60                      # bolt height relative to canvas
OX = (S - BOX * 0.54) / 2           # bolt is ~54 units wide of the 100 box
OY = (S - BOX) / 2
pts = [(OX + x / 100 * BOX - BOX * 0.23, OY + y / 100 * BOX) for x, y in BOLT_PTS]

# soft drop shadow so the bolt reads on the lighter top of the gradient
shadow = Image.new("RGBA", (S, S), (0, 0, 0, 0))
ImageDraw.Draw(shadow).polygon([(x, y + S * 0.012) for x, y in pts], fill=(70, 20, 140, 90))
icon = Image.alpha_composite(icon, shadow)

layer = Image.new("RGBA", (S, S), (0, 0, 0, 0))
ImageDraw.Draw(layer).polygon(pts, fill=BOLT + (255,))
icon = Image.alpha_composite(icon, layer)

icon = icon.resize((SIZE, SIZE), Image.LANCZOS)

OUT_PNG = r"d:\vraj\projects\current project\easyLyf\version_25\desktop\build\icon.png"
OUT_ICO = r"d:\vraj\projects\current project\easyLyf\version_25\desktop\build\icon.ico"
FAVICON = r"d:\vraj\projects\current project\easyLyf\version_25\frontend\src\app\favicon.ico"

icon.save(OUT_PNG)
sizes = [(16, 16), (24, 24), (32, 32), (48, 48), (64, 64), (128, 128), (256, 256)]
icon.save(OUT_ICO, format="ICO", sizes=sizes)
icon.save(FAVICON, format="ICO", sizes=sizes)

print("written:", OUT_PNG)
print("written:", OUT_ICO)
print("written:", FAVICON)
