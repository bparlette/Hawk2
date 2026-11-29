#!/usr/bin/env python3
"""
Procedural 16-bit Pixel-Art Mega-Boss Generator — Iteration 3 (Locked Winning Recipe)
+ 4 More Original Mega-Bosses (5 Total Playable Bosses for 04-kaiju-rush.html).

Winning Recipe distilled from Iter 1 -> Iter 2 -> Iter 3:
  1. 3/4 heroic left-facing silhouette matching the squad's lighting & scale.
  2. 7 tightly-overlapping articulated parts (backpack/wings, far_arm, legs, torso,
     fully-exposed glowing core weak-point, sculpted expressive head, aiming near_weapon_arm).
  3. Automatic 1px dark ink outlines + 4-tone directional shading (top-left warm rim,
     bottom-right cool shadow) + 16-bit surface details (panel seams, rivets, hazard stripes,
     glowing vents, metallic specular bands).
  4. Dynamic runtime articulation: per-part pixel-rounded wave() breathing, weapon-arm
     tracking & recoil, pulsing weak-point core, optional Verlet tentacles/banners,
     and clean damage-smoke states.

Outputs:
  - bosses/iter3-goliath.png     (4x Iteration 3 proof still)
  - bosses/bosses-5-lineup.png   (3x showcase sheet of all 5 Mega-Bosses)
  - bosses/boss-data.js          (base64 bundle + pivot/offset manifest for 04-kaiju-rush.html)
"""
import base64
import io
import json
from pathlib import Path
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parent.parent
BOSS_DIR = ROOT / "bosses"
BOSS_DIR.mkdir(parents=True, exist_ok=True)

INK = (15, 11, 20, 255)


def new_part(w: int, h: int) -> Image.Image:
    return Image.new("RGBA", (w, h), (0, 0, 0, 0))


def auto_outline(img: Image.Image, outline_col=INK) -> Image.Image:
    w, h = img.size
    src = img.load()
    out = img.copy()
    dst = out.load()
    for y in range(h):
        for x in range(w):
            if src[x, y][3] > 0:
                continue
            for dx, dy in ((-1, 0), (1, 0), (0, -1), (0, 1)):
                nx, ny = x + dx, y + dy
                if 0 <= nx < w and 0 <= ny < h and src[nx, ny][3] > 0:
                    dst[x, y] = outline_col
                    break
    return out


def shade_plate(img: Image.Image, hi_col, mid_col, sh_col, deep_col=None, sheen=True):
    """4-tone directional 16-bit shading with subtle metallic sheen & bottom-right core shadow."""
    w, h = img.size
    px = img.load()
    xs = [x for y in range(h) for x in range(w) if px[x, y][3] > 0]
    ys = [y for y in range(h) for x in range(w) if px[x, y][3] > 0]
    if not xs:
        return img
    x0, x1 = min(xs), max(xs)
    y0, y1 = min(ys), max(ys)
    out = img.copy()
    dst = out.load()

    for y in range(y0, y1 + 1):
        for x in range(x0, x1 + 1):
            if px[x, y][3] == 0:
                continue
            top_air = (y == 0 or px[x, y - 1][3] == 0)
            left_air = (x == 0 or px[x - 1, y][3] == 0)
            bot_air = (y == h - 1 or px[x, y + 1][3] == 0)
            right_air = (x == w - 1 or px[x + 1, y][3] == 0)
            rx = (x - x0) / max(1, (x1 - x0))
            ry = (y - y0) / max(1, (y1 - y0))

            if top_air or (left_air and ry < 0.72):
                dst[x, y] = hi_col
            elif bot_air or right_air or (rx > 0.72 and ry > 0.35):
                dst[x, y] = deep_col if (deep_col and (bot_air or rx > 0.86)) else sh_col
            elif sheen and abs((rx * 0.7 + ry * 0.5) - 0.32) < 0.065:
                dst[x, y] = hi_col
            else:
                dst[x, y] = mid_col
    return out


def plate(w, h, pts, hi, mid, sh, deep=None, sheen=True):
    im = new_part(w, h)
    ImageDraw.Draw(im).polygon(pts, fill=mid)
    im = shade_plate(im, hi, mid, sh, deep, sheen=sheen)
    return auto_outline(im)


def add(base: Image.Image, layer: Image.Image):
    base.alpha_composite(layer)


def add_rivets(img: Image.Image, coords, hi, sh=INK):
    d = ImageDraw.Draw(img)
    for x, y in coords:
        d.point((x, y), fill=hi)
        d.point((x + 1, y + 1), fill=sh)


