#!/usr/bin/env python3
"""Sonnet entry: draws ALL part art for the 9-piece procedural rig (original pixels, same construction).
   Native sizes/pivots follow the brief's table. Output: ../parts/*.png (native size, no scaling) + ../art/parts-sheet.png.
   Run:  python3 make_parts.py        (needs Pillow)"""
import os, json
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, '..', 'parts', 'ranger')
os.makedirs(OUT, exist_ok=True)

def C(h, a=255):
    h = h.lstrip('#'); return (int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16), a)

# palette (same family as the reference: maroon hair, mustard coat, brown pouch/back, teal sleeves, navy legs, dark gun)
OUTL = C('1b1418'); HAIR = C('5c2a24'); HAIR_D = C('3d1814'); HAIR_L = C('8a4434')
SKIN = C('f4c99d'); SKIN_D = C('d9a47a')
MUST = C('f2a33a'); MUST_D = C('c97d1f'); MUST_DD = C('9a5f18'); MUST_L = C('ffc766')
BRN = C('6e4026'); BRN_D = C('4a2a18'); BRN_L = C('8c5634')
TEAL = C('3b9a9c'); TEAL_D = C('2b7378'); TEAL_L = C('63c2bf')
NAVY = C('2c3347'); NAVY_D = C('1e2331'); NAVY_L = C('3f4862')
BOOT = C('14121a'); BOOT_L = C('2b2733'); SOLE = C('0b0a0f')
GUN = C('2d2733'); GUN_D = C('1b1720'); GUN_L = C('4a4256'); GUN_W = C('8c8aa0'); RUST = C('9a5a2a')
EYE = C('1b1418'); EYE_W = C('ffffff'); T = (0, 0, 0, 0)

meta = {}

def new(w, h): im = Image.new('RGBA', (w, h), T); return im, ImageDraw.Draw(im)
def save(name, im, pivot, **kw):
    im.save(os.path.join(OUT, name + '.png')); meta[name] = dict(w=im.width, h=im.height, px=pivot[0], py=pivot[1], **kw)
def px(d, pts, c):
    for x, y in pts: d.point((x, y), fill=c)
def rect(d, x0, y0, x1, y1, c): d.rectangle([x0, y0, x1, y1], fill=c)
def ell(d, x0, y0, x1, y1, c): d.ellipse([x0, y0, x1, y1], fill=c)
def poly(d, pts, c): d.polygon(pts, fill=c)
def line(d, x0, y0, x1, y1, c, w=1):
    d.line([x0, y0, x1, y1], fill=c, width=w)

# --------------------------------------------------------------------------- 1/9 far arm (hand_inner) 29x12 pivot (3,3), 2 frames
def far_arm(fist):
    im, d = new(29, 12)
    rect(d, 0, 1, 12, 6, TEAL_D); rect(d, 0, 1, 12, 2, TEAL)           # sleeve (darker = far side)
    rect(d, 13, 1, 15, 6, MUST_D)                                       # cuff
    rect(d, 16, 2, 22 if not fist else 20, 6 if not fist else 7, SKIN_D)
    if fist: rect(d, 16, 3, 20, 7, SKIN_D); px(d, [(18, 4), (19, 4)], BRN_D)
    else: px(d, [(23, 3), (23, 4)], SKIN_D)
    rect(d, 0, 6, 12, 6, NAVY_D)                                        # underside shade
    return im
save('hand_inner_0', far_arm(False), (3, 3)); save('hand_inner_1', far_arm(True), (3, 3))

