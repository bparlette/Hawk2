#!/usr/bin/env python3
"""Three NEW HEROES drawn for the same 9-piece rig: CAPY-BLAST (capybara + minigun), MECHA-PAWS (cat in mech armour + gatling),
CHONK-1 (raccoon + bazooka). Same native sizes / pivots as the ranger (so the rig code is untouched). All pixels are original, drawn here.
Output: ../parts/<id>/*.png + parts.json, ../art/parts-sheet-<id>.png.   Run: python3 make_fighters.py"""
import os, json, math
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
def C(h, a=255):
    h = h.lstrip('#'); return (int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16), a)
T = (0, 0, 0, 0); BLK = C('15121a'); WHT = C('f2f2f0'); EYE = C('15121a')

def new(w, h): im = Image.new('RGBA', (w, h), T); return im, ImageDraw.Draw(im)
def rect(d, x0, y0, x1, y1, c): d.rectangle([x0, y0, x1, y1], fill=c)
def ell(d, x0, y0, x1, y1, c): d.ellipse([x0, y0, x1, y1], fill=c)
def poly(d, pts, c): d.polygon(pts, fill=c)
def px(d, pts, c):
    for p in pts: d.point(p, fill=c)
def line(d, x0, y0, x1, y1, c, w=1): d.line([x0, y0, x1, y1], fill=c, width=w)

SPEC = {
 'capy': dict(name='CAPY-BLAST', fur=C('a87a44'), fur_d=C('7d5a30'), fur_l=C('caa066'), belly=C('d8b078'), nose=C('2a1a14'),
              armor=C('2f3b34'), armor_d=C('1f2924'), armor_l=C('4a5c50'), accent=C('d83a3a'), accent_d=C('9a2424'), trim=C('e8c34a'),
              pants=C('3a3f48'), pants_l=C('55606e'), pants_d=C('262a32'), gun='mini', ear='round'),
 'paws': dict(name='MECHA-PAWS', fur=C('8f95a0'), fur_d=C('6a707c'), fur_l=C('b8bec8'), belly=C('e0e4ea'), nose=C('e89aa8'),
              armor=C('6f7f4a'), armor_d=C('4a5632'), armor_l=C('93a566'), accent=C('f2d34a'), accent_d=C('b8962a'), trim=C('2a2f22'),
              pants=C('6f7f4a'), pants_l=C('93a566'), pants_d=C('4a5632'), gun='gatling', ear='point'),
 'chonk': dict(name='CHONK-1', fur=C('8a8f96'), fur_d=C('5f646c'), fur_l=C('b4b9c0'), belly=C('e6e6ea'), nose=C('15121a'),
               armor=C('5a626c'), armor_d=C('3a4048'), armor_l=C('7a8490'), accent=C('3ad07a'), accent_d=C('1f8a50'), trim=C('2a4a38'),
               pants=C('3a4048'), pants_l=C('5a626c'), pants_d=C('262b30'), gun='bazooka', ear='round'),
}
FY = {0: 4, 1: 1, 2: 0, 3: -1}            # face vertical offset per aim band (band 0 = looking down)

