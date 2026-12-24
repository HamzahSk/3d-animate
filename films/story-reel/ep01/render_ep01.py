#!/usr/bin/env python3
"""Render episode test "Kentongan Biru" (story-reel ep01).

Animasi 2.5D vertikal 720x1280 24fps digambar dengan Pillow, VO Bahasa
Indonesia via edge-tts, dirakit + dinormalisasi -16 LUFS (ebur128) dengan
ffmpeg. Jalan di lokal maupun Google Colab; dependensi di-install oleh
notebook/pemanggil, bukan script ini.

Pakai: python3 render_ep01.py --out /tmp/ep01.mp4 [--frames-dir DIR]
"""
import argparse
import asyncio
import math
import os
import re
import subprocess
import sys
import tempfile
import wave
from array import array
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter, ImageFont

W, H, FPS = 720, 1280, 24
VOICE = "id-ID-ArdiNeural"
PAD = 0.30  # jeda antar-segmen (detik)

# ---------------------------------------------------------------- naskah
# (teks VO, latar, [(karakter, x, tinggi, ekspresi, pose)], prop, judul?)
SCENES = [
    ("Gue lagi ngecat pos ronda buat lomba kebersihan besok, pas kentongannya bunyi sendiri. Padahal nggak ada orang.",
     "pos", [("rian", 300, 560, "kaget", "cat")], {"kentongan": True, "ember": True}, True),
    ("Masalahnya, kentongan itu pusaka Mbah Wiryo, dan gue yang ditunjuk jaga pos. Hilang satu, gue yang kena.",
     "pos", [("rian", 235, 600, "mikir", "santai"), ("mbah", 500, 560, "senyum", "tongkat")],
     {"kentongan": True}, False),
    ("Adik gue, Nadia, malah santai jualan stiker tim bersih. Lima ribu, katanya. Kucingnya gratis.",
     "pos", [("nadia", 232, 500, "senyum", "payung"), ("rian", 528, 580, "mikir", "santai")],
     {"stiker": True}, False),
    ("Pas gue balik bawa cat, kentongannya hilang. Cuma ada jejak kaki kecil, warnanya biru. Biru kayak cat gue.",
     "pos", [("rian", 360, 620, "kaget", "cat")], {"jejak": True, "ember": True}, False),
    ("Tersangka pertama: Bimo, dari gang sebelah. Saingan lomba. Motifnya jelas, mukanya mencurigakan.",
     "gang", [("rian", 225, 590, "mikir", "tunjuk"), ("bimo", 505, 600, "normal", "santai")], {}, False),
    ("Ternyata Bimo dari tadi benerin lampu gang kami. Dia malah bantu nyari. Tersangka gue resmi jadi saksi.",
     "gang", [("bimo", 270, 600, "senyum", "tunjuk_atas"), ("rian", 500, 590, "kaget", "santai")],
     {"lampu": True}, False),
    ("Terus dari gudang pos, kentongannya bunyi lagi. Pelan. Kayak ada yang napas di dalamnya.",
     "gudang", [("rian", 250, 640, "kaget", "santai")], {"kentongan_gudang": True}, False),
    ("Nadia ngaku. Dia pinjam buat drama sekolah, terus nemu anak kucing kehujanan. Disembunyiin di kentongan. Yang bunyi, kucingnya.",
     "gudang", [("nadia", 222, 520, "senyum", "payung"), ("rian", 448, 600, "kaget", "santai")],
     {"kentongan_gudang": True, "kucing": True}, False),
    ("Malamnya Mbah Wiryo datang. Gue siap dimarahi. Mbah cuma bilang, kentongan itu dulu juga pernah Mbah pinjam buat bangunin sahur satu kampung.",
     "interior", [("mbah", 265, 600, "senyum", "tongkat"), ("rian", 505, 610, "senyum", "santai")],
     {"kucing": True}, False),
    ("Besoknya kami menang lomba. Kucingnya jadi maskot pos, kentongannya tetap biru. Nadia nagih stiker terakhir. Tim bersih, kucingnya gratis.",
     "pos_pagi", [("bimo", 128, 500, "senyum", "santai"), ("rian", 302, 540, "senyum", "cat"),
                  ("nadia", 472, 470, "senyum", "santai"), ("mbah", 622, 490, "senyum", "tongkat")],
     {"kentongan": True, "kucing": True}, False),
]

CHAR = {
    "rian":  dict(skin=(232, 158, 102), hair=(28, 24, 22), top=(245, 183, 49),
                  bottom=(110, 76, 52), shoes=(245, 242, 235), style="slab"),
    "nadia": dict(skin=(238, 172, 118), hair=(35, 26, 22), top=(38, 150, 145),
                  bottom=(52, 58, 92), shoes=(220, 60, 60), style="topi"),
    "mbah":  dict(skin=(214, 140, 92), hair=(90, 86, 84), top=(122, 78, 46),
                  bottom=(64, 96, 66), shoes=(70, 52, 40), style="peci"),
    "bimo":  dict(skin=(226, 150, 98), hair=(24, 22, 24), top=(96, 118, 150),
                  bottom=(44, 46, 56), shoes=(240, 240, 240), style="cepak"),
}