# --------------------------------------------------------------------------- 2/9 coat back 25x26 pivot (15,23)
im, d = new(25, 26)
poly(d, [(8, 0), (17, 0), (21, 12), (19, 21), (6, 21), (4, 12)], BRN)
poly(d, [(8, 0), (12, 0), (11, 21), (6, 21), (4, 12)], BRN_L)           # lit side
for y in (5, 10, 15): line(d, 5 + y // 5, y, 19 - y // 8, y, BRN_D)    # fold lines
rect(d, 5, 18, 20, 21, BRN_D); px(d, [(7, 19), (11, 20), (15, 19), (18, 20)], BRN)
rect(d, 8, 0, 17, 1, MUST_DD)                                           # collar edge peeks mustard
save('jacket_back', im, (15, 23))

# --------------------------------------------------------------------------- 4/9 torso 19x19 pivot (9,19) x14 frames (chest strap rotates with aim)
import math
for i in range(14):
    im, d = new(19, 19)
    poly(d, [(5, 0), (14, 0), (15, 18), (4, 18)], TEAL_D)
    rect(d, 5, 0, 9, 18, TEAL); rect(d, 4, 15, 15, 18, NAVY)           # shirt + belt line
    ang = math.radians(-32 + i * (64 / 13))                              # strap sweeps -32 -> +32 degrees across the 14 frames
    cx, cy = 9.5, 9
    ox, oy = math.cos(ang) * 11, math.sin(ang) * 11
    # diagonal strap (leather) with a bright stitch; keep inside the torso silhouette
    for t_ in range(-12, 13):
        x = int(round(cx + math.cos(ang) * t_ * 0.9)); y = int(round(cy + math.sin(ang) * t_ * 0.9 + (t_ * 0.45)))
        if 5 <= x <= 14 and 0 <= y <= 17: d.point((x, y), fill=BRN_D); d.point((x, min(17, y + 1)), fill=BRN)
    rect(d, 8, 8 + (i - 7) // 3, 10, 10 + (i - 7) // 3, MUST)           # buckle
    px(d, [(9, 9 + (i - 7) // 3)], MUST_L)
    save('body_%02d' % i, im, (9, 19))

# --------------------------------------------------------------------------- 5/9 hood 16x16 pivot (8,8)
im, d = new(16, 16)
ell(d, 3, 5, 12, 14, TEAL_D); ell(d, 4, 5, 10, 11, TEAL); px(d, [(5, 6), (6, 6)], TEAL_L)
save('hoodie', im, (8, 8))

# --------------------------------------------------------------------------- 6/9 coat front 20x19 pivot (10,19) — MUSTARD dominates (closes gap 1)
im, d = new(20, 19)
poly(d, [(5, 0), (14, 0), (16, 11), (15, 16), (5, 16), (4, 11)], MUST)
poly(d, [(5, 0), (9, 0), (8, 16), (5, 16), (4, 11)], MUST_L)             # lit left half
rect(d, 9, 0, 9, 16, MUST_D)                                             # centre seam / open placket
rect(d, 4, 8, 15, 9, BRN_D)                                             # belt
rect(d, 8, 7, 10, 10, MUST_L); px(d, [(9, 8), (9, 9)], MUST_DD)       # buckle
rect(d, 10, 10, 14, 14, BRN); rect(d, 10, 10, 14, 11, BRN_D); px(d, [(11, 13), (12, 13)], MUST_DD)   # pouch with flap
rect(d, 5, 15, 15, 16, MUST_DD)                                          # hem
px(d, [(6, 13), (7, 14), (6, 4), (7, 3)], MUST_D)
save('jacket_front', im, (10, 19))

# --------------------------------------------------------------------------- 7/9 head 31x18 pivot (16,15): 4 aim bands + separate eye sprites (open / blink)
# face sits HIGH in the sprite (rows 2-9) so the gun's cheek weld lands on the jaw, not over the mouth
FACE_Y = {0: 4, 1: 1, 2: 0, 3: -1}      # vertical face offset per aim band (band 0 = looking down -> face drops, hair top shows)
def head(band):
    im, d = new(31, 18)
    fy = FACE_Y[band]
    # hair: back-of-head cap + top, drawn big; ponytail comes from the nape tie in code
    ell(d, 2, 0 + (2 if band == 0 else 0), 23, 12 + fy, HAIR)
    ell(d, 5, 0, 21, 5, HAIR_L)                                          # top highlight
    ell(d, 2, 5, 13, 13 + fy, HAIR_D); px(d, [(9, 2), (10, 1), (13, 1)], C('b5604a'))                                    # shaded back
    # neck (rows run to the pivot so the hood/collar meets it)
    rect(d, 15, 9 + fy, 20, 17, SKIN_D)
    # face: forehead -> cheek -> jaw, nose, mouth
    rect(d, 17, 3 + fy, 25, 9 + fy, SKIN)
    rect(d, 17, 8 + fy, 24, 10 + fy, SKIN)                               # lower face
    rect(d, 16, 4 + fy, 17, 9 + fy, SKIN_D)                              # shadow where hair meets face
    px(d, [(26, 6 + fy), (26, 7 + fy)] if band < 3 else [(26, 5 + fy)], SKIN)   # nose
    px(d, [(25, 8 + fy)] if band < 3 else [], SKIN_D)
    rect(d, 21, 9 + fy, 24, 9 + fy, SKIN_D)                              # mouth line
    rect(d, 18, 10 + fy, 23, 11 + fy, SKIN_D)                            # jaw / chin shade
    if band >= 2: rect(d, 18, 11 + fy, 24, 12 + fy, SKIN_D)              # chin lifts into view looking up
    # fringe swept across the forehead + a loose strand by the cheek
    poly(d, [(10, 1), (23, 2 + max(0, fy - 1)), (26, 4 + fy), (22, 5 + fy), (17, 4 + fy), (12, 6)], HAIR)
    poly(d, [(12, 1), (22, 2 + max(0, fy - 1)), (24, 3 + fy), (19, 3 + fy)], HAIR_L)
    px(d, [(16, 8 + fy), (16, 9 + fy), (15, 10 + fy)], HAIR)
    return im
for b_ in range(4): save('head_%d' % b_, head(b_), (16, 15))

def eyes(band, blink):
    im, d = new(31, 18)
    ey = 5 + FACE_Y[band]
    if blink: rect(d, 21, ey + 1, 24, ey + 1, EYE)
    else:
        rect(d, 21, ey, 24, ey + 1, EYE_W); rect(d, 22, ey, 24, ey + 1, EYE); px(d, [(22, ey)], C('7a4bff'))   # dark iris + violet glint
        rect(d, 21, ey - 1, 24, ey - 1, HAIR_D)                          # brow
    return im
names = {0: 'eyes_down', 1: 'eyes_mid', 2: 'eyes_mid_up', 3: 'eyes_up'}
for b_ in range(4):
    for bl in (0, 1): save('%s_%d' % (names[b_], bl), eyes(b_, bl), (16, 15))

# --------------------------------------------------------------------------- 8/9 gun (rail gun) 45x15 pivot (0,7)
im, d = new(45, 15)
rect(d, 0, 4, 9, 10, GUN_L); rect(d, 0, 4, 9, 5, GUN)                  # stock
rect(d, 9, 3, 30, 9, GUN); rect(d, 9, 3, 30, 4, GUN_L); rect(d, 9, 8, 30, 9, GUN_D)   # receiver
rect(d, 15, 9, 19, 14, GUN_D); rect(d, 15, 9, 16, 14, GUN)             # grip
rect(d, 21, 9, 25, 13, GUN_D)                                           # magazine
rect(d, 30, 4, 39, 8, GUN_D); rect(d, 30, 4, 39, 5, GUN)                # perforated barrel shroud
for x in range(31, 39, 2): px(d, [(x, 6)], GUN_W)
rect(d, 39, 3, 43, 9, GUN_L); rect(d, 43, 5, 44, 8, GUN_D)              # muzzle brake
px(d, [(11, 5), (12, 5), (26, 5)], GUN_W); rect(d, 24, 2, 28, 2, RUST); px(d, [(8, 8), (9, 8)], RUST)
rect(d, 3, 3, 7, 3, GUN_D)                                              # cheek rest
save('gun', im, (0, 7))

# --------------------------------------------------------------------------- 9/9 near arm 19x12 pivot (3,3), 3 segment frames (0 shoulder, 1 mid, 2 forearm+hand)
def near_arm(kind):
    im, d = new(19, 12)
    if kind == 0:                                                        # upper sleeve (front-most, drawn at aim*1.2)
        rect(d, 0, 2, 8, 5, TEAL); rect(d, 0, 2, 8, 2, TEAL_L); rect(d, 0, 5, 8, 5, TEAL_D); rect(d, 0, 1, 2, 5, MUST_D)
    elif kind == 1:                                                      # elbow sleeve
        rect(d, 0, 2, 12, 5, TEAL); rect(d, 0, 2, 12, 2, TEAL_L); rect(d, 0, 5, 12, 5, TEAL_D)
    else:                                                                # forearm + cuff + hand (gripping the foregrip)
        rect(d, 0, 2, 11, 5, TEAL); rect(d, 0, 2, 11, 2, TEAL_L); rect(d, 0, 5, 11, 5, TEAL_D)
        rect(d, 12, 2, 13, 5, MUST_D); rect(d, 14, 2, 18, 5, SKIN); rect(d, 14, 2, 18, 2, SKIN_D); px(d, [(17, 4), (18, 4)], SKIN_D)
    return im
for k in range(3): save('hand_outer_%d' % k, near_arm(k), (3, 3))

# --------------------------------------------------------------------------- 3/9 legs (froessell: animated in code) — thigh, shin, boot
LEG = C('3a4562'); LEG_L = C('55638a'); LEG_D = C('262d44')
im, d = new(5, 10); rect(d, 0, 0, 4, 9, LEG); rect(d, 0, 0, 1, 9, LEG_L); rect(d, 4, 0, 4, 9, LEG_D); save('leg_thigh', im, (2, 1))
im, d = new(5, 10); rect(d, 0, 0, 4, 9, LEG); rect(d, 1, 0, 1, 9, LEG_L); rect(d, 4, 0, 4, 9, LEG_D); rect(d, 0, 6, 4, 9, BOOT_L); rect(d, 4, 6, 4, 9, BOOT); save('leg_shin', im, (2, 1))
im, d = new(7, 4); rect(d, 0, 0, 4, 2, BOOT); rect(d, 0, 0, 4, 0, BOOT_L); rect(d, 4, 1, 6, 2, BOOT); rect(d, 0, 3, 6, 3, SOLE); px(d, [(5, 1)], BOOT_L); px(d, [(1, 1)], BOOT_L); save('leg_boot', im, (2, 2))

# --------------------------------------------------------------------------- ponytail tip tuft (the chain itself is code-drawn as ONE tapered shape)
im, d = new(5, 5); ell(d, 0, 0, 4, 4, HAIR_D); px(d, [(1, 1)], HAIR); save('hair_tuft', im, (2, 2))

json.dump(meta, open(os.path.join(OUT, 'parts.json'), 'w'), indent=1)

# --------------------------------------------------------------------------- layout sheet (upscaled x4 for review) — same idea as the reference pieces layout
names_ = sorted(meta)
S = 4; pad = 6
cols = 8
cw = max(m['w'] for m in meta.values()) * S + pad
ch = max(m['h'] for m in meta.values()) * S + pad
rows = (len(names_) + cols - 1) // cols
sheet = Image.new('RGBA', (cols * cw, rows * ch), C('3a3d3a'))
for i, n in enumerate(names_):
    im = Image.open(os.path.join(OUT, n + '.png')).resize((meta[n]['w'] * S, meta[n]['h'] * S), Image.NEAREST)
    sheet.alpha_composite(im, ((i % cols) * cw + pad // 2, (i // cols) * ch + pad // 2))
sheet.save(os.path.join(HERE, 'parts-sheet-ranger.png'))
print(len(meta), 'parts ->', OUT)