def add_hazard_stripe(img: Image.Image, x0, y0, x1, y1, col_a, col_b):
    d = ImageDraw.Draw(img)
    for y in range(y0, y1 + 1):
        for x in range(x0, x1 + 1):
            d.point((x, y), fill=col_a if ((x + y) // 2) % 2 == 0 else col_b)


# =============================================================================
# BOSS 1: IRON GOLIATH (Iteration 3 — Locked Kaiju Siege Mech)
# =============================================================================
def build_goliath():
    HI, MID, SH, DEEP = (164, 178, 192, 255), (94, 106, 122, 255), (52, 60, 76, 255), (30, 34, 46, 255)
    OH, OM, OS = (146, 168, 98, 255), (84, 104, 66, 255), (46, 58, 40, 255)
    AH, AM, AS = (255, 206, 92, 255), (242, 124, 30, 255), (156, 58, 16, 255)
    RED, RGL = (255, 42, 60, 255), (255, 196, 184, 255)

    # 1. Backpack: tall dorsal missile silo + twin armored exhaust stacks
    bp = new_part(46, 56)
    add(bp, plate(46, 56, [(12, 14), (36, 8), (42, 34), (34, 50), (12, 46)], HI, MID, SH, DEEP))
    add(bp, plate(46, 56, [(18, 2), (25, 2), (27, 16), (17, 16)], HI, MID, SH))
    add(bp, plate(46, 56, [(29, 4), (36, 4), (38, 18), (28, 18)], HI, MID, SH))
    d = ImageDraw.Draw(bp)
    for my in (18, 25, 32, 39):
        d.rectangle([26, my, 36, my + 4], fill=INK)
        d.rectangle([27, my + 1, 35, my + 3], fill=AM)
        d.point((28, my + 1), fill=AH)

    # 2. Far Arm: hydraulic siege claw reaching forward-left
    far_arm = new_part(44, 34)
    add(far_arm, plate(44, 34, [(22, 6), (38, 4), (40, 18), (24, 20)], MID, SH, DEEP))
    add(far_arm, plate(44, 34, [(8, 12), (26, 10), (28, 24), (10, 26)], HI, MID, SH, DEEP))
    add(far_arm, plate(44, 34, [(2, 9), (12, 12), (12, 17), (2, 15)], AH, AM, AS))
    add(far_arm, plate(44, 34, [(2, 22), (12, 20), (12, 25), (2, 28)], AH, AM, AS))

    # 3a. Left (far/front-angled) leg + 3b. Right (near/back-bracing) leg — separately destructible!
    leg_left = new_part(34, 56)
    add(leg_left, plate(34, 56, [(12, 2), (26, 2), (24, 24), (10, 24)], MID, SH, DEEP))
    add(leg_left, plate(34, 56, [(10, 22), (25, 22), (23, 45), (6, 45)], HI, MID, SH, DEEP))
    add(leg_left, plate(34, 56, [(2, 43), (25, 43), (27, 53), (2, 53)], HI, MID, SH, DEEP))
    add(leg_left, plate(34, 56, [(8, 18), (20, 18), (19, 28), (7, 28)], AM, AS, DEEP))
    add_rivets(leg_left, [(10, 48), (20, 48)], HI)

    leg_right = new_part(36, 56)
    add(leg_right, plate(36, 56, [(6, 2), (22, 2), (26, 26), (8, 26)], OH, OM, OS, DEEP))
    add(leg_right, plate(36, 56, [(8, 24), (26, 24), (30, 45), (10, 45)], HI, MID, SH, DEEP))
    add(leg_right, plate(36, 56, [(4, 43), (32, 43), (34, 53), (4, 53)], HI, MID, SH, DEEP))
    add(leg_right, plate(36, 56, [(5, 18), (20, 18), (18, 29), (3, 29)], AH, AM, AS))
    add_rivets(leg_right, [(10, 48), (26, 48)], HI)

    # 4. Torso: broad V-tapered siege armor with recessed reactor bay & hazard trim
    torso = new_part(60, 56)
    add(torso, plate(60, 56, [(16, 36), (44, 36), (42, 52), (18, 52)], MID, SH, DEEP))
    add(torso, plate(60, 56, [(6, 10), (48, 6), (54, 26), (46, 42), (12, 42), (4, 24)], OH, OM, OS, DEEP))
    add(torso, plate(60, 56, [(10, 4), (44, 4), (46, 15), (8, 15)], HI, MID, SH, DEEP))
    d = ImageDraw.Draw(torso)
    # Hazard caution strip along lower belly plate
    add_hazard_stripe(torso, 14, 37, 36, 40, AM, DEEP)
    d.rectangle([10, 17, 30, 35], fill=INK)
    d.rectangle([11, 18, 29, 34], fill=DEEP)
    add_rivets(torso, [(10, 10), (40, 10), (46, 20), (44, 34), (8, 30)], HI)

    # 5. Core Weakpoint: FULLY EXPOSED pulsing orange-gold reactor!
    core = new_part(22, 20)
    d = ImageDraw.Draw(core)
    d.rectangle([2, 2, 19, 17], fill=INK)
    d.rectangle([3, 3, 18, 16], fill=AS)
    d.rectangle([5, 4, 16, 15], fill=AM)
    d.rectangle([7, 6, 14, 13], fill=AH)
    d.rectangle([9, 8, 12, 11], fill=(255, 252, 224, 255))
    d.line([(3, 7), (18, 7)], fill=INK)
    d.line([(3, 12), (18, 12)], fill=INK)

    # 6. Head: Sculpted 3/4 menacing war-helm with swept-back horns & angry slit optics!
    head = new_part(40, 34)
    # Swept-back angular horns
    add(head, plate(40, 34, [(12, 2), (18, 6), (15, 13), (9, 9)], AH, AM, AS))
    add(head, plate(40, 34, [(28, 2), (35, 3), (30, 13), (24, 12)], AH, AM, AS))
    # Armored helmet cranium & angular brow
    add(head, plate(40, 34, [(8, 10), (30, 9), (35, 21), (28, 30), (8, 30), (3, 21)], HI, MID, SH, DEEP))
    # Sculpted brow visor + angry glowing red eyes
    d = ImageDraw.Draw(head)
    d.polygon([(5, 15), (24, 15), (23, 22), (5, 21)], fill=INK)
    d.polygon([(6, 16), (12, 17), (12, 20), (6, 19)], fill=RED)
    d.point((7, 17), fill=RGL)
    d.polygon([(15, 17), (22, 16), (22, 19), (15, 20)], fill=RED)
    d.point((17, 17), fill=RGL)
    # Armored jaw grill
    d.rectangle([7, 24, 21, 28], fill=DEEP)
    for vx in (9, 12, 15, 18):
        d.line([(vx, 24), (vx, 28)], fill=INK)

    # 7. Near Weapon Arm: underslung twin siege rail-cannon mounted on right shoulder
    #    Positioned so chest reactor stays 100% visible!
    near_arm = new_part(58, 34)
    # Twin heavy barrels pointing left-lower
    add(near_arm, plate(58, 34, [(2, 16), (38, 14), (38, 20), (2, 21)], HI, MID, SH, DEEP))
    add(near_arm, plate(58, 34, [(4, 22), (38, 21), (38, 27), (4, 27)], HI, MID, SH, DEEP))
    d = ImageDraw.Draw(near_arm)
    d.rectangle([2, 17, 6, 20], fill=RED); d.point((3, 18), fill=RGL)
    d.rectangle([4, 23, 8, 26], fill=RED); d.point((5, 24), fill=RGL)
    # Massive layered shoulder pauldron on right
    add(near_arm, plate(58, 34, [(34, 2), (55, 4), (56, 25), (36, 27)], OH, OM, OS, DEEP))
    add(near_arm, plate(58, 34, [(37, 5), (52, 6), (52, 12), (37, 11)], AH, AM, AS))
    add_rivets(near_arm, [(39, 18), (50, 18), (44, 22)], HI)

    return {
        "parts": {"backpack": bp, "far_arm": far_arm, "leg_left": leg_left, "leg_right": leg_right, "torso": torso, "core": core, "head": head, "near_arm": near_arm},
        "layout": {
            "backpack": [44, 14], "far_arm": [2, 44], "leg_left": [18, 68], "leg_right": [46, 68],
            "torso": [20, 28], "core": [30, 44], "head": [24, 4], "near_arm": [24, 44],
        },
        "armPivot": [46, 12],
        "coreRel": [41, 54],
        "meta": {"name": "IRON GOLIATH", "sub": "KAIJU SIEGE MECH", "hp": 440, "beamCol": "#ff3848", "tail": None},
    }


# =============================================================================
# BOSS 2: KRAKEN-9 (Cyber-Bio Leviathan with glowing cyan dome & Verlet tentacles)
# =============================================================================
def build_kraken():
    CH, CM, CS, CD = (118, 246, 255, 255), (42, 168, 188, 255), (22, 92, 118, 255), (14, 48, 68, 255)
    PH, PM, PS, PD = (138, 124, 176, 255), (78, 64, 118, 255), (46, 36, 76, 255), (24, 18, 44, 255)
    EM, EL = (68, 246, 138, 255), (212, 255, 224, 255)

    bp = new_part(48, 60)
    add(bp, plate(48, 60, [(10, 6), (34, 2), (44, 28), (36, 54), (10, 48)], PH, PM, PS, PD))
    add(bp, plate(48, 60, [(20, 12), (38, 10), (40, 26), (22, 28)], CH, CM, CS))

    far_arm = new_part(44, 32)
    add(far_arm, plate(44, 32, [(4, 12), (24, 8), (40, 14), (36, 24), (16, 26), (2, 20)], PM, PS, PD))
    d = ImageDraw.Draw(far_arm)
    for sx in (8, 15, 22):
        d.rectangle([sx, 21, sx + 3, 24], fill=CH)

    leg_left = new_part(34, 56)
    add(leg_left, plate(34, 56, [(10, 4), (30, 4), (24, 32), (4, 52), (2, 42), (14, 24)], PH, PM, PS, PD))
    leg_right = new_part(38, 56)
    add(leg_right, plate(38, 56, [(4, 4), (26, 4), (34, 48), (20, 54), (10, 30)], PH, PM, PS, PD))
    add(leg_right, plate(38, 56, [(0, 14), (16, 14), (20, 46), (4, 52)], CH, CM, CS, CD))

    torso = new_part(58, 54)
    add(torso, plate(58, 54, [(8, 8), (46, 6), (54, 26), (44, 46), (12, 46), (4, 26)], PH, PM, PS, PD))
    add(torso, plate(58, 54, [(12, 4), (44, 4), (48, 16), (8, 16)], CH, CM, CS, CD))
    d = ImageDraw.Draw(torso)
    d.rectangle([10, 18, 30, 36], fill=INK)
    add_rivets(torso, [(10, 12), (42, 12), (46, 28), (40, 40)], CH)

    core = new_part(22, 20)
    d = ImageDraw.Draw(core)
    d.ellipse([2, 2, 19, 17], fill=INK)
    d.ellipse([3, 3, 18, 16], fill=CS)
    d.ellipse([5, 5, 16, 14], fill=EM)
    d.ellipse([8, 7, 13, 11], fill=EL)

    head = new_part(44, 36)
    # Tall swept-back bioluminescent cephalopod dome + 3 glowing cyan eyes!
    add(head, plate(44, 36, [(10, 4), (34, 2), (42, 16), (34, 30), (8, 30), (3, 18)], PH, PM, PS, PD))
    add(head, plate(44, 36, [(14, 6), (34, 6), (38, 14), (12, 14)], CH, CM, CS))
    d = ImageDraw.Draw(head)
    for ex, ey in [(7, 17), (15, 18), (23, 17)]:
        d.rectangle([ex, ey, ex + 5, ey + 4], fill=INK)
        d.rectangle([ex + 1, ey + 1, ex + 4, ey + 3], fill=EM)
        d.point((ex + 2, ey + 1), fill=EL)

    near_arm = new_part(58, 32)
    # Bio-plasma beak cannon + armored mantle fin
    add(near_arm, plate(58, 32, [(2, 14), (36, 11), (36, 23), (2, 20)], CH, CM, CS, CD))
    add(near_arm, plate(58, 32, [(34, 4), (54, 6), (56, 24), (36, 26)], PH, PM, PS, PD))
    d = ImageDraw.Draw(near_arm)
    d.rectangle([2, 15, 7, 19], fill=EM); d.point((4, 16), fill=EL)

    return {
        "parts": {"backpack": bp, "far_arm": far_arm, "leg_left": leg_left, "leg_right": leg_right, "torso": torso, "core": core, "head": head, "near_arm": near_arm},
        "layout": {
            "backpack": [44, 10], "far_arm": [2, 46], "leg_left": [18, 66], "leg_right": [46, 66],
            "torso": [20, 26], "core": [30, 44], "head": [22, 2], "near_arm": [24, 46],
        },
        "armPivot": [46, 14],
        "coreRel": [41, 54],
        "meta": {"name": "KRAKEN-9", "sub": "CYBER-BIO LEVIATHAN", "hp": 480, "beamCol": "#44f2ff", "tail": "tentacle"},
    }


# =============================================================================
# BOSS 3: REX-ZERO (Mecha-T-Rex Warlord with armored snapping jaw & dorsal spines)
# =============================================================================
def build_rex():
    RH, RM, RS, RD = (242, 76, 86, 255), (174, 38, 48, 255), (104, 20, 30, 255), (56, 12, 20, 255)
    SH, SM, SS, SD = (168, 176, 188, 255), (96, 104, 118, 255), (52, 58, 70, 255), (28, 32, 42, 255)
    AH, AM = (255, 224, 102, 255), (246, 146, 32, 255)

    # Dorsal jagged cyber-spine plates + tail root
    bp = new_part(48, 62)
    add(bp, plate(48, 62, [(12, 10), (36, 18), (44, 52), (16, 54)], RM, RS, RD))
    for sy in (8, 20, 32, 44):
        add(bp, plate(48, 62, [(24, sy), (44, sy - 4), (38, sy + 9), (22, sy + 8)], AH, AM, RS))

    far_arm = new_part(38, 28)
    add(far_arm, plate(38, 28, [(14, 6), (34, 6), (34, 18), (14, 20)], SM, SS, SD))
    add(far_arm, plate(38, 28, [(2, 12), (16, 10), (16, 20), (4, 22)], SH, SM, SS))

    leg_left = new_part(34, 58)
    add(leg_left, plate(34, 58, [(10, 4), (28, 4), (22, 30), (8, 30)], RM, RS, RD))
    add(leg_left, plate(34, 58, [(10, 28), (24, 28), (26, 48), (6, 48)], SH, SM, SS, SD))
    add(leg_left, plate(34, 58, [(2, 46), (26, 46), (28, 55), (2, 55)], SH, SM, SS, SD))

    leg_right = new_part(36, 58)
    add(leg_right, plate(36, 58, [(4, 2), (24, 4), (28, 30), (8, 30)], RH, RM, RS, RD))
    add(leg_right, plate(36, 58, [(8, 28), (26, 28), (30, 48), (10, 48)], SH, SM, SS, SD))
    add(leg_right, plate(36, 58, [(2, 46), (32, 46), (34, 55), (2, 55)], SH, SM, SS, SD))

    torso = new_part(60, 54)
    add(torso, plate(60, 54, [(6, 12), (48, 6), (56, 28), (46, 46), (14, 46), (4, 28)], RH, RM, RS, RD))
    add(torso, plate(60, 54, [(10, 6), (44, 4), (48, 16), (8, 18)], SH, SM, SS, SD))
    d = ImageDraw.Draw(torso)
    d.rectangle([10, 18, 30, 36], fill=INK)
    add_rivets(torso, [(12, 10), (40, 10), (48, 26), (42, 40)], SH)

    core = new_part(22, 20)
    d = ImageDraw.Draw(core)
    d.rectangle([2, 2, 19, 17], fill=INK)
    d.rectangle([4, 4, 17, 15], fill=AM)
    d.rectangle([7, 6, 14, 13], fill=AH)
    d.rectangle([9, 8, 12, 11], fill=(255, 255, 240, 255))

    # Massive armored T-Rex head with open toothed steel jaw & glowing amber eye!
    head = new_part(52, 36)
    # Upper snout
    add(head, plate(52, 36, [(2, 10), (26, 4), (46, 6), (48, 20), (24, 20), (2, 18)], RH, RM, RS, RD))
    # Lower jaw
    add(head, plate(52, 36, [(6, 24), (36, 22), (44, 30), (14, 32), (4, 28)], SH, SM, SS, SD))
    d = ImageDraw.Draw(head)
    # Steel teeth
    for tx in (6, 11, 16, 21):
        d.polygon([(tx, 18), (tx + 3, 18), (tx + 1, 22)], fill=(238, 244, 252, 255))
        d.polygon([(tx + 1, 24), (tx + 4, 24), (tx + 2, 21)], fill=(238, 244, 252, 255))
    # Glowing amber optic
    d.rectangle([22, 10, 30, 15], fill=INK)
    d.rectangle([23, 11, 29, 14], fill=AH)
    d.point((24, 12), fill=(255, 255, 255, 255))

    near_arm = new_part(58, 32)
    # Shoulder-mounted twin missile launcher + heavy blaster
    add(near_arm, plate(58, 32, [(4, 12), (38, 10), (38, 24), (4, 24)], SH, SM, SS, SD))
    add(near_arm, plate(58, 32, [(34, 4), (54, 6), (56, 24), (36, 26)], RH, RM, RS, RD))
    d = ImageDraw.Draw(near_arm)
    d.rectangle([4, 14, 9, 17], fill=AM); d.rectangle([4, 19, 9, 22], fill=AM)

    return {
        "parts": {"backpack": bp, "far_arm": far_arm, "leg_left": leg_left, "leg_right": leg_right, "torso": torso, "core": core, "head": head, "near_arm": near_arm},
        "layout": {
            "backpack": [44, 12], "far_arm": [4, 46], "leg_left": [18, 66], "leg_right": [46, 66],
            "torso": [20, 28], "core": [30, 46], "head": [12, 2], "near_arm": [24, 44],
        },
        "armPivot": [46, 14],
        "coreRel": [41, 56],
        "meta": {"name": "REX-ZERO", "sub": "MECHA-REX WARLORD", "hp": 520, "beamCol": "#ff9824", "tail": "rex"},
    }


# =============================================================================
# BOSS 4: HIVE-MOTHER (Orbital Drone Dreadnought — floating winged gunship queen)
# =============================================================================
def build_hive():
    WH, WM, WS, WD = (204, 212, 228, 255), (126, 134, 154, 255), (68, 72, 92, 255), (36, 36, 54, 255)
    MH, MM, MS = (255, 132, 224, 255), (236, 48, 168, 255), (144, 22, 106, 255)

    # Massive angled armored dorsal wing-shields
    bp = new_part(56, 68)
    add(bp, plate(56, 68, [(8, 22), (48, 2), (54, 26), (34, 42), (10, 38)], WH, WM, WS, WD))
    add(bp, plate(56, 68, [(14, 38), (52, 34), (48, 62), (16, 56)], WH, WM, WS, WD))
    d = ImageDraw.Draw(bp)
    d.line([(20, 22), (46, 10)], fill=MM, width=2)
    d.line([(22, 46), (46, 44)], fill=MM, width=2)

    far_arm = new_part(44, 28)
    add(far_arm, plate(44, 28, [(2, 10), (36, 8), (38, 18), (4, 18)], WM, WS, WD))
    ImageDraw.Draw(far_arm).rectangle([2, 12, 7, 16], fill=MH)

    # Split hovering thruster nacelles (left + right pods)
    leg_left = new_part(30, 52)
    add(leg_left, plate(30, 52, [(8, 4), (28, 4), (28, 36), (14, 38), (4, 24)], WH, WM, WS, WD))
    ImageDraw.Draw(leg_left).rectangle([12, 38, 19, 46], fill=MM)
    ImageDraw.Draw(leg_left).rectangle([13, 39, 18, 43], fill=MH)

    leg_right = new_part(32, 52)
    add(leg_right, plate(32, 52, [(2, 4), (24, 4), (28, 26), (16, 38), (2, 36)], WH, WM, WS, WD))
    ImageDraw.Draw(leg_right).rectangle([10, 38, 18, 46], fill=MM)
    ImageDraw.Draw(leg_right).rectangle([11, 39, 17, 43], fill=MH)

    torso = new_part(58, 56)
    add(torso, plate(58, 56, [(10, 6), (46, 6), (54, 28), (44, 48), (12, 48), (4, 28)], WH, WM, WS, WD))
    d = ImageDraw.Draw(torso)
    d.rectangle([10, 18, 30, 38], fill=INK)
    add_rivets(torso, [(14, 10), (42, 10), (46, 28), (40, 42)], WH)

    core = new_part(22, 22)
    d = ImageDraw.Draw(core)
    d.ellipse([2, 2, 19, 19], fill=INK)
    d.ellipse([3, 3, 18, 18], fill=MS)
    d.ellipse([5, 5, 16, 16], fill=MM)
    d.ellipse([8, 8, 13, 13], fill=MH)

    head = new_part(42, 32)
    # Sleek insectoid drone-crown with glowing magenta visor band
    add(head, plate(42, 32, [(12, 4), (36, 6), (38, 24), (10, 28), (4, 18)], WH, WM, WS, WD))
    d = ImageDraw.Draw(head)
    d.polygon([(6, 14), (28, 12), (26, 20), (6, 19)], fill=INK)
    d.polygon([(7, 15), (26, 14), (25, 18), (7, 18)], fill=MM)
    d.rectangle([9, 15, 16, 17], fill=MH)

    near_arm = new_part(58, 30)
    add(near_arm, plate(58, 30, [(2, 12), (38, 10), (38, 22), (2, 20)], WH, WM, WS, WD))
    add(near_arm, plate(58, 30, [(34, 4), (54, 6), (54, 24), (34, 24)], MH, MM, MS))
    ImageDraw.Draw(near_arm).rectangle([2, 14, 7, 18], fill=MH)

    return {
        "parts": {"backpack": bp, "far_arm": far_arm, "leg_left": leg_left, "leg_right": leg_right, "torso": torso, "core": core, "head": head, "near_arm": near_arm},
        "layout": {
            "backpack": [42, 6], "far_arm": [2, 42], "leg_left": [22, 68], "leg_right": [48, 68],
            "torso": [20, 26], "core": [30, 44], "head": [22, 4], "near_arm": [24, 46],
        },
        "armPivot": [46, 14],
        "coreRel": [41, 55],
        "meta": {"name": "HIVE-MOTHER", "sub": "ORBITAL DREADNOUGHT", "hp": 560, "beamCol": "#f844b2", "tail": None},
    }


# =============================================================================
# BOSS 5: SHOGUN-ONI (Neon Cyber-Samurai Titan with golden kabuto & plasma blade)
# =============================================================================
def build_shogun():
    LH, LM, LS, LD = (92, 84, 122, 255), (48, 42, 68, 255), (28, 24, 44, 255), (16, 14, 28, 255)
    GH, GM, GS = (255, 228, 118, 255), (226, 164, 42, 255), (144, 92, 18, 255)
    RH, RM = (255, 132, 144, 255), (242, 38, 62, 255)

    # Golden war-fan halo / dorsal sashimono banner rack
    bp = new_part(50, 60)
    add(bp, plate(50, 60, [(14, 12), (42, 4), (46, 38), (34, 52), (14, 46)], GH, GM, GS, LD))
    add(bp, plate(50, 60, [(18, 16), (38, 12), (40, 36), (18, 40)], LM, LS, LD))

    far_arm = new_part(46, 34)
    # Glowing crimson plasma odachi blade arm!
    add(far_arm, plate(46, 34, [(2, 14), (26, 10), (28, 18), (2, 18)], RH, RM, GS))
    add(far_arm, plate(46, 34, [(24, 8), (42, 8), (42, 22), (24, 22)], LH, LM, LS, LD))

    leg_left = new_part(34, 56)
    add(leg_left, plate(34, 56, [(10, 2), (28, 2), (26, 46), (6, 46)], LH, LM, LS, LD))
    add(leg_left, plate(34, 56, [(2, 44), (26, 44), (28, 54), (2, 54)], GH, GM, GS))

    leg_right = new_part(36, 56)
    add(leg_right, plate(36, 56, [(4, 2), (24, 2), (28, 46), (8, 46)], LH, LM, LS, LD))
    add(leg_right, plate(36, 56, [(2, 44), (30, 44), (32, 54), (2, 54)], GH, GM, GS))
    add(leg_right, plate(36, 56, [(5, 18), (22, 18), (20, 26), (4, 26)], GH, GM, GS))

    torso = new_part(60, 54)
    add(torso, plate(60, 54, [(6, 8), (48, 6), (54, 26), (46, 44), (12, 44), (4, 26)], LH, LM, LS, LD))
    add(torso, plate(60, 54, [(10, 4), (44, 4), (46, 14), (8, 14)], GH, GM, GS))
    d = ImageDraw.Draw(torso)
    d.rectangle([10, 18, 30, 36], fill=INK)
    for gy in (20, 28, 36):
        d.line([(34, gy), (48, gy)], fill=GM, width=2)

    core = new_part(22, 20)
    d = ImageDraw.Draw(core)
    d.rectangle([2, 2, 19, 17], fill=INK)
    d.rectangle([4, 4, 17, 15], fill=RM)
    d.rectangle([7, 6, 14, 13], fill=RH)
    d.rectangle([9, 8, 12, 11], fill=(255, 255, 255, 255))

    # Iconic golden crescent-horned Kabuto helmet + glowing crimson Oni mask!
    head = new_part(48, 38)
    # Golden crescent crest (kuwagata)
    add(head, plate(48, 38, [(4, 4), (18, 12), (14, 17), (2, 10)], GH, GM, GS))
    add(head, plate(48, 38, [(36, 2), (44, 6), (34, 17), (28, 13)], GH, GM, GS))
    # Kabuto dome & neck guard
    add(head, plate(48, 38, [(10, 10), (34, 10), (40, 26), (32, 34), (10, 34), (6, 22)], LH, LM, LS, LD))
    d = ImageDraw.Draw(head)
    d.rectangle([8, 18, 26, 24], fill=INK)
    d.rectangle([9, 19, 15, 22], fill=RM); d.point((10, 20), fill=RH)
    d.rectangle([18, 19, 24, 22], fill=RM); d.point((19, 20), fill=RH)
    # Golden fangs on oni mask
    d.rectangle([10, 26, 22, 30], fill=RM)
    d.point((11, 26), fill=GH); d.point((20, 26), fill=GH)

    near_arm = new_part(58, 34)
    # Shoulder armor sode + heavy crimson plasma cannon
    add(near_arm, plate(58, 34, [(2, 15), (38, 13), (38, 25), (2, 23)], LH, LM, LS, LD))
    add(near_arm, plate(58, 34, [(34, 2), (54, 4), (56, 24), (36, 26)], GH, GM, GS))
    d = ImageDraw.Draw(near_arm)
    d.rectangle([2, 17, 8, 21], fill=RM); d.point((4, 18), fill=RH)

    return {
        "parts": {"backpack": bp, "far_arm": far_arm, "leg_left": leg_left, "leg_right": leg_right, "torso": torso, "core": core, "head": head, "near_arm": near_arm},
        "layout": {
            "backpack": [42, 10], "far_arm": [0, 44], "leg_left": [18, 68], "leg_right": [46, 68],
            "torso": [20, 28], "core": [30, 46], "head": [18, 2], "near_arm": [24, 44],
        },
        "armPivot": [46, 14],
        "coreRel": [41, 56],
        "meta": {"name": "SHOGUN-ONI", "sub": "CYBER-SAMURAI TITAN", "hp": 600, "beamCol": "#ff2e4c", "tail": "banner"},
    }


def composite_boss(b: dict) -> Image.Image:
    im = Image.new("RGBA", (110, 128), (22, 13, 28, 255))
    order = ["backpack", "far_arm", "leg_left", "leg_right", "torso", "core", "head", "near_arm"]
    for k in order:
        x, y = b["layout"][k]
        im.alpha_composite(b["parts"][k], (x, y))
    return im


def main():
    builders = {
        "goliath": build_goliath,
        "kraken": build_kraken,
        "rex": build_rex,
        "hive": build_hive,
        "shogun": build_shogun,
    }
    bundle = {}
    previews = []

    for bid, fn in builders.items():
        b = fn()
        p_b64 = {}
        for k, im in b["parts"].items():
            buf = io.BytesIO()
            im.save(buf, format="PNG")
            p_b64[k] = "data:image/png;base64," + base64.b64encode(buf.getvalue()).decode("ascii")
        bundle[bid] = {
            "parts": p_b64,
            "layout": b["layout"],
            "armPivot": b["armPivot"],
            "coreRel": b["coreRel"],
            "meta": b["meta"],
        }
        comp = composite_boss(b)
        if bid == "goliath":
            comp.resize((110 * 4, 128 * 4), Image.NEAREST).save(BOSS_DIR / "iter3-goliath.png")
        previews.append((b["meta"]["name"], comp))

    # Save 5-boss lineup sheet at 3x
    sc = 3
    pw, ph = 110 * sc, 128 * sc
    sheet = Image.new("RGB", (pw * 5, ph + 28), (14, 10, 22))
    draw = ImageDraw.Draw(sheet)
    for i, (name, comp) in enumerate(previews):
        sheet.paste(comp.resize((pw, ph), Image.NEAREST).convert("RGB"), (i * pw, 28))
        draw.text((i * pw + 12, 8), f"{i+1}. {name}", fill=(255, 212, 96))
    sheet.save(BOSS_DIR / "bosses-5-lineup.png")

    js = (
        "// Auto-generated by bosses/make_bosses.py — 5 articulated 16-bit Mega-Bosses\n"
        f"window.MEGA_BOSSES = {json.dumps(bundle)};\n"
        f"window.MEGA_BOSS_IDS = {json.dumps(list(builders.keys()))};\n"
    )
    (BOSS_DIR / "boss-data.js").write_text(js)
    print(f"Generated {len(builders)} Mega-Bosses + iter3-goliath.png + bosses-5-lineup.png + boss-data.js")


if __name__ == "__main__":
    main()