# ---------------------------------------------------------------- font
def load_font(size, bold=True):
    names = ["DejaVuSans-Bold.ttf" if bold else "DejaVuSans.ttf"]
    roots = ["/usr/share/fonts/truetype/dejavu/", "/usr/share/fonts/",
             "/usr/local/lib/python3.10/dist-packages/matplotlib/mpl-data/fonts/ttf/"]
    for root in roots:
        for name in names:
            p = Path(root) / name
            if p.exists():
                return ImageFont.truetype(str(p), size)
    try:
        return ImageFont.load_default(size=size)
    except TypeError:
        return ImageFont.load_default()

# ---------------------------------------------------------------- gambar dasar
def vgrad(w, h, top, bottom):
    img = Image.new("RGB", (w, h))
    d = ImageDraw.Draw(img)
    for y in range(h):
        f = y / max(h - 1, 1)
        d.line([(0, y), (w, y)], fill=tuple(int(top[i] + (bottom[i] - top[i]) * f) for i in range(3)))
    return img

def shade(color, f):
    return tuple(max(0, min(255, int(c * f))) for c in color)

def soft_shadow(img, cx, cy, rw, rh, alpha=90):
    sh = Image.new("RGBA", (rw * 2, rh * 2), (0, 0, 0, 0))
    ImageDraw.Draw(sh).ellipse([0, 0, rw * 2, rh * 2], fill=(40, 20, 10, alpha))
    img.paste(Image.alpha_composite(img.crop((cx - rw, cy - rh, cx + rw, cy + rh)).convert("RGBA"),
                                    sh.filter(ImageFilter.GaussianBlur(10))).convert("RGB"),
              (cx - rw, cy - rh))

def text_center(d, cx, cy, s, font, fill, stroke=0, stroke_fill=(30, 20, 14)):
    d.text((cx, cy), s, font=font, fill=fill, anchor="mm",
           stroke_width=stroke, stroke_fill=stroke_fill)

