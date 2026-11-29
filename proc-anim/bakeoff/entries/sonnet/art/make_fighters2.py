#!/usr/bin/env python3
"""Six more heroes for the same 9-piece rig: PUNK-ROO (kangaroo + sawn-off shotgun), CYBER-OSTEON (skeleton + plasma cannon),
SHARK-JAW (shark + belt-fed chain-gun), GLITCH-BOT (robot + ray gun), PATIENT-ZERO (gas-masked mutant + toxin launcher), RONIN-FOX (fox samurai + plasma carbine).
Identical native sizes/pivots as every other fighter; all pixels original. Output ../parts/<id>/ + ../art/parts-sheet-<id>.png.  Run: python3 make_fighters2.py"""
import os, json, math
from PIL import Image
from make_fighters import C, T, BLK, WHT, new, rect, ell, poly, px, line, FY, HERE

SPEC = {
 'roo':   dict(name='PUNK-ROO', skin=C('c88a4a'), skin_d=C('9a6630'), skin_l=C('e8b070'), belly=C('f0d0a0'), armor=C('2a2830'), armor_d=C('18161c'), armor_l=C('4a4656'),
               accent=C('ff4fa8'), accent_d=C('b02a72'), trim=C('c8c8d0'), pants=C('3a3640'), pants_l=C('565266'), pants_d=C('24222a'), hand=C('c88a4a')),
 'bones': dict(name='CYBER-OSTEON', skin=C('e8e4d0'), skin_d=C('b0ac94'), skin_l=C('fffff0'), belly=C('d8d4be'), armor=C('1e3a44'), armor_d=C('10222a'), armor_l=C('2e5a6a'),
               accent=C('3affe6'), accent_d=C('18a898'), trim=C('8a9aa4'), pants=C('26343c'), pants_l=C('3e5460'), pants_d=C('141e24'), hand=C('e8e4d0')),
 'shark': dict(name='SHARK-JAW', skin=C('6a8aa8'), skin_d=C('4a627a'), skin_l=C('9ab8d0'), belly=C('e8f0f4'), armor=C('1c1c24'), armor_d=C('0e0e14'), armor_l=C('383844'),
               accent=C('ff2a2a'), accent_d=C('a01414'), trim=C('e8e4d0'), pants=C('2a3444'), pants_l=C('46566e'), pants_d=C('18202c'), hand=C('6a8aa8')),
 'glitch':dict(name='GLITCH-BOT', skin=C('9ab0c4'), skin_d=C('5a6e82'), skin_l=C('d0e0f0'), belly=C('b8cadc'), armor=C('6a7e92'), armor_d=C('3e4e5e'), armor_l=C('94a8bc'),
               accent=C('38e8ff'), accent_d=C('1a98b0'), trim=C('e8483a'), pants=C('4a5a6a'), pants_l=C('6a7e92'), pants_d=C('2c3844'), hand=C('d0e0f0')),
 'zero':  dict(name='PATIENT-ZERO', skin=C('7ac24a'), skin_d=C('4e8a2a'), skin_l=C('b4e87a'), belly=C('d4f0a0'), armor=C('3a2a4a'), armor_d=C('221630'), armor_l=C('5a4270'),
               accent=C('b6ff2a'), accent_d=C('6aa818'), trim=C('d8d4c0'), pants=C('2e2438'), pants_l=C('4a3c5c'), pants_d=C('1a1424'), hand=C('7ac24a')),
 'fox':   dict(name='RONIN-FOX', skin=C('e8782a'), skin_d=C('b8561a'), skin_l=C('ffa058'), belly=C('f8ecd8'), armor=C('7a1f2a'), armor_d=C('4a0f18'), armor_l=C('a8384a'),
               accent=C('e8c34a'), accent_d=C('a8862a'), trim=C('1b1418'), pants=C('2a2030'), pants_l=C('463858'), pants_d=C('18121e'), hand=C('1b1418')),
}
EYE = C('15121a')

