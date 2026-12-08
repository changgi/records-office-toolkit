#!/usr/bin/env python3
"""공유 카드(og.png 1200×630)와 아이콘을 만든다.

화면과 같은 팔레트를 쓰고, 외부 이미지 없이 Pillow 로만 그린다.
실행: python3 scripts/make_og.py
"""
from __future__ import annotations

import pathlib

from PIL import Image, ImageDraw, ImageFont

ROOT = pathlib.Path(__file__).resolve().parents[1]
ASSETS = ROOT / "assets"
ASSETS.mkdir(exist_ok=True)

FONT_SANS = [
    "/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Regular.otf",
    "/usr/share/fonts/truetype/nanum/NanumGothic.ttf",
]
FONT_SANS_B = [
    "/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Bold.otf",
    "/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Regular.otf",
    "/usr/share/fonts/truetype/nanum/NanumGothicBold.ttf",
]
FONT_SERIF_B = [
    "/usr/share/fonts/pickle-hwp/NotoSerifCJKkr-Bold.otf",
    "/usr/share/fonts/pickle-hwp/NotoSerifCJKkr-Regular.otf",
    "/usr/share/fonts/truetype/nanum/NanumMyeongjoBold.ttf",
]
FONT_MONO = [
    "/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf",
    "/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf",
]

PAPER = (247, 246, 239)
CARD = (255, 254, 249)
INK = (20, 24, 15)
INK2 = (51, 56, 42)
MUT = (76, 81, 64)
FAINT = (106, 111, 92)
RULE = (213, 210, 191)
GREEN = (15, 107, 82)
GREEN_DEEP = (10, 74, 57)
RUST = (168, 70, 28)


def _font(paths, size):
    for p in paths:
        if pathlib.Path(p).exists():
            try:
                return ImageFont.truetype(p, size)
            except OSError:
                continue
    return ImageFont.load_default()


def sans(size): return _font(FONT_SANS, size)
def sans_b(size): return _font(FONT_SANS_B, size)
def serif_b(size): return _font(FONT_SERIF_B, size)
def mono(size): return _font(FONT_MONO, size)


def og_card() -> None:
    W, H = 1200, 630
    img = Image.new("RGB", (W, H), PAPER)
    d = ImageDraw.Draw(img)

    d.rectangle([0, 0, W, 10], fill=GREEN_DEEP)
    d.ellipse([-160, -220, 420, 260], fill=(233, 240, 231))

    # 브랜드
    d.rounded_rectangle([64, 54, 118, 108], radius=12, fill=GREEN_DEEP)
    d.text((76, 70), "RD", font=mono(26), fill=(242, 247, 241))
    d.text((132, 62), "Records Desk", font=sans_b(30), fill=INK)
    d.text((132, 96), "문서번호 추출 · 명단 대조", font=sans(20), fill=MUT)

    d.text((64, 158), "번호는 기계가 뽑고,", font=serif_b(58), fill=INK)
    d.text((64, 226), "확인은 사람이 합니다", font=serif_b(58), fill=GREEN_DEEP)
    d.line([64, 306, 210, 306], fill=RUST, width=5)
    d.text((64, 326), "기록물 목록의 문서번호 범위 펼치기 · 철관리번호 연결 · 명단 대조", font=sans(23), fill=INK2)
    d.text((64, 364), "표와 이름은 브라우저 안에서만 처리합니다 (전송 0)", font=sans(21), fill=MUT)

    # 견본 표
    x, y, w = 660, 150, 476
    d.rounded_rectangle([x, y, x + w, y + 340], radius=16, fill=CARD, outline=RULE, width=2)
    d.line([x, y + 58, x + w, y + 58], fill=RULE, width=1)
    d.text((x + 22, y + 18), "문서번호 추출", font=sans_b(21), fill=INK)
    d.text((x + w - 170, y + 22), "DA1367042", font=mono(17), fill=FAINT)
    d.text((x + 22, y + 78), "원문 표기", font=mono(15), fill=FAINT)
    d.text((x + 250, y + 78), "펼친 번호", font=mono(15), fill=FAINT)
    d.line([x + 16, y + 104, x + w - 16, y + 104], fill=RULE, width=1)
    rows = [
        ("기획행정담당관-351-92~94", ["…-351-92", "…-351-93", "…-351-94"]),
        ("운영지원과-77-08~10", ["…-77-08", "…-77-09", "…-77-10"]),
        ("조사1과-1005~1008", ["…-1005", "…-1006", "…-1007", "+1"]),
    ]
    yy = y + 122
    for raw, parts in rows:
        d.text((x + 22, yy), raw, font=mono(17), fill=GREEN_DEEP)
        for k, p in enumerate(parts):
            d.text((x + 250, yy + k * 24), p, font=mono(15), fill=INK2)
        yy += max(3, len(parts)) * 24 + 22
    d.line([x, y + 282, x + w, y + 282], fill=RULE, width=1)
    d.text((x + 22, y + 300), "7 펼친 번호   ·   0 경고", font=mono(17), fill=MUT)

    img.save(ROOT / "og.png", optimize=True)
    print("og.png", img.size)


def icons() -> None:
    svg_like = Image.new("RGB", (180, 180), GREEN_DEEP)
    d = ImageDraw.Draw(svg_like)
    d.rounded_rectangle([84, 40, 96, 140], radius=6, fill=(143, 211, 182))
    d.text((46, 52), "R", font=serif_b(92), fill=(242, 247, 241))
    svg_like.save(ASSETS / "apple-touch-icon.png", optimize=True)
    for size in (32, 192):
        im = svg_like.resize((size, size), Image.LANCZOS)
        name = "favicon-32.png" if size == 32 else "icon-192.png"
        im.save(ASSETS / name, optimize=True)
    print("icons ok")


if __name__ == "__main__":
    og_card()
    icons()