# ---------------------------------------------------------------- latar
def draw_pos(pagi=False):
    sky = vgrad(W, H, (120, 190, 235) if pagi else (250, 176, 96),
                (235, 245, 250) if pagi else (252, 214, 150))
    d = ImageDraw.Draw(sky, "RGBA")
    # matahari + glow
    sx, sy = (600, 170) if pagi else (585, 300)
    for r, a in [(150, 40), (105, 60), (68, 90)]:
        d.ellipse([sx - r, sy - r, sx + r, sy + r], fill=(255, 226, 150, a))
    d.ellipse([sx - 44, sy - 44, sx + 44, sy + 44], fill=(255, 240, 190))
    # rumah jauh
    for x, w, hgt, c in [(0, 190, 250, (196, 140, 105)), (520, 210, 290, (178, 128, 100)),
                         (150, 150, 190, (210, 158, 118))]:
        d.rectangle([x, 760 - hgt, x + w, 760], fill=c)
        d.polygon([(x - 12, 760 - hgt), (x + w // 2, 700 - hgt), (x + w + 12, 760 - hgt)],
                  fill=(120, 70, 52))
    # tanah
    d.rectangle([0, 760, W, H], fill=(196, 158, 112) if not pagi else (206, 172, 124))
    d.rectangle([0, 760, W, 800], fill=(150, 168, 96))
    for x in range(0, W, 90):
        d.line([(x, 1080), (x + 60, 1080)], fill=(176, 140, 100), width=5)
    # bangunan pos ronda
    d.rectangle([90, 470, 630, 790], fill=(246, 232, 205))
    d.rectangle([90, 470, 630, 790], outline=(96, 64, 42), width=6)
    d.polygon([(55, 480), (360, 330), (665, 480)], fill=(150, 74, 52))
    d.polygon([(55, 480), (360, 330), (665, 480)], outline=(96, 48, 36))
    for x in (120, 575):
        d.rectangle([x, 470, x + 26, 790], fill=(122, 84, 56))
    d.rectangle([110, 700, 610, 735], fill=(140, 98, 64))          # bangku panjang
    d.rectangle([130, 735, 160, 790], fill=(110, 76, 50))
    d.rectangle([560, 735, 590, 790], fill=(110, 76, 50))
    # papan nama + spanduk
    d.rounded_rectangle([255, 492, 465, 548], 10, fill=(38, 92, 74), outline=(240, 235, 210), width=4)
    text_center(d, 360, 521, "POS RONDA", load_font(38), (250, 246, 225))
    banner = "JUARA 1 KEBERSIHAN" if pagi else "LOMBA KEBERSIHAN"
    d.rounded_rectangle([110, 288, 610, 350], 8, fill=(252, 248, 235), outline=(190, 60, 50), width=5)
    text_center(d, 360, 320, banner, load_font(40), (190, 55, 45))
    if pagi:  # bendera kecil
        for i, x in enumerate(range(110, 640, 66)):
            c = [(220, 70, 60), (250, 200, 70), (60, 160, 140), (90, 130, 220)][i % 4]
            d.polygon([(x, 470), (x + 34, 470), (x + 17, 512)], fill=c)
    # grade hangat + vignette
    warm = Image.new("RGBA", (W, H), (255, 170, 80, 26 if not pagi else 10))
    sky = Image.alpha_composite(sky.convert("RGBA"), warm).convert("RGB")
    return sky

def draw_gang(lampu=False):
    img = vgrad(W, H, (248, 170, 96), (250, 212, 152))
    d = ImageDraw.Draw(img, "RGBA")
    for x, w, hgt, c in [(-30, 250, 420, (205, 150, 110)), (500, 260, 460, (190, 138, 102))]:
        d.rectangle([x, 780 - hgt, x + w, 780], fill=c)
        d.polygon([(x - 14, 780 - hgt), (x + w // 2, 712 - hgt), (x + w + 14, 780 - hgt)],
                  fill=(124, 72, 52))
        for wy in range(780 - hgt + 60, 720, 110):
            d.rectangle([x + 42, wy, x + 112, wy + 72], fill=(250, 230, 180), outline=(110, 76, 52), width=4)
    d.rectangle([0, 780, W, H], fill=(190, 152, 108))
    d.polygon([(250, 780), (470, 780), (620, H), (100, H)], fill=(168, 132, 96))
    # tiang lampu gang
    d.line([(360, 300), (360, 790)], fill=(70, 64, 60), width=12)
    d.line([(360, 300), (445, 330)], fill=(70, 64, 60), width=10)
    if lampu:
        for r, a in [(120, 46), (80, 66)]:
            d.ellipse([445 - r, 368 - r, 445 + r, 368 + r], fill=(255, 224, 140, a))
    d.ellipse([418, 338, 472, 392], fill=(255, 236, 170) if lampu else (215, 210, 195),
              outline=(70, 64, 60), width=5)
    d.rounded_rectangle([468, 452, 668, 508], 8, fill=(252, 248, 235), outline=(38, 92, 74), width=4)
    text_center(d, 568, 481, "GANG MELATI", load_font(28), (38, 92, 74))
    return img

def draw_gudang():
    img = vgrad(W, H, (70, 84, 104), (44, 52, 70))
    d = ImageDraw.Draw(img, "RGBA")
    d.rectangle([0, 820, W, H], fill=(58, 52, 48))
    d.rectangle([330, 240, 700, 860], fill=(30, 34, 44), outline=(120, 96, 70), width=8)  # pintu gudang
    for x in range(370, 700, 66):
        d.line([(x, 240), (x, 860)], fill=(44, 50, 64), width=6)
    d.rounded_rectangle([400, 268, 630, 322], 8, fill=(90, 70, 50))
    text_center(d, 515, 296, "GUDANG POS", load_font(34), (246, 232, 205))
    d.rectangle([60, 640, 250, 820], fill=(122, 90, 60), outline=(84, 62, 42), width=5)  # peti
    d.line([(60, 640), (250, 820)], fill=(84, 62, 42), width=5)
    d.line([(250, 640), (60, 820)], fill=(84, 62, 42), width=5)
    # cahaya senja dari kiri
    glow = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    gd = ImageDraw.Draw(glow)
    gd.polygon([(0, 200), (330, 420), (330, 860), (0, 980)], fill=(255, 180, 100, 52))
    return Image.alpha_composite(img.convert("RGBA"), glow.filter(ImageFilter.GaussianBlur(30))).convert("RGB")

def draw_interior():
    img = vgrad(W, H, (52, 66, 88), (34, 44, 62))
    d = ImageDraw.Draw(img, "RGBA")
    d.rectangle([0, 860, W, H], fill=(66, 52, 44))
    d.rectangle([70, 200, 300, 470], fill=(38, 52, 74), outline=(150, 120, 88), width=7)  # jendela
    d.line([(185, 200), (185, 470)], fill=(150, 120, 88), width=6)
    d.ellipse([225, 238, 272, 285], fill=(240, 238, 220))  # bulan
    d.rounded_rectangle([470, 210, 650, 330], 8, fill=(246, 238, 218))  # kalender
    text_center(d, 560, 252, "JADWAL RONDA", load_font(21), (160, 60, 50))
    for i in range(3):
        d.line([(495, 292 + i * 16), (625, 292 + i * 16)], fill=(150, 140, 125), width=4)
    # meja + lampu hangat
    d.rectangle([240, 800, 560, 836], fill=(110, 76, 50))
    d.rectangle([262, 836, 292, 960], fill=(88, 60, 40))
    d.rectangle([508, 836, 538, 960], fill=(88, 60, 40))
    glow = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    gd = ImageDraw.Draw(glow)
    for r, a in [(330, 60), (230, 80), (140, 100)]:
        gd.ellipse([400 - r, 700 - r, 400 + r, 700 + r], fill=(255, 196, 110, a))
    img = Image.alpha_composite(img.convert("RGBA"), glow.filter(ImageFilter.GaussianBlur(40))).convert("RGB")
    d = ImageDraw.Draw(img, "RGBA")
    d.line([(400, 800), (400, 716)], fill=(60, 50, 44), width=10)
    d.polygon([(352, 716), (448, 716), (424, 648), (376, 648)], fill=(252, 206, 120),
              outline=(160, 110, 60))
    d.ellipse([382, 690, 418, 726], fill=(255, 240, 190))
    return img

BG = {"pos": lambda: draw_pos(False), "pos_pagi": lambda: draw_pos(True),
      "gang": lambda: draw_gang(False), "gudang": draw_gudang, "interior": draw_interior}
GROUND = {"pos": 1035, "pos_pagi": 1035, "gang": 1045, "gudang": 1055, "interior": 1065}

# ---------------------------------------------------------------- prop
def draw_kentongan(d, cx, cy, s=1.0, biru=True, goyang=0.0):
    w, h = int(92 * s), int(250 * s)
    x0, y0 = cx - w // 2 + int(goyang), cy - h // 2
    body = (58, 120, 205) if biru else (150, 104, 62)
    d.line([(cx, y0 - int(70 * s)), (cx + int(goyang), y0 + 6)], fill=(80, 60, 44), width=max(3, int(6 * s)))
    d.rounded_rectangle([x0, y0, x0 + w, y0 + h], int(40 * s), fill=body, outline=shade(body, 0.62),
                        width=max(3, int(5 * s)))
    d.rounded_rectangle([x0 + int(10 * s), y0 + int(12 * s), x0 + int(30 * s), y0 + h - int(20 * s)],
                        int(10 * s), fill=shade(body, 1.35))  # rim/highlight
    d.rounded_rectangle([cx - int(9 * s) + int(goyang), y0 + int(52 * s),
                         cx + int(9 * s) + int(goyang), y0 + h - int(52 * s)],
                        int(9 * s), fill=shade(body, 0.45))  # celah bunyi

def draw_cat(d, cx, cy, s=1.0, t=0.0):
    bob = math.sin(t * 2.2) * 3 * s
    cy += int(bob)
    d.ellipse([cx - 52 * s, cy - 26 * s, cx + 52 * s, cy + 30 * s], fill=(240, 150, 64),
              outline=(170, 100, 44), width=max(2, int(4 * s)))
    d.ellipse([cx - 40 * s, cy - 66 * s, cx + 40 * s, cy + 8 * s], fill=(246, 164, 78),
              outline=(170, 100, 44), width=max(2, int(4 * s)))
    for dx in (-30, 30):
        d.polygon([(cx + (dx - 16) * s, cy - 52 * s), (cx + dx * s, cy - 92 * s),
                   (cx + (dx + 16) * s, cy - 52 * s)], fill=(246, 164, 78), outline=(170, 100, 44))
    for dx in (-16, 16):  # mata merem senang
        d.arc([cx + (dx - 11) * s, cy - 44 * s, cx + (dx + 11) * s, cy - 26 * s], 15, 165,
              fill=(70, 44, 30), width=max(2, int(4 * s)))
    d.polygon([(cx - 6 * s, cy - 26 * s), (cx + 6 * s, cy - 26 * s), (cx, cy - 18 * s)],
              fill=(220, 110, 110))
    tail = math.sin(t * 3.0) * 14 * s
    d.line([(cx + 48 * s, cy + 16 * s), (cx + 84 * s, cy - 6 * s + tail)], fill=(240, 150, 64),
           width=max(4, int(13 * s)))

# ---------------------------------------------------------------- karakter
def draw_character(img, name, cx, ground, hgt, t, speaking, expr, pose):
    c = CHAR[name]
    d = ImageDraw.Draw(img, "RGBA")
    bob = math.sin(t * 3.2 + cx) * hgt * 0.006
    top = ground - hgt + bob
    head_h, head_w = hgt * 0.37, hgt * 0.34
    hx0, hy0 = cx - head_w / 2, top
    hx1, hy1 = cx + head_w / 2, top + head_h
    torso_y0, torso_y1 = hy1 - hgt * 0.03, ground - hgt * 0.30
    tw = hgt * 0.30
    soft_shadow(img, cx, ground + 8, int(hgt * 0.24), int(hgt * 0.045))
    d = ImageDraw.Draw(img, "RGBA")
    # kaki + sepatu
    for dx in (-0.075, 0.075):
        lx = cx + dx * hgt
        d.rounded_rectangle([lx - hgt * 0.055, torso_y1 - 6, lx + hgt * 0.055, ground - hgt * 0.045],
                            int(hgt * 0.04), fill=c["bottom"], outline=shade(c["bottom"], 0.7), width=3)
        d.rounded_rectangle([lx - hgt * 0.075, ground - hgt * 0.055, lx + hgt * 0.085, ground],
                            int(hgt * 0.025), fill=c["shoes"], outline=(90, 80, 74), width=3)
    # lengan (di belakang torso untuk pose santai)
    swing = math.sin(t * 3.2 + cx) * hgt * 0.02
    arm_w = max(8, int(hgt * 0.075))
    def arm(sx, sy, ex, ey):
        d.line([(sx, sy), (ex, ey)], fill=c["top"], width=arm_w)
        d.ellipse([ex - arm_w * 0.55, ey - arm_w * 0.55, ex + arm_w * 0.55, ey + arm_w * 0.55],
                  fill=c["skin"], outline=shade(c["skin"], 0.75), width=3)
    sh_y = torso_y0 + hgt * 0.07
    if pose == "cat":
        arm(cx - tw / 2, sh_y, cx - tw / 2 - hgt * 0.10, torso_y1 - hgt * 0.02 + swing)
        hx, hy = cx + tw / 2 + hgt * 0.17, sh_y - hgt * 0.16 + math.sin(t * 5.0) * hgt * 0.03
        arm(cx + tw / 2, sh_y, hx, hy)
        d.line([(hx, hy), (hx + hgt * 0.05, hy - hgt * 0.11)], fill=(130, 92, 58), width=max(5, int(hgt * 0.02)))
        d.rectangle([hx + hgt * 0.03, hy - hgt * 0.17, hx + hgt * 0.09, hy - hgt * 0.10], fill=(58, 120, 205))
    elif pose == "tunjuk":
        arm(cx - tw / 2, sh_y, cx - tw / 2 - hgt * 0.09, torso_y1)
        arm(cx + tw / 2, sh_y, cx + tw / 2 + hgt * 0.20, sh_y + hgt * 0.02)
    elif pose == "tunjuk_atas":
        arm(cx + tw / 2, sh_y, cx + tw / 2 + hgt * 0.14, sh_y - hgt * 0.24)
        arm(cx - tw / 2, sh_y, cx - tw / 2 - hgt * 0.09, torso_y1)
    elif pose == "payung":
        arm(cx + tw / 2, sh_y, cx + tw / 2 + hgt * 0.08, torso_y1 - hgt * 0.04)
        hx, hy = cx - tw / 2 - hgt * 0.12, torso_y1 - hgt * 0.10
        arm(cx - tw / 2, sh_y, hx, hy)
        d.line([(hx, hy + hgt * 0.10), (hx, hy - hgt * 0.30)], fill=(90, 70, 60), width=max(4, int(hgt * 0.016)))
        d.pieslice([hx - hgt * 0.26, hy - hgt * 0.52, hx + hgt * 0.26, hy - hgt * 0.08], 180, 360,
                   fill=(220, 70, 62), outline=shade((220, 70, 62), 0.7), width=3)
    elif pose == "tongkat":
        arm(cx - tw / 2, sh_y, cx - tw / 2 - hgt * 0.08, torso_y1)
        hx, hy = cx + tw / 2 + hgt * 0.11, torso_y1 - hgt * 0.06
        arm(cx + tw / 2, sh_y, hx, hy)
        d.line([(hx, hy - hgt * 0.05), (hx + hgt * 0.03, ground)], fill=(110, 78, 50),
               width=max(5, int(hgt * 0.022)))
    else:
        arm(cx - tw / 2, sh_y, cx - tw / 2 - hgt * 0.10, torso_y1 + swing)
        arm(cx + tw / 2, sh_y, cx + tw / 2 + hgt * 0.10, torso_y1 - swing)
    # torso bergradasi sederhana
    d.rounded_rectangle([cx - tw / 2, torso_y0, cx + tw / 2, torso_y1], int(hgt * 0.07),
                        fill=c["top"], outline=shade(c["top"], 0.68), width=4)
    d.rounded_rectangle([cx - tw / 2 + 6, torso_y0 + 6, cx - tw / 2 + hgt * 0.055, torso_y1 - 8],
                        int(hgt * 0.03), fill=shade(c["top"], 1.22))  # rim light kiri
    if name == "mbah":  # motif batik sederhana
        for i in range(3):
            for j in range(2):
                x = cx - tw / 4 + i * tw / 4
                y = torso_y0 + hgt * 0.09 + j * hgt * 0.13
                d.ellipse([x - 9, y - 9, x + 9, y + 9], outline=(226, 184, 110), width=3)
    # kepala
    d.rounded_rectangle([hx0, hy0, hx1, hy1], int(head_h * 0.30), fill=c["skin"],
                        outline=shade(c["skin"], 0.72), width=4)
    d.rounded_rectangle([hx0 + 6, hy0 + head_h * 0.34, hx0 + head_w * 0.16, hy1 - 10],
                        int(head_h * 0.08), fill=shade(c["skin"], 1.13))
    # rambut / penutup kepala
    if c["style"] == "slab":
        d.rounded_rectangle([hx0 - 3, hy0 - 4, hx1 + 3, hy0 + head_h * 0.34], int(head_h * 0.22),
                            fill=c["hair"])
        d.rectangle([hx0 - 3, hy0 + head_h * 0.22, hx1 + 3, hy0 + head_h * 0.34], fill=c["hair"])
    elif c["style"] == "cepak":
        d.rounded_rectangle([hx0 - 2, hy0 - 3, hx1 + 2, hy0 + head_h * 0.24], int(head_h * 0.18),
                            fill=c["hair"])
    elif c["style"] == "peci":
        d.rounded_rectangle([hx0 + head_w * 0.08, hy0 - head_h * 0.10, hx1 - head_w * 0.08,
                             hy0 + head_h * 0.20], int(head_h * 0.10), fill=(26, 24, 26))
        d.ellipse([hx0 - head_w * 0.03, hy0 + head_h * 0.18, hx0 + head_w * 0.10, hy0 + head_h * 0.40],
                  fill=c["hair"])  # uban samping
        d.ellipse([hx1 - head_w * 0.10, hy0 + head_h * 0.18, hx1 + head_w * 0.03, hy0 + head_h * 0.40],
                  fill=c["hair"])
    elif c["style"] == "topi":
        d.pieslice([hx0 - 4, hy0 - head_h * 0.16, hx1 + 4, hy0 + head_h * 0.42], 180, 360,
                   fill=(220, 60, 56))
        d.rounded_rectangle([hx0 - head_w * 0.22, hy0 + head_h * 0.10, hx0 + head_w * 0.30,
                             hy0 + head_h * 0.22], int(head_h * 0.06), fill=(196, 48, 46))  # lidah topi ke belakang
    # wajah
    eye_y = hy0 + head_h * 0.55
    blink = (t % 3.4) > 3.28
    look = {"mikir": 0.35, "kaget": 0.0}.get(expr, 0.12)
    for dx in (-0.21, 0.21):
        ex = cx + dx * head_w
        ew, eh = head_w * 0.17, head_h * (0.05 if blink else 0.20)
        d.ellipse([ex - ew, eye_y - eh, ex + ew, eye_y + eh], fill=(255, 255, 255),
                  outline=(70, 50, 40), width=3)
        if not blink:
            pr = head_h * 0.055 * (1.35 if expr == "kaget" else 1.0)
            px, py = ex + look * ew, eye_y + (head_h * 0.02 if expr != "kaget" else 0)
            d.ellipse([px - pr, py - pr, px + pr, py + pr], fill=(34, 28, 26))
        brow_y = eye_y - head_h * (0.30 if expr == "kaget" else 0.24)
        tilt = head_h * 0.05 if expr == "mikir" else 0
        d.line([(ex - ew, brow_y + (tilt if dx < 0 else -tilt)), (ex + ew, brow_y - (tilt if dx < 0 else -tilt))],
               fill=(52, 38, 30), width=max(4, int(head_h * 0.035)))
    d.line([(cx, eye_y + head_h * 0.10), (cx - head_w * 0.04, eye_y + head_h * 0.20)],
           fill=shade(c["skin"], 0.72), width=max(3, int(head_h * 0.025)))  # hidung
    for dx in (-0.34, 0.34):  # blush
        d.ellipse([cx + dx * head_w - head_w * 0.09, eye_y + head_h * 0.16,
                   cx + dx * head_w + head_w * 0.09, eye_y + head_h * 0.26], fill=(240, 140, 110, 110))
    mouth_y = hy0 + head_h * 0.84
    if speaking:
        mh = head_h * (0.05 + 0.075 * abs(math.sin(t * 11.0)))
        d.ellipse([cx - head_w * 0.11, mouth_y - mh, cx + head_w * 0.11, mouth_y + mh],
                  fill=(120, 52, 44), outline=(90, 40, 34), width=3)
        d.rectangle([cx - head_w * 0.11, mouth_y - mh, cx + head_w * 0.11, mouth_y - mh * 0.35],
                    fill=(255, 255, 255))
    elif expr == "kaget":
        d.ellipse([cx - head_w * 0.07, mouth_y - head_h * 0.07, cx + head_w * 0.07, mouth_y + head_h * 0.07],
                  fill=(120, 52, 44))
    elif expr == "senyum":
        d.arc([cx - head_w * 0.16, mouth_y - head_h * 0.13, cx + head_w * 0.16, mouth_y + head_h * 0.10],
              15, 165, fill=(110, 58, 44), width=max(4, int(head_h * 0.035)))
    else:
        d.line([(cx - head_w * 0.10, mouth_y), (cx + head_w * 0.10, mouth_y)],
               fill=(110, 58, 44), width=max(4, int(head_h * 0.032)))
    if name == "mbah":  # kumis putih
        d.arc([cx - head_w * 0.20, mouth_y - head_h * 0.16, cx + head_w * 0.20, mouth_y + head_h * 0.02],
              20, 160, fill=(235, 232, 228), width=max(5, int(head_h * 0.045)))

# ---------------------------------------------------------------- subtitle
def phrases(text):
    parts = re.split(r"(?<=[.!?])\s+|,\s+", text)
    out = []
    for p in parts:
        words = p.strip(" .").split()
        while len(words) > 5:
            out.append(" ".join(words[:5])); words = words[5:]
        if words:
            out.append(" ".join(words))
    return [p.upper() for p in out if p]

def draw_subtitle(img, text, frac):
    ph = phrases(text)
    total = sum(len(p) for p in ph) or 1
    acc, cur = 0.0, ph[-1]
    for p in ph:
        acc += len(p) / total
        if frac <= acc:
            cur = p; break
    d = ImageDraw.Draw(img, "RGBA")
    font = load_font(46)
    words, lines, line = cur.split(), [], ""
    for w_ in words:
        trial = (line + " " + w_).strip()
        if d.textlength(trial, font=font) > W - 70 and line:
            lines.append(line); line = w_
        else:
            line = trial
    lines.append(line)
    y = 1128 - (len(lines) - 1) * 30
    for ln in lines:
        text_center(d, W // 2, y, ln, font, (255, 255, 255), stroke=7)
        y += 58

def render_scene_frame(bg, scene, t, dur):
    _, bg_kind, chars, props, title = scene
    img = bg.copy()
    d = ImageDraw.Draw(img, "RGBA")
    ground = GROUND[bg_kind]
    if props.get("kentongan"):
        draw_kentongan(d, 585 if len(chars) < 4 else 62, 660, 0.92, True, math.sin(t * 2.4) * 5)
    if props.get("kentongan_gudang"):
        draw_kentongan(d, 622, 700, 0.95, True, math.sin(t * 2.4) * 6)
    if props.get("ember"):
        d.polygon([(120, 985), (215, 985), (200, 1065), (135, 1065)], fill=(70, 76, 86),
                  outline=(44, 48, 56))
        d.ellipse([120, 968, 215, 1000], fill=(58, 120, 205), outline=(40, 88, 160), width=4)
    if props.get("jejak"):
        for i in range(6):
            x, y = 470 + i * 38, 1010 + (i % 2) * 34
            d.ellipse([x - 13, y - 8, x + 13, y + 8], fill=(58, 120, 205))
            for dx in (-12, 0, 12):
                d.ellipse([x + dx - 5, y - 22, x + dx + 5, y - 12], fill=(58, 120, 205))
    for i, (name, x, hgt, expr, pose) in enumerate(chars):
        draw_character(img, name, x, ground, hgt, t + i * 0.7, name == "rian", expr, pose)
    if props.get("stiker"):
        d.rounded_rectangle([24, 712, 236, 782], 12, fill=(255, 255, 255), outline=(220, 70, 62), width=5)
        text_center(d, 130, 734, "TIM BERSIH", load_font(32), (220, 60, 56))
        text_center(d, 130, 764, "RP5.000", load_font(24), (60, 60, 60))
    if props.get("kucing"):
        kx, ky = (622, 884) if bg_kind == "gudang" else ((360, 1018) if bg_kind == "interior" else (360, 1022))
        draw_cat(ImageDraw.Draw(img, "RGBA"), kx, ky, 0.85, t)
    if title and t < 2.4:
        d = ImageDraw.Draw(img, "RGBA")
        a = 255 if t < 1.9 else int(255 * (2.4 - t) / 0.5)
        d.rounded_rectangle([90, 56, W - 90, 262], 22, fill=(30, 24, 20, int(a * 0.55)))
        text_center(d, W // 2, 116, "KENTONGAN", load_font(68), (255, 240, 205), stroke=6)
        text_center(d, W // 2, 196, "BIRU", load_font(68), (140, 200, 255), stroke=6)
    draw_subtitle(img, scene[0], min(t / max(dur, 0.01), 1.0))
    return img

# ---------------------------------------------------------------- audio
async def synth_vo(text, path):
    import edge_tts
    proxy = os.environ.get("https_proxy") or os.environ.get("HTTPS_PROXY")
    kwargs = {}
    if proxy:
        kwargs["proxy"] = proxy
        ca = Path("/etc/ssl/certs/ca-certificates.crt")
        if ca.exists():  # proxy lokal dengan CA sistem (mis. VM Muse)
            import ssl
            import edge_tts.communicate as _comm
            _comm.SSL_CTX = ssl.create_default_context(cafile=str(ca))
    try:
        await edge_tts.Communicate(text, VOICE, rate="+20%", **kwargs).save(str(path))
    except Exception as exc:  # edge-tts sering memblokir IP datacenter (Colab/VM)
        print(f"  edge-tts gagal ({type(exc).__name__}), fallback gTTS…", flush=True)
        from gtts import gTTS
        tmp = Path(str(path) + ".gtts.mp3")
        gTTS(text, lang="id").save(str(tmp))
        subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", str(tmp),
                        "-filter:a", "atempo=1.15", str(path)], check=True)
        tmp.unlink(missing_ok=True)

def placeholder_wav(text, path):
    """Nada mirip ritme bicara untuk test offline; durasi ~2,7 kata/detik."""
    rate = 48000
    words = text.split()
    samples = array("h")
    for wi, word in enumerate(words):
        dur = 0.20 + 0.025 * len(word)
        freq = 150 + (wi % 5) * 22
        for n in range(int(dur * rate)):
            env = math.sin(math.pi * n / (dur * rate)) ** 2
            v = int(9000 * env * (math.sin(2 * math.pi * freq * n / rate)
                                  + 0.4 * math.sin(2 * math.pi * freq * 2.7 * n / rate)))
            samples.append(max(-32767, min(32767, v)))
        samples.extend(array("h", bytes(2 * int(0.04 * rate))))
    with wave.open(str(path), "wb") as wf:
        wf.setnchannels(1); wf.setsampwidth(2); wf.setframerate(rate)
        wf.writeframes(samples.tobytes())

def probe_duration(path):
    out = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration",
                          "-of", "csv=p=0", str(path)], capture_output=True, text=True, check=True)
    return float(out.stdout.strip())

def decode_wav(src, dst):
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", str(src), "-ar", "48000", "-ac", "1",
                    "-c:a", "pcm_s16le", str(dst)], check=True)

def find_sfx(name):
    here = Path(__file__).resolve()
    for parent in here.parents:
        cand = parent / ".opencode/skills/sound-effects/sfx/kit" / name
        if cand.exists():
            return cand
    return None

def build_audio(tmp, seg_wavs, durations):
    """Gabung VO + jeda; taburi pop CC0 pelan di awal tiap scene bila ada."""
    rate = 48000
    samples = array("h")
    starts = []
    for wav_path, dur in zip(seg_wavs, durations):
        starts.append(len(samples) / rate)
        with wave.open(str(wav_path)) as wf:
            frames = array("h"); frames.frombytes(wf.readframes(wf.getnframes()))
        samples.extend(frames)
        samples.extend(array("h", bytes(2 * int(PAD * rate))))
    pop = find_sfx("pop.ogg")
    if pop:
        pop_wav = tmp / "pop.wav"
        decode_wav(pop, pop_wav)
        with wave.open(str(pop_wav)) as wf:
            pop_s = array("h"); pop_s.frombytes(wf.readframes(wf.getnframes()))
        for s in starts[1:]:
            base = int((s - 0.06) * rate)
            for i, v in enumerate(pop_s[: rate // 3]):
                j = base + i
                if 0 <= j < len(samples):
                    samples[j] = max(-32767, min(32767, samples[j] + int(v * 0.18)))
    out = tmp / "vo.wav"
    with wave.open(str(out), "wb") as wf:
        wf.setnchannels(1); wf.setsampwidth(2); wf.setframerate(rate)
        wf.writeframes(samples.tobytes())
    return out

def measure_ebur(path):
    log = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", str(path),
                          "-af", "ebur128=peak=true", "-f", "null", "-"],
                         capture_output=True, text=True).stderr
    i = re.search(r"Integrated loudness:\s*\n\s*I:\s*(-?[\d.]+) LUFS", log)
    p = re.search(r"True peak:\s*\n\s*Peak:\s*(-?[\d.]+) dBFS", log)
    return (float(i.group(1)), float(p.group(1))) if i and p else (None, None)

def normalize(path, total_dur):
    for _ in range(3):
        integrated, peak = measure_ebur(path)
        if integrated is None:
            break
        gain = -16.0 - integrated
        print(f"  loudness {integrated} LUFS / peak {peak} dBFS -> gain {gain:+.2f} dB")
        if abs(gain) <= 0.3:
            break
        tmp_out = path.with_suffix(".norm.mp4")
        subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", str(path),
                        "-map", "0:v:0", "-map", "0:a:0", "-c:v", "copy",
                        "-af", f"volume={gain:.2f}dB,alimiter=limit=0.63:level=false,"
                               f"atrim=end={total_dur:.3f},asetpts=N/SR/TB",
                        "-t", f"{total_dur:.3f}", "-c:a", "aac", "-b:a", "160k", "-ar", "48000",
                        "-movflags", "+faststart", str(tmp_out)], check=True)
        tmp_out.replace(path)
    return measure_ebur(path)