def build(cid, s):
    out = os.path.join(HERE, '..', 'parts', cid); os.makedirs(out, exist_ok=True); meta = {}
    def save(name, im, pivot): im.save(os.path.join(out, name + '.png')); meta[name] = dict(w=im.width, h=im.height, px=pivot[0], py=pivot[1])
    sk, skd, skl, bel = s['skin'], s['skin_d'], s['skin_l'], s['belly']; ar, ard, arl, ac, acd, tr = s['armor'], s['armor_d'], s['armor_l'], s['accent'], s['accent_d'], s['trim']; hand = s['hand']

    for fist in (0, 1):                                                   # far arm
        im, d = new(29, 12); rect(d, 0, 2, 12, 6, ard); rect(d, 0, 2, 12, 2, ar); rect(d, 13, 1, 16, 7, BLK)
        rect(d, 17, 2, 22 if not fist else 20, 6, hand); rect(d, 17, 5, 22 if not fist else 20, 6, skd if cid not in ('glitch', 'tin', 'fox') else hand); px(d, [(21, 3), (20, 3)], BLK)
        save('hand_inner_%d' % fist, im, (3, 3))

    im, d = new(25, 26)                                                   # back gear
    poly(d, [(8, 0), (18, 0), (22, 12), (20, 21), (6, 21), (4, 12)], ard); poly(d, [(8, 0), (12, 0), (11, 21), (6, 21), (4, 12)], ar); rect(d, 6, 17, 20, 21, ard)
    if cid == 'roo': px(d, [(9, 3), (12, 2), (15, 3), (18, 5), (8, 9), (19, 10)], tr); line(d, 8, 12, 19, 14, ac)                               # spiked leather
    if cid == 'bones': line(d, 12, 0, 12, 20, ac); [px(d, [(11, y), (13, y)], acd) for y in range(2, 20, 3)]                                    # glowing spine coil
    if cid == 'shark': poly(d, [(9, 0), (13, 0), (11, 8)], ac); [poly(d, [(7 + k * 4, 12), (9 + k * 4, 7), (11 + k * 4, 12)], ard) for k in range(3)]; line(d, 8, 14, 19, 14, ac)   # spiked fin-pack, red edge
    if cid == 'glitch': rect(d, 9, 4, 11, 20, C('2c3844')); rect(d, 15, 4, 17, 20, C('2c3844')); px(d, [(10, 5), (16, 5)], ac); rect(d, 12, 0, 13, -0 if False else 2, tr)   # vents
    if cid == 'zero': rect(d, 6, 4, 19, 17, C('3a6a2a')); rect(d, 6, 4, 19, 5, C('5a9a3a')); rect(d, 8, 8, 17, 15, C('9acf2a')); px(d, [(12, 11), (11, 10), (13, 10), (12, 12)], C('1a2a10')); line(d, 20, 6, 22, 18, C('6aa818')); px(d, [(22, 19), (22, 21)], C('b6ff2a'))   # toxin tank + biohazard mark + dripping hose
    if cid == 'fox': rect(d, 17, -0 if False else 0, 18, 20, C('1b1418')); poly(d, [(18, 0), (24, 2), (24, 7), (18, 8)], C('c8302a')); px(d, [(20, 4)], ac)   # sashimono banner
    save('jacket_back', im, (15, 23))

    for i in range(14):                                                   # torso x14
        im, d = new(19, 19); poly(d, [(5, 0), (14, 0), (15, 18), (4, 18)], ard); rect(d, 5, 0, 9, 18, ar); rect(d, 4, 15, 15, 18, s['pants_d'])
        ang = math.radians(-32 + i * (64 / 13)); cx, cy = 9.5, 9
        for t_ in range(-12, 13):
            x = int(round(cx + math.cos(ang) * t_ * 0.9)); y = int(round(cy + math.sin(ang) * t_ * 0.9 + (t_ * 0.45)))
            if 5 <= x <= 14 and 0 <= y <= 17: d.point((x, y), fill=BLK); d.point((x, min(17, y + 1)), fill=tr)
        rect(d, 8, 8 + (i - 7) // 3, 10, 10 + (i - 7) // 3, ac); px(d, [(9, 9 + (i - 7) // 3)], acd); save('body_%02d' % i, im, (9, 19))

    im, d = new(16, 16); ell(d, 3, 5, 12, 14, skd if cid not in ('glitch',) else ard); ell(d, 4, 5, 10, 11, sk if cid != 'glitch' else ar); px(d, [(5, 6), (6, 6)], skl)    # neck piece
    save('hoodie', im, (8, 8))

    im, d = new(20, 19)                                                   # chest front
    poly(d, [(5, 0), (14, 0), (16, 11), (15, 16), (5, 16), (4, 11)], ar); poly(d, [(5, 0), (9, 0), (8, 16), (5, 16), (4, 11)], arl)
    rect(d, 4, 8, 15, 9, BLK); rect(d, 8, 7, 10, 10, ac); px(d, [(9, 8)], acd); rect(d, 5, 15, 15, 16, ard)
    if cid == 'roo': line(d, 9, 0, 9, 15, ac); [px(d, [(6, y), (13, y)], tr) for y in (3, 6, 12)]; poly(d, [(5, 0), (8, 0), (6, 5)], ard)           # pink zip + studs
    if cid == 'bones':
        for y in (2, 5, 8, 11): rect(d, 6, y, 13, y, C('e8e4d0')); px(d, [(5, y + 1), (14, y + 1)], C('e8e4d0'))                                   # ribs
        rect(d, 9, 1, 10, 13, C('b0ac94')); px(d, [(9, 7), (10, 7)], ac)
    if cid == 'shark': [line(d, 5 + k * 3, 1, 8 + k * 3, 14, ac) for k in range(3)]; line(d, 9, 0, 9, 15, ard)                  # three red claw slashes
    if cid == 'glitch': rect(d, 7, 3, 12, 8, ard); rect(d, 8, 4, 11, 7, ac); px(d, [(9, 5)], WHT); rect(d, 6, 10, 13, 10, trim := s['trim'])        # glowing core
    if cid == 'zero':
        for y in (2, 5, 8, 11): rect(d, 6, y, 13, y, C('d8d4c0')); px(d, [(5, y + 1), (14, y + 1)], C('d8d4c0'))                  # exposed ribs
        [px(d, [(7 + k, 3 + k * 2)], ac) for k in range(5)]; [px(d, [(12 - k, 4 + k * 2)], ac) for k in range(4)]; rect(d, 9, 1, 10, 13, ac); px(d, [(9, 7)], WHT)   # glowing toxic veins
    if cid == 'fox': [rect(d, 5, y, 14, y, ard) for y in (2, 4, 6, 12)]; [px(d, [(x, 3)], ac) for x in (6, 9, 12)]; rect(d, 8, 7, 10, 10, ac)    # lamellar plates + gold
    save('jacket_front', im, (10, 19))

    sx = 27; fyb = FY
    def head(b):
        im, d = new(31, 18); fy = fyb[b]
        if cid == 'roo':
            ell(d, 6, 2 + (2 if b == 0 else 0), 23, 12 + fy, sk); ell(d, 7, 2, 20, 6, skl)
            poly(d, [(9, 6), (10, 0), (13, 0), (15, 5)], skd); poly(d, [(10, 5), (11, 1), (12, 1), (13, 5)], ac)
            poly(d, [(15, 5), (17, 0), (20, 0), (20, 5)], skd); poly(d, [(16, 4), (18, 1), (19, 1)], ac)
            [poly(d, [(8 + k * 3, 3), (9 + k * 3, -0), (10 + k * 3, 3)], ac) for k in range(5)]                                                    # pink mohawk spikes
            rect(d, 17, 5 + fy, 25, 11 + fy, sk); rect(d, 22, 7 + fy, 29, 11 + fy, bel); rect(d, 27, 7 + fy, 29, 8 + fy, BLK); rect(d, 21, 11 + fy, 28, 11 + fy, skd)
            rect(d, 20, 5 + fy, 25, 5 + fy, BLK)                                                                                                 # liner
        elif cid == 'bones':
            ell(d, 5, 1, 23, 12 + fy, sk); ell(d, 6, 1, 20, 6, skl); ell(d, 4, 6, 12, 12 + fy, skd)
            rect(d, 17, 4 + fy, 25, 11 + fy, sk); rect(d, 19, 3 + fy, 25, 9 + fy, C('0e1418')); rect(d, 26, 8 + fy, 26, 9 + fy, C('0e1418'))   # socket + nasal
            for k in range(6): px(d, [(20 + k, 11 + fy)], C('15121a') if k % 2 else WHT); px(d, [(20 + k, 12 + fy)], WHT)                          # teeth
            rect(d, 18, 12 + fy, 25, 13 + fy, skd)
        elif cid == 'shark':
            ell(d, 4, 2 + (2 if b == 0 else 0), 23, 12 + fy, sk); ell(d, 6, 2, 20, 6, skl); ell(d, 3, 6, 12, 12 + fy, skd)
            poly(d, [(7, 4), (13, 0), (15, 5)], skd); poly(d, [(10, 4), (13, 1), (13, 4)], sk)                                                    # dorsal fin on the head
            rect(d, 17, 5 + fy, 25, 11 + fy, sk); poly(d, [(22, 6 + fy), (30, 9 + fy), (29, 11 + fy), (22, 11 + fy)], sk); rect(d, 20, 10 + fy, 29, 11 + fy, bel)   # pointed snout + pale underside
            for k in range(5): poly(d, [(21 + k * 2, 11 + fy), (22 + k * 2, 13 + fy), (23 + k * 2, 11 + fy)], WHT)                                    # grin of teeth
            px(d, [(16, 6 + fy), (16, 8 + fy), (17, 10 + fy)], BLK); line(d, 21, 3 + fy, 25, 9 + fy, ac); rect(d, 29, 8 + fy, 30, 8 + fy, BLK)     # gill slits + red scar + nostril
        elif cid == 'glitch':
            rect(d, 8, 1, 24, 12 + fy, s['armor']); rect(d, 8, 1, 24, 2, arl); rect(d, 8, 11 + fy, 24, 12 + fy, ard); rect(d, 16, 4 + fy, 27, 8 + fy, C('0e1822'))
            rect(d, 11, -0 if False else 0, 11, 3, C('5a6e82')); rect(d, 10, 0, 12, 0, tr); px(d, [(9, 6), (9, 8), (9, 10)], ard); rect(d, 17, 10 + fy, 25, 10 + fy, ard)
        elif cid == 'zero':
            ell(d, 5, 1 + (2 if b == 0 else 0), 23, 12 + fy, sk); ell(d, 7, 1, 20, 5, skl); ell(d, 4, 6, 12, 12 + fy, skd)
            [px(d, [(8 + k * 2, 2 + (k % 2))], ac) for k in range(6)]; rect(d, 14, 2, 16, 4, ac)                                                   # glowing infected veins
            rect(d, 16, 3 + fy, 26, 12 + fy, C('2a2a32')); rect(d, 16, 3 + fy, 26, 4 + fy, C('3e3e48'))                                          # gas-mask hood
            ell(d, 18, 4 + fy, 24, 9 + fy, C('0e1810')); ell(d, 19, 5 + fy, 23, 8 + fy, C('3a8a1a'))                                              # round lens (lit in the eye sprite)
            rect(d, 23, 9 + fy, 30, 13 + fy, C('55555e')); rect(d, 23, 9 + fy, 30, 9 + fy, C('7a7a86')); [px(d, [(24 + k * 2, 11 + fy)], C('2a2a32')) for k in range(3)]   # filter canister
            px(d, [(16, 9 + fy), (16, 11 + fy)], C('d8d4c0'))
        elif cid == 'fox':
            ell(d, 5, 2 + (2 if b == 0 else 0), 23, 12 + fy, sk); ell(d, 6, 2, 20, 6, skl); ell(d, 4, 6, 12, 12 + fy, skd)
            poly(d, [(8, 5), (10, 0), (14, 4)], sk); poly(d, [(10, 1), (10, 0), (11, 1)], BLK); poly(d, [(14, 4), (17, 0), (20, 4)], sk); poly(d, [(16, 1), (17, 0), (18, 1)], BLK)
            rect(d, 17, 5 + fy, 24, 11 + fy, sk); rect(d, 22, 7 + fy, 28, 11 + fy, bel); rect(d, 27, 7 + fy, 28, 8 + fy, BLK); rect(d, 17, 9 + fy, 21, 11 + fy, bel); px(d, [(21, 11 + fy)], skd)
            rect(d, 6, 3, 24, 4, C('f4f4f0')); rect(d, 3, 3, 6, 6, C('f4f4f0'))                                                                    # white hachimaki + knot
        rect(d, 15, 9 + fy, 20, 17, skd if cid != 'glitch' else ard)
        save('head_%d' % b, im, (16, 15))
    for b in range(4): head(b)
    names = {0: 'eyes_down', 1: 'eyes_mid', 2: 'eyes_mid_up', 3: 'eyes_up'}
    for b in range(4):
        for bl in (0, 1):
            im, d = new(31, 18); ey = 5 + FY[b]
            if cid == 'bones': col = ac if not bl else acd; rect(d, 20, ey - 1 if False else ey, 24, ey + 1, col); px(d, [(22, ey)], WHT)
            elif cid == 'glitch': rect(d, 18, ey + (1 if bl else 0), 26, ey + 1, ac); px(d, [(24, ey)], WHT)
            elif cid == 'zero': ell(d, 19, ey - 1, 24, ey + 3, ac if not bl else acd); (px(d, [(21, ey), (22, ey)], WHT), rect(d, 20, ey + 1, 23, ey + 1, EYE)) if not bl else None
            elif cid == 'fox': rect(d, 21, ey + 1 if bl else ey, 24, ey + 1, C('f2c34a') if not bl else BLK); px(d, [(22, ey), (23, ey)] if not bl else [], BLK)
            elif cid == 'shark': (rect(d, 21, ey, 24, ey + 1, BLK), px(d, [(21, ey - 1), (22, ey - 1), (23, ey - 1)], ac)) if not bl else rect(d, 21, ey + 1, 24, ey + 1, BLK)
            else: rect(d, 21, ey + (1 if bl else 0), 24, ey + 1, WHT if not bl else EYE); px(d, [(23, ey), (24, ey)] if not bl else [], EYE)
            save('%s_%d' % (names[b], bl), im, (16, 15))

    im, d = new(45, 15); G, GD, GL, GW = C('2d2733'), C('1b1720'), C('4a4256'), C('8c8aa0')                 # guns
    if cid == 'roo':      # sawn-off double-barrel
        rect(d, 0, 4, 12, 10, C('7a4a28')); rect(d, 0, 4, 12, 5, C('a8683a')); rect(d, 12, 4, 38, 6, GD); rect(d, 12, 7, 38, 9, GD); rect(d, 12, 4, 38, 4, GL); rect(d, 12, 7, 38, 7, GL)
        rect(d, 36, 3, 42, 10, G); rect(d, 42, 4, 44, 6, BLK); rect(d, 42, 7, 44, 9, BLK); rect(d, 15, 9, 19, 14, GD); rect(d, 20, 4, 24, 9, s['accent']); px(d, [(2, 7), (4, 7)], s['accent_d'])
    elif cid == 'bones':  # plasma cannon
        rect(d, 0, 4, 9, 10, GL); rect(d, 9, 2, 30, 11, GD); rect(d, 9, 2, 30, 3, GL); rect(d, 12, 5, 28, 8, s['accent_d']); rect(d, 12, 6, 28, 7, s['accent']); rect(d, 30, 3, 44, 10, G)
        rect(d, 36, 4, 44, 9, GD); rect(d, 40, 5, 44, 8, s['accent']); px(d, [(44, 6), (44, 7)], WHT); rect(d, 15, 11, 19, 14, GD)
    elif cid == 'shark':  # belt-fed chain-gun: barrel cluster + red ammo belt draped from the feed
        rect(d, 0, 4, 9, 10, GL); rect(d, 9, 3, 26, 10, G); rect(d, 9, 3, 26, 4, GL); rect(d, 9, 9, 26, 10, GD)
        rect(d, 26, 3, 41, 10, GD)
        for y in (4, 6, 8): rect(d, 26, y, 41, y, GL)
        rect(d, 41, 3, 44, 10, s['accent']); px(d, [(44, 5), (44, 8)], WHT); rect(d, 15, 10, 19, 14, GD)
        for k in range(7): rect(d, 12 + k * 2, 11 + (k % 2), 13 + k * 2, 12 + (k % 2), s['accent'] if k % 2 else C('c8a040'))     # draped belt of shells
    elif cid == 'glitch': # ray gun
        rect(d, 0, 4, 8, 10, GL); rect(d, 8, 2, 24, 11, C('d0e0f0')); rect(d, 8, 2, 24, 3, WHT); rect(d, 8, 10, 24, 11, C('94a8bc'))
        for x in (26, 29, 32): rect(d, x, 3, x + 1, 10, s['trim'])
        rect(d, 24, 5, 36, 8, C('5a6e82')); poly(d, [(36, 2), (44, 5), (44, 8), (36, 11)], s['accent']); rect(d, 15, 11, 19, 14, GD); px(d, [(11, 5), (12, 5)], WHT)
    elif cid == 'zero':   # toxin launcher: glowing green tank, hose, wide spray nozzle
        rect(d, 0, 5, 8, 10, GL); rect(d, 8, 4, 26, 10, C('3a3a46')); rect(d, 8, 4, 26, 5, C('5a5a68')); rect(d, 8, 9, 26, 10, GD)
        ell(d, 12, 0, 24, 5, C('3a6a1a')); ell(d, 13, 1, 23, 4, s['accent']); px(d, [(16, 2), (19, 2), (21, 3)], WHT)
        line(d, 24, 4, 28, 7, C('6aa818'), 2); rect(d, 26, 5, 36, 9, C('55555e')); poly(d, [(36, 3), (44, 1), (44, 12), (36, 10)], C('2a2a32')); poly(d, [(38, 5), (44, 4), (44, 9), (38, 8)], s['accent'])
        px(d, [(44, 6), (43, 7)], WHT); rect(d, 15, 10, 19, 14, GD)
    else:                 # fox: plasma carbine
        rect(d, 0, 5, 9, 10, C('4a0f18')); rect(d, 0, 5, 9, 5, s['armor_l']); rect(d, 9, 4, 30, 9, C('7a1f2a')); rect(d, 9, 4, 30, 4, C('a8384a')); rect(d, 9, 9, 30, 9, C('4a0f18'))
        rect(d, 18, 1, 26, 3, GD); rect(d, 19, 2, 25, 2, s['accent']); rect(d, 30, 5, 44, 8, C('2e5a6a')); rect(d, 32, 6, 43, 7, C('38e8ff')); rect(d, 15, 9, 19, 14, GD); px(d, [(44, 6), (44, 7)], WHT)
    save('gun', im, (0, 7))

    for k in range(3):                                                    # near arm
        im, d = new(19, 12)
        if k == 0: rect(d, 0, 2, 8, 5, ar); rect(d, 0, 2, 8, 2, arl); rect(d, 0, 5, 8, 5, ard); rect(d, 0, 1, 2, 5, acd)
        elif k == 1: rect(d, 0, 2, 12, 5, ar); rect(d, 0, 2, 12, 2, arl); rect(d, 0, 5, 12, 5, ard)
        else: rect(d, 0, 2, 11, 5, ar); rect(d, 0, 2, 11, 2, arl); rect(d, 0, 5, 11, 5, ard); rect(d, 12, 1, 14, 6, BLK); rect(d, 15, 2, 18, 5, hand); rect(d, 15, 5, 18, 5, skd); px(d, [(18, 2), (18, 4)], BLK)
        save('hand_outer_%d' % k, im, (3, 3))

    P, PL, PD = s['pants'], s['pants_l'], s['pants_d']
    if cid == 'bones': P, PL, PD = C('e8e4d0'), C('fffff0'), C('b0ac94')        # bone legs
    im, d = new(5, 10); rect(d, 0, 0, 4, 9, P); rect(d, 0, 0, 1, 9, PL); rect(d, 4, 0, 4, 9, PD); save('leg_thigh', im, (2, 1))
    im, d = new(5, 10); rect(d, 0, 0, 4, 9, P); rect(d, 1, 0, 1, 9, PL); rect(d, 4, 0, 4, 9, PD); rect(d, 0, 6, 4, 9, C('2b2733')); rect(d, 4, 6, 4, 9, BLK); save('leg_shin', im, (2, 1))
    bc = {'roo': C('ff4fa8'), 'shark': C('2a2a34'), 'zero': C('3a3a42')}.get(cid, BLK)
    im, d = new(7, 4); rect(d, 0, 0, 4, 2, bc); rect(d, 0, 0, 4, 0, C('3a3640')); rect(d, 4, 1, 6, 2, bc); rect(d, 0, 3, 6, 3, C('0b0a0f')); px(d, [(5, 1), (1, 1)], C('3a3640')); save('leg_boot', im, (2, 2))
    im, d = new(5, 5); ell(d, 0, 0, 4, 4, skd); px(d, [(1, 1)], sk); save('hair_tuft', im, (2, 2))

    json.dump(meta, open(os.path.join(out, 'parts.json'), 'w'), indent=1)
    names_ = sorted(meta); S = 4; pad = 6; cols = 8
    cw = max(m['w'] for m in meta.values()) * S + pad; ch = max(m['h'] for m in meta.values()) * S + pad; rows = (len(names_) + cols - 1) // cols
    sheet = Image.new('RGBA', (cols * cw, rows * ch), C('3a3d3a'))
    for i, n in enumerate(names_): sheet.alpha_composite(Image.open(os.path.join(out, n + '.png')).resize((meta[n]['w'] * S, meta[n]['h'] * S), Image.NEAREST), ((i % cols) * cw + pad // 2, (i // cols) * ch + pad // 2))
    sheet.save(os.path.join(HERE, 'parts-sheet-%s.png' % cid)); return len(meta)

if __name__ == '__main__':
    for cid, s in SPEC.items(): print(cid, s['name'], build(cid, s), 'parts')