def build(cid, s):
    out = os.path.join(HERE, '..', 'parts', cid); os.makedirs(out, exist_ok=True); meta = {}
    def save(name, im, pivot): im.save(os.path.join(out, name + '.png')); meta[name] = dict(w=im.width, h=im.height, px=pivot[0], py=pivot[1])
    fur, fur_d, fur_l, belly, armor, armor_d, armor_l, acc, acc_d, trim = s['fur'], s['fur_d'], s['fur_l'], s['belly'], s['armor'], s['armor_d'], s['armor_l'], s['accent'], s['accent_d'], s['trim']

    # ---- 1 far arm (fur arm + armour cuff + paw), 29x12 pivot (3,3)
    for fist in (0, 1):
        im, d = new(29, 12)
        rect(d, 0, 2, 12, 6, armor_d); rect(d, 0, 2, 12, 2, armor); rect(d, 13, 1, 16, 7, BLK)
        rect(d, 17, 2, 22 if not fist else 20, 6, fur_d); px(d, [(23, 3), (23, 4)] if not fist else [], fur_d); px(d, [(20, 3), (21, 3)] if not fist else [], BLK)
        save('hand_inner_%d' % fist, im, (3, 3))

    # ---- 2 back pack (jacket_back) 25x26 pivot (15,23)
    im, d = new(25, 26)
    poly(d, [(8, 0), (18, 0), (22, 12), (20, 21), (6, 21), (4, 12)], armor_d)
    poly(d, [(8, 0), (12, 0), (11, 21), (6, 21), (4, 12)], armor)
    rect(d, 6, 17, 20, 21, armor_d); rect(d, 8, 0, 17, 1, trim)
    if cid == 'capy': rect(d, 9, 8, 17, 13, C('7a4a28')); rect(d, 9, 8, 17, 9, C('a8683a')); px(d, [(11, 11), (13, 11), (15, 11)], s['trim'])   # ammo pouch
    if cid == 'paws': rect(d, 7, 12, 9, 22, C('55606e')); rect(d, 15, 12, 17, 22, C('55606e')); px(d, [(8, 22), (16, 22)], acc)             # twin exhausts
    if cid == 'chonk': rect(d, 7, 6, 19, 11, armor_l); rect(d, 7, 6, 19, 6, armor); px(d, [(9, 8), (12, 8), (15, 8), (18, 8)], acc)         # tubes / rockets
    save('jacket_back', im, (15, 23))

    # ---- 4 torso x14 (armour vest + diagonal strap, indexed by aim)
    for i in range(14):
        im, d = new(19, 19)
        poly(d, [(5, 0), (14, 0), (15, 18), (4, 18)], armor_d); rect(d, 5, 0, 9, 18, armor); rect(d, 4, 15, 15, 18, s['pants_d'])
        ang = math.radians(-32 + i * (64 / 13)); cx, cy = 9.5, 9
        for t_ in range(-12, 13):
            x = int(round(cx + math.cos(ang) * t_ * 0.9)); y = int(round(cy + math.sin(ang) * t_ * 0.9 + (t_ * 0.45)))
            if 5 <= x <= 14 and 0 <= y <= 17: d.point((x, y), fill=BLK); d.point((x, min(17, y + 1)), fill=trim)
        rect(d, 8, 8 + (i - 7) // 3, 10, 10 + (i - 7) // 3, acc); px(d, [(9, 9 + (i - 7) // 3)], acc_d)
        save('body_%02d' % i, im, (9, 19))

    # ---- 5 neck ruff (hoodie slot) 16x16 pivot (8,8)
    im, d = new(16, 16); ell(d, 3, 5, 12, 14, fur_d); ell(d, 4, 5, 10, 11, fur); px(d, [(5, 6), (6, 6), (5, 8)], fur_l)
    save('hoodie', im, (8, 8))

    # ---- 6 chest front (jacket_front) 20x19 pivot (10,19): belly fur + armour; the lead colour sits on the torso front
    im, d = new(20, 19)
    poly(d, [(5, 0), (14, 0), (16, 11), (15, 16), (5, 16), (4, 11)], armor); poly(d, [(5, 0), (9, 0), (8, 16), (5, 16), (4, 11)], armor_l)
    rect(d, 9, 0, 11, 16, belly); rect(d, 9, 0, 9, 16, fur_l)                       # belly fur through the open vest
    rect(d, 4, 8, 15, 9, BLK); rect(d, 8, 7, 10, 10, acc); px(d, [(9, 8)], acc_d)      # belt + buckle
    if cid == 'capy': px(d, [(6, 3), (7, 5), (6, 7), (13, 3), (12, 5), (13, 7)], s['trim'])        # brass studs
    if cid == 'paws': rect(d, 5, 0, 7, 5, armor_d); rect(d, 12, 0, 14, 5, armor_d); px(d, [(6, 12), (13, 12)], acc)   # shoulder plates / lights
    if cid == 'chonk': rect(d, 11, 11, 14, 14, armor_d); rect(d, 11, 11, 14, 11, armor_l)                              # pouch
    rect(d, 5, 15, 15, 16, armor_d)
    save('jacket_front', im, (10, 19))

    # ---- 7 head x4 aim bands + 4 eye sets (open / blink); animal faces right
    for b in range(4):
        im, d = new(31, 18); fy = FY[b]
        # skull + ears
        ell(d, 5, 1 + (2 if b == 0 else 0), 23, 12 + fy, fur); ell(d, 6, 1, 20, 6, fur_l); ell(d, 4, 6, 14, 13 + fy, fur_d)
        if s['ear'] == 'point':
            poly(d, [(7, 4), (9, -1 if False else 0), (13, 3)], fur_d); poly(d, [(8, 4), (9, 1), (12, 3)], s['nose'])
            poly(d, [(14, 3), (17, 0), (19, 4)], fur_d); poly(d, [(15, 3), (17, 1), (18, 3)], s['nose'])
        else:
            ell(d, 8, 0, 12, 4, fur_d); px(d, [(9, 1), (10, 1)], fur)
            ell(d, 15, 0, 19, 4, fur_d) if cid == 'chonk' else None
        # snout: capy long boxy, cat short, raccoon pointed
        sx = {'capy': 29, 'paws': 26, 'chonk': 28}[cid]
        rect(d, 17, 4 + fy, 24, 11 + fy, fur); rect(d, 22, 6 + fy, sx, 11 + fy, belly if cid != 'capy' else fur_l)
        rect(d, 22, 11 + fy, sx - 1, 12 + fy, fur_d)
        rect(d, sx - 2, 6 + fy, sx, 7 + fy, s['nose'])                                  # nose
        rect(d, 21, 10 + fy, sx - 3, 10 + fy, fur_d)                                    # mouth line
        if cid == 'paws': px(d, [(27, 8 + fy), (28, 8 + fy), (27, 10 + fy), (28, 11 + fy)], WHT); px(d, [(20, 8 + fy), (20, 6 + fy)], fur_d)   # whiskers + stripes
        if cid == 'chonk':
            rect(d, 16, 4 + fy, 25, 7 + fy, BLK); rect(d, 17, 3 + fy, 24, 3 + fy, WHT)       # bandit mask + white brow
            rect(d, 9, 1, 24, 2, s['trim']); rect(d, 17, -0 if False else 0, 22, 3, acc); px(d, [(18, 1), (19, 1)], WHT)   # goggles: strap + green lens on the brow
        if cid == 'capy':
            rect(d, 6, 3 + max(0, fy - 1), 24, 4 + max(0, fy - 1), s['accent']); rect(d, 6, 4 + max(0, fy - 1), 24, 4 + max(0, fy - 1), s['accent_d'])
            rect(d, 4, 3, 7, 6, s['accent']); px(d, [(5, 4)], s['accent_d'])             # knot of the red headband
        rect(d, 15, 9 + fy, 20, 17, fur_d)                                               # neck
        save('head_%d' % b, im, (16, 15))
    names = {0: 'eyes_down', 1: 'eyes_mid', 2: 'eyes_mid_up', 3: 'eyes_up'}
    for b in range(4):
        for bl in (0, 1):
            im, d = new(31, 18); ey = 5 + FY[b]
            if cid == 'chonk': ey = 5 + FY[b]
            if bl: rect(d, 21, ey + 1, 24, ey + 1, EYE if cid != 'chonk' else WHT)
            elif cid == 'paws': rect(d, 21, ey, 24, ey + 1, C('f2d34a')); rect(d, 22, ey, 23, ey + 1, EYE); px(d, [(21, ey)], WHT)    # slit-pupil gold eye
            elif cid == 'chonk': rect(d, 21, ey, 24, ey + 1, WHT); rect(d, 23, ey, 24, ey + 1, EYE)                                 # white eye in the mask
            else: rect(d, 21, ey, 24, ey + 1, WHT); rect(d, 22, ey, 24, ey + 1, EYE); px(d, [(22, ey)], C('7a4bff')); rect(d, 21, ey - 1, 24, ey - 1, fur_d)
            save('%s_%d' % (names[b], bl), im, (16, 15))

    # ---- 8 gun 45x15 pivot (0,7)
    im, d = new(45, 15); G, GD, GL, GW = C('2d2733'), C('1b1720'), C('4a4256'), C('8c8aa0')
    if s['gun'] == 'mini':           # Capy-Blast minigun: stock, receiver, fat 6-barrel cluster, orange glow tip
        rect(d, 0, 4, 9, 10, GL); rect(d, 0, 4, 9, 5, G); rect(d, 9, 3, 24, 10, G); rect(d, 9, 3, 24, 4, GL); rect(d, 9, 9, 24, 10, GD)
        rect(d, 15, 10, 19, 14, GD); rect(d, 15, 10, 16, 14, G); rect(d, 21, 10, 26, 14, C('6a5a2a')); rect(d, 21, 10, 26, 10, C('a8903a'))      # grip + brass ammo box
        rect(d, 24, 2, 38, 10, GD)
        for y in (3, 5, 7, 9): rect(d, 24, y, 38, y, GL)
        rect(d, 36, 2, 40, 10, G); rect(d, 40, 3, 44, 9, GD); px(d, [(44, 4), (44, 6), (44, 8)], C('ff7a2a')); px(d, [(12, 5), (13, 5)], GW)
    elif s['gun'] == 'gatling':      # Mecha-Paws gatling: drum, shroud, spinning barrel ring
        rect(d, 0, 5, 8, 10, GL); rect(d, 0, 5, 8, 5, G); rect(d, 8, 3, 28, 10, G); rect(d, 8, 3, 28, 4, GL); rect(d, 8, 9, 28, 10, GD)
        ell(d, 11, 9, 22, 14, C('55606e')); ell(d, 13, 10, 20, 13, GD); px(d, [(16, 11)], GW)                                                      # ammo drum
        rect(d, 15, 9, 19, 13, GD); rect(d, 28, 4, 38, 9, GD); rect(d, 28, 4, 38, 4, GW)
        for x in (30, 33, 36): rect(d, x, 3, x, 10, GL)
        rect(d, 38, 3, 44, 10, G); rect(d, 42, 4, 44, 9, GD); px(d, [(24, 2), (25, 2), (26, 2)], C('f2d34a')); px(d, [(10, 6), (11, 6)], GW)
    else:                            # Chonk-1 bazooka: long green launcher tube, rocket nose, sight
        rect(d, 0, 4, 8, 10, GL); rect(d, 0, 4, 8, 5, G); rect(d, 8, 3, 36, 9, C('3d6a3a')); rect(d, 8, 3, 36, 4, C('5a9a55')); rect(d, 8, 8, 36, 9, C('27442a'))
        rect(d, 15, 9, 19, 14, GD); rect(d, 15, 9, 16, 14, G); rect(d, 36, 2, 40, 10, C('27442a')); rect(d, 40, 3, 44, 9, C('d8d8d4')); rect(d, 43, 4, 44, 8, C('e84a3a'))
        rect(d, 22, 1, 26, 2, GL); px(d, [(24, 0)], GW); rect(d, 28, 4, 30, 8, C('55a050')); px(d, [(10, 5), (11, 5)], GW)
    save('gun', im, (0, 7))

    # ---- 9 near arm x3: ARMOUR sleeves (so the arm separates from the fur head/body) + fur paw at the gun
    for k in range(3):
        im, d = new(19, 12)
        if k == 0: rect(d, 0, 2, 8, 5, armor); rect(d, 0, 2, 8, 2, armor_l); rect(d, 0, 5, 8, 5, armor_d); rect(d, 0, 1, 2, 5, acc_d)
        elif k == 1: rect(d, 0, 2, 12, 5, armor); rect(d, 0, 2, 12, 2, armor_l); rect(d, 0, 5, 12, 5, armor_d)
        else:
            rect(d, 0, 2, 11, 5, armor); rect(d, 0, 2, 11, 2, armor_l); rect(d, 0, 5, 11, 5, armor_d); rect(d, 12, 1, 14, 6, BLK)
            rect(d, 15, 2, 18, 5, fur_l); rect(d, 15, 5, 18, 5, fur_d); px(d, [(18, 2), (18, 4)], BLK)
        save('hand_outer_%d' % k, im, (3, 3))

    # ---- 3 legs: pants/fur legs + boots (procedural in code)
    P, PL, PD = s['pants'], s['pants_l'], s['pants_d']
    im, d = new(5, 10); rect(d, 0, 0, 4, 9, P); rect(d, 0, 0, 1, 9, PL); rect(d, 4, 0, 4, 9, PD); save('leg_thigh', im, (2, 1))
    im, d = new(5, 10); rect(d, 0, 0, 4, 9, P); rect(d, 1, 0, 1, 9, PL); rect(d, 4, 0, 4, 9, PD); rect(d, 0, 6, 4, 9, C('2b2733')); rect(d, 4, 6, 4, 9, BLK); save('leg_shin', im, (2, 1))
    im, d = new(7, 4); rect(d, 0, 0, 4, 2, BLK); rect(d, 0, 0, 4, 0, C('2b2733')); rect(d, 4, 1, 6, 2, BLK); rect(d, 0, 3, 6, 3, C('0b0a0f')); px(d, [(5, 1), (1, 1)], C('2b2733')); save('leg_boot', im, (2, 2))
    im, d = new(5, 5); ell(d, 0, 0, 4, 4, fur_d); px(d, [(1, 1)], fur); save('hair_tuft', im, (2, 2))

    json.dump(meta, open(os.path.join(out, 'parts.json'), 'w'), indent=1)
    # review sheet
    names_ = sorted(meta); S = 4; pad = 6; cols = 8
    cw = max(m['w'] for m in meta.values()) * S + pad; ch = max(m['h'] for m in meta.values()) * S + pad; rows = (len(names_) + cols - 1) // cols
    sheet = Image.new('RGBA', (cols * cw, rows * ch), C('3a3d3a'))
    for i, n in enumerate(names_):
        sheet.alpha_composite(Image.open(os.path.join(out, n + '.png')).resize((meta[n]['w'] * S, meta[n]['h'] * S), Image.NEAREST), ((i % cols) * cw + pad // 2, (i // cols) * ch + pad // 2))
    sheet.save(os.path.join(HERE, 'parts-sheet-%s.png' % cid)); return len(meta)

if __name__ == '__main__':
    for cid, s in SPEC.items(): print(cid, s['name'], build(cid, s), 'parts')