# ---------------------------------------------------------------- main
def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--out", default="ep01-kentongan-biru.mp4")
    ap.add_argument("--frames-dir", default=None, help="simpan 1 frame tengah tiap scene ke folder ini")
    ap.add_argument("--encoder", default="libx264", choices=["libx264", "h264_nvenc"],
                    help="h264_nvenc memakai GPU NVIDIA (mis. Colab T4)")
    ap.add_argument("--placeholder-vo", action="store_true",
                    help="VO nada placeholder (hanya untuk test pipeline offline; BUKAN suara final)")
    args = ap.parse_args()
    out = Path(args.out).resolve()
    out.parent.mkdir(parents=True, exist_ok=True)

    with tempfile.TemporaryDirectory(prefix="ep01-") as td:
        tmp = Path(td)
        print("1) Sintesis VO per segmen (edge-tts)…")
        seg_wavs, durations = [], []
        for i, scene in enumerate(SCENES):
            mp3, wav = tmp / f"seg{i}.mp3", tmp / f"seg{i}.wav"
            if args.placeholder_vo:
                placeholder_wav(scene[0], wav)
            else:
                asyncio.run(synth_vo(scene[0], mp3))
                decode_wav(mp3, wav)
            seg_wavs.append(wav)
            durations.append(probe_duration(wav))
            print(f"   scene {i+1}: {durations[-1]:.2f} dtk")
        total = sum(durations) + PAD * len(SCENES)
        audio = build_audio(tmp, seg_wavs, durations)

        print(f"2) Render {total:.1f} dtk @ {FPS}fps {W}x{H}…")
        bgs = {}
        for scene in SCENES:
            kind = scene[1]
            if kind not in bgs:
                bgs[kind] = draw_gang(True) if (kind == "gang" and scene[3].get("lampu")) else BG[kind]()
        if args.frames_dir:
            Path(args.frames_dir).mkdir(parents=True, exist_ok=True)
        proc = subprocess.Popen(
            ["ffmpeg", "-y", "-v", "error", "-f", "rawvideo", "-pix_fmt", "rgb24",
             "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-", "-i", str(audio),
             "-map", "0:v:0", "-map", "1:a:0", "-c:v", args.encoder,
             "-preset", "medium" if args.encoder == "libx264" else "p5",
             *(["-crf", "20"] if args.encoder == "libx264" else ["-cq", "21", "-b:v", "0"]), "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "160k",
             "-ar", "48000", "-t", f"{total:.3f}", "-movflags", "+faststart", str(out)],
            stdin=subprocess.PIPE)
        for i, scene in enumerate(SCENES):
            bg = draw_gang(True) if (scene[1] == "gang" and scene[3].get("lampu")) else bgs[scene[1]]
            dur = durations[i] + PAD
            n = int(round(dur * FPS))
            for f in range(n):
                t = f / FPS
                frame = render_scene_frame(bg, scene, t, durations[i])
                if args.frames_dir and f == n // 2:
                    frame.save(Path(args.frames_dir) / f"scene{i+1:02d}.png")
                proc.stdin.write(frame.tobytes())
        proc.stdin.close()
        if proc.wait() != 0:
            sys.exit("ffmpeg gagal saat encode")

        print("3) Normalisasi loudness -16 LUFS (ebur128)…")
        integrated, peak = normalize(out, total)
    print(f"Selesai: {out} | durasi {probe_duration(out):.2f} dtk | "
          f"{integrated} LUFS | true peak {peak} dBFS")

if __name__ == "__main__":
    main()
