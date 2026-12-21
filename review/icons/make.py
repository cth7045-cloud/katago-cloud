# 바둑 복기 사이트 아이콘 (2026-12-21): 나무 판에 선 4줄 + 가운데 두 점에 흑돌·백돌. python3 review/icons/make.py → 이 폴더에 PNG.
# 이름은 KataGo Cloud(icons/)와 같게 — 복사해 쓰는 분석 화면·style.css가 icons/icon-*.png를 그대로 읽는다.
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter

HERE = Path(__file__).parent
S = 1024


def draw(dark: bool, maskable: bool) -> Image.Image:
    img = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    wood = (205, 150, 70) if dark else (226, 181, 101)
    if maskable:
        d.rectangle([0, 0, S, S], fill=wood)
        inner = 0.62   # the safe zone of a maskable icon (80%), a little inside
    else:
        d.rounded_rectangle([0, 0, S - 1, S - 1], radius=int(S * 0.23), fill=wood)
        inner = 0.78
    c, half = S / 2, S * inner / 2
    line = (92, 62, 22, 255)
    w = max(6, int(S * 0.016))
    step = half * 0.56   # 4 x 4 lines; the stones sit on the two middle crossings, diagonally
    for k in (-1.5, -0.5, 0.5, 1.5):
        p = c + k * step
        d.line([(c - half, p), (c + half, p)], fill=line, width=w)
        d.line([(p, c - half), (p, c + half)], fill=line, width=w)
    r = step * 0.5
    shadow = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    sd = ImageDraw.Draw(shadow)
    for (x, y) in ((c - step / 2, c - step / 2), (c + step / 2, c + step / 2)):
        sd.ellipse([x - r + S * .01, y - r + S * .016, x + r + S * .01, y + r + S * .016], fill=(40, 24, 4, 110))
    img.alpha_composite(shadow.filter(ImageFilter.GaussianBlur(S * .012)))
    d = ImageDraw.Draw(img)
    bx, by = c - step / 2, c - step / 2
    d.ellipse([bx - r, by - r, bx + r, by + r], fill=(24, 26, 32))
    d.ellipse([bx - r * .55, by - r * .62, bx - r * .05, by - r * .2], fill=(70, 74, 86))   # a soft shine
    wx, wy = c + step / 2, c + step / 2
    d.ellipse([wx - r, wy - r, wx + r, wy + r], fill=(246, 246, 242), outline=(120, 110, 96), width=max(3, int(S * .006)))
    return img


for dark in (False, True):
    name = "dark" if dark else "light"
    big = draw(dark, False)
    for n in (32, 180, 192, 512):
        big.resize((n, n), Image.LANCZOS).save(HERE / f"icon-{name}-{n}.png", optimize=True)
    draw(dark, True).resize((512, 512), Image.LANCZOS).save(HERE / f"icon-{name}-512-maskable.png", optimize=True)
