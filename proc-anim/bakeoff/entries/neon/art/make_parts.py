#!/usr/bin/env python3
"""
Upgraded 16-bit SNES/Genesis run-and-gun pixel-art part generator for Neon's
Procedural 2D Animation Bake-Off entry.
Generates 6 original fighters on the exact 9-piece Rusted Moss / Iron Bramble rig:
  1. ranger — Original mustard-coat railgunner (closing all 4 BRIEF.md §4 gaps)
  2. capy   — CAPY-BLAST (gruff Rambo capybara, crimson bandana, heavy Vulcan MG)
  3. paws   — MECHA-PAWS (fearless tabby cat in bulky scrap-metal mech + 3-barrel Gatling)
  4. chonk  — CHONK-1 (armored raccoon, neon-green visor, flared green/orange RPG)
  5. bones  — CYBER-OSTEON (chrome-white neon skeleton, glowing purple eyes, plasma cannon)
  6. roo    — PUNK-ROO (rebel kangaroo, hot-pink mohawk, black leather vest, punk blaster)

Outputs:
  - ../parts/<fighter>/*.png           (1x native resolution pixel-art sprites)
  - ../parts/parts-sheet-<fighter>.png (6x crisp nearest-neighbor labeled sheets)
  - ../parts/parts-data.js             (base64 bundle for file:// and HTTP)
"""

import base64
import io
import json
from pathlib import Path
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parent.parent
PARTS_DIR = ROOT / "parts"
PARTS_DIR.mkdir(parents=True, exist_ok=True)

PAL = {
    ".": (0, 0, 0, 0),
    # Crisp dark ink outlines
    "k": (18, 14, 22, 255),
    "K": (10, 8, 14, 255),
    # Hair / espresso
    "h": (72, 28, 28, 255),
    "H": (44, 16, 20, 255),
    "r": (118, 52, 42, 255),
    # Skin
    "s": (248, 206, 158, 255),
    "S": (210, 154, 112, 255),
    # Eyes / whites / iris
    "w": (248, 246, 252, 255),
    "p": (156, 76, 192, 255),
    "e": (24, 14, 28, 255),
    # Mustard coat (Ranger)
    "m": (228, 154, 42, 255),
    "M": (252, 196, 78, 255),
    "o": (172, 102, 24, 255),
    "O": (122, 66, 18, 255),
    # Warm brown coat back
    "b": (112, 56, 34, 255),
    "B": (74, 36, 24, 255),
    "c": (152, 82, 46, 255),
    # Capybara & Kangaroo fur
    "f": (174, 114, 66, 255),
    "F": (214, 156, 102, 255),
    "u": (124, 76, 42, 255),
    "U": (82, 46, 26, 255),
    # Crimson bandana / danger red
    "R": (236, 48, 56, 255),
    "d": (158, 24, 36, 255),
    # Teal (Ranger)
    "t": (64, 146, 144, 255),
    "T": (108, 194, 188, 255),
    "z": (38, 94, 98, 255),
    "Z": (24, 58, 66, 255),
    # Dark slate / leather
    "v": (48, 58, 72, 255),
    "V": (28, 34, 44, 255),
    "l": (82, 98, 114, 255),
    "a": (186, 224, 218, 255),
    # Steel / chrome / weapons
    "g": (92, 102, 118, 255),
    "G": (48, 52, 66, 255),
    "i": (148, 162, 180, 255),
    "I": (204, 218, 232, 255),
    "x": (236, 248, 255, 255),
    "q": (92, 224, 246, 255),   # bright neon cyan
    # Olive military / RPG green
    "n": (76, 124, 58, 255),
    "N": (122, 174, 80, 255),
    "j": (44, 76, 36, 255),
    # Neon emerald visor (Chonk-1)
    "E": (64, 246, 126, 255),
    "y": (196, 255, 210, 255),
    # Hazard orange / flame (Mecha-Paws + Chonk RPG)
    "A": (250, 138, 32, 255),
    "W": (188, 78, 16, 255),
    # Raccoon / tabby / chrome bone greys
    "1": (156, 162, 174, 255),
    "2": (104, 110, 122, 255),
    "3": (58, 62, 74, 255),
    "4": (228, 232, 238, 255),
    "5": (246, 152, 164, 255),
    # Neon magenta / hot pink (Cyber-Osteon + Punk-Roo)
    "P": (248, 68, 178, 255),
    "Q": (176, 36, 132, 255),
    "C": (118, 248, 255, 255),
}


def from_grid(w: int, h: int, rows: list[str], ox: int = 0, oy: int = 0) -> Image.Image:
    img = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    px = img.load()
    for y, row in enumerate(rows):
        yy = oy + y
        if yy < 0 or yy >= h:
            continue
        for x, ch in enumerate(row):
            if ch == "." or ch == " ":
                continue
            xx = ox + x
            if 0 <= xx < w:
                px[xx, yy] = PAL[ch]
    return img


def make_body_14(base_col, hi_col, sh_col, hem_a, hem_b, strap_a, strap_b, strap_sh, collar_a, collar_b):
    frames = []
    for idx in range(14):
        img = Image.new("RGBA", (19, 19), (0, 0, 0, 0))
        px = img.load()
        t = idx / 13.0
        lean_x = -round(t * 1.6)
        top_y = 3 - round(t * 1.0)
        bot_y = 17
        for y in range(top_y, bot_y + 1):
            rel = (y - top_y) / max(1, (bot_y - top_y))
            half_w = 4 if rel > 0.16 else 3
            cx = 9 + lean_x + (1 if rel > 0.65 else 0)
            for x in range(cx - half_w, cx + half_w + 1):
                if not (0 <= x < 19 and 0 <= y < 19):
                    continue
                if x == cx - half_w or x == cx + half_w or y == top_y or y == bot_y:
                    px[x, y] = PAL["k"]
                else:
                    if x >= cx + half_w - 1:
                        col = PAL[hi_col]
                    elif x <= cx - half_w + 1:
                        col = PAL[sh_col]
                    else:
                        col = PAL[base_col]
                    if y >= bot_y - 2 - round(t * 1.2) and y <= bot_y - 1:
                        col = PAL[hem_a] if y == bot_y - 2 - round(t * 1.2) else PAL[hem_b]
                    if y <= top_y + 2 and x >= cx:
                        col = PAL[collar_a] if y == top_y + 1 else PAL[collar_b]
                    strap_y = (top_y + 9.5 - t * 4.5) - (x - cx) * (0.45 + t * 0.55)
                    if abs(y - strap_y) < 1.05:
                        col = PAL[strap_a] if (x + idx) % 3 == 0 else PAL[strap_b]
                    elif abs(y - (strap_y + 1.1)) < 0.7:
                        col = PAL[strap_sh]
                    px[x, y] = col
        frames.append(img)
    return frames


def make_ribcage_14():
    """Cyber-Osteon glowing neon ribcage across 14 aim-indexed torso frames."""
    frames = []
    for idx in range(14):
        img = Image.new("RGBA", (19, 19), (0, 0, 0, 0))
        px = img.load()
        t = idx / 13.0
        lean_x = -round(t * 1.5)
        top_y = 3 - round(t * 1.0)
        bot_y = 17
        for y in range(top_y, bot_y + 1):
            rel = (y - top_y) / max(1, (bot_y - top_y))
            half_w = 4 if rel < 0.65 else 3
            cx = 9 + lean_x
            for x in range(cx - half_w, cx + half_w + 1):
                if not (0 <= x < 19 and 0 <= y < 19):
                    continue
                if x == cx - half_w or x == cx + half_w or y == top_y or y == bot_y:
                    px[x, y] = PAL["k"]
                else:
                    col = PAL["V"]
                    # Spine + glowing ribs shifting upward with aim
                    if x == cx:
                        col = PAL["4"]
                    elif (y + round(t * 2)) % 3 == 0 and y < bot_y - 3:
                        col = PAL["I"] if x > cx else PAL["1"]
                    elif y == bot_y - 2:
                        col = PAL["P"]
                    elif abs(x - cx) == 1 and y < bot_y - 4:
                        col = PAL["q"] if (y % 2 == 0) else PAL["Q"]
                    px[x, y] = col
        frames.append(img)
    return frames


# =============================================================================
# 1. RANGER (Original mustard-coat railgunner)
# =============================================================================
def build_ranger():
    s = {}
    s["far_arm_0"] = from_grid(29, 12, [
        "..................",
        "..kBBB............",
        ".kBbbbbbBBBBk.....",
        ".kBbbbbbbbbbbBsk..",
        ".kBBbbbbbbbbbsSk..",
        "..kkBBBBBBBBBSk...",
        "....kkkkkkkkkk....",
    ], ox=1, oy=1)
    s["far_arm_1"] = from_grid(29, 12, [
        ".............kk...",
        "..kBBB.....kssSk..",
        ".kBbbbbbBBkBbsSk..",
        ".kBbbbbbbbbbbbkk..",
        ".kBBbbbbbbbbBk....",
        "..kkBBBBBBBBk.....",
        "....kkkkkkkk......",
    ], ox=1, oy=1)
    s["coat_back"] = from_grid(25, 26, [
        "....kkkkk...", "...kBbbcck..", "..kBbbbbcck.", "..kBbbbbbck.", "..kBbbbbbck.",
        "..kBbbbbbck.", "..kBbbbbbbk.", "..kBbbbbbbk.", "..kBbbbbbbk.", "..kBbbbbbbk.",
        "..kBbbbbbbk.", "..kBbbbbbBk.", "..kBbbbbbBk.", "..kBbbbbbBk.", "..kBBbbbBBk.",
        "..kBBbbbBBk.", "..kBBbbbBBk.", "...kkBBBBkk.", ".....kkkk...",
    ], ox=10, oy=5)
    for i, fr in enumerate(make_body_14("v", "l", "V", "a", "t", "T", "t", "Z", "T", "t")):
        s[f"body_{i:02d}"] = fr
    s["hood"] = from_grid(16, 16, [
        "...kkkkk....", "..kTTTTzk...", ".kTTtttzzk..", ".kTttttzzk..",
        ".kttttzzzZk.", ".ktttzzzzZk.", "..kttzzzZk..", "...kkZZkk...", ".....kkk....",
    ], ox=2, oy=4)
    s["coat_front"] = from_grid(20, 19, [
        "....kkkkk.....", "...kTMmmMk....", "..kOmmmmMMk...", "..kOmmmmMMk...",
        "..kOmmmmmMk...", "..kommmmmMk...", ".kOommmmmMk...", ".kommmmmmmk...",
        ".komkZZkmmk...", ".komkzzkmmk...", ".komkOOkmMk...", ".kommmmmmMk...",
        "kOommmmmmMk...", "kOmmmmmmMMk...", "kOmmMMmmmMk...", ".kOOmmMmOOk...", "..kkkkkkkk....",
    ], ox=1, oy=2)
    heads = [
        (["....kkkkkkk......", "..kkHhhhhhhkk....", ".kHhrhhhhhhHHk...", ".kHhhhhhhhsSHk...", "kHhhhhhhhsssSk...", "kHhhhhhhsssssk...", "kHhhhhhhsssssk...", ".kHhhhhhssssSk...", "..kHHhhhssSSk....", "...kkHHhSSkk.....", ".....kkzTkk......"], 9, 5),
        (["....kkkkkkk......", "..kkHhhhhhhkk....", ".kHhrhhhhhshHk...", ".kHhhhhhhsssHk...", "kHhhhhhhsssssk...", "kHhhhhhhsssssk...", "kHhhhhhhssssSk...", ".kHhhhhhsssSSk...", "..kHHhhhSSSkk....", "...kkHHzzTkk.....", ".....kkkkkk......"], 9, 4),
        ([".....kkkkkkk.....", "...kkHhhhhhhkk...", "..kHhrhhhhssHk...", ".kHhhhhhhssssk...", "kHhhhhhhsssssk...", "kHhhhhhhssssSk...", "kHhhhhhhsssSSk...", ".kHhhhhhhSSkk....", "..kHHhhhzzTk.....", "...kkHHHkkk......", ".....kkkk........"], 8, 3),
        (["......kkkkkk.....", "...kkkHhhhsskk...", "..kHhrhhhssssk...", ".kHhhhhhsssssk...", "kHhhhhhhssssSk...", "kHhhhhhhsssSSk...", "kHhhhhhhhSSkk....", ".kHHhhhhzzTk.....", "..kkHHHHkkk......", "....kkkkk........"], 7, 3),
    ]
    eye_pos = [(18, 10), (18, 8), (17, 6), (16, 5)]
    for b, (grid, ox, oy) in enumerate(heads):
        s[f"head_{b}"] = from_grid(31, 18, grid, ox=ox, oy=oy)
        for blink in (False, True):
            im = Image.new("RGBA", (31, 18), (0, 0, 0, 0))
            px = im.load()
            ex, ey = eye_pos[b]
            if blink:
                for dx in range(3): px[ex + dx, ey + 1] = PAL["e"]
            else:
                px[ex, ey] = PAL["e"]; px[ex + 1, ey] = PAL["e"]; px[ex + 2, ey] = PAL["e"]
                px[ex, ey + 1] = PAL["w"]; px[ex + 1, ey + 1] = PAL["p"]; px[ex + 2, ey + 1] = PAL["e"]
            s[f"eyes_{b}{'_blink' if blink else ''}"] = im
    s["gun"] = from_grid(45, 15, [
        "...........kkkkkkkkk.....k.k.k.k.....",
        "..........kiiggggggiik..kGkGkGkGk....",
        ".kkkkkkkkkGggggggggggGkkGxgxgxgxGkk..",
        "kGGGGGGGGGgggIIIigggggggGqGqGqGqGggk.",
        "kGgggGGGGGggggggggggggggGxgxgxgxGggk.",
        "kGGGGGkkkkGGGGGggggggGkkGgggggggGkk..",
        ".kkkkk....kGGk.kkkkkk...kGkGkGkGk....",
        "..........kGGk...........k.k.k.k.....",
        "...........kk........................",
    ], ox=0, oy=3)
    s["near_arm_0"] = from_grid(19, 12, ["..kkkkk.....", ".kMMmmmk....", "kMMmmmmok...", "kMmmmmook...", "kmmmmmook...", ".kmmmook....", "..kkkkk....."], ox=0, oy=1)
    s["near_arm_1"] = from_grid(19, 12, [".....kkkkkk...", "....kTTttttk..", "....kTttttzk..", "....kttttzzk..", ".....kkzzzk...", ".......kkk...."], ox=1, oy=2)
    s["near_arm_2"] = from_grid(19, 12, ["..........kkkk..", ".........kTsssk.", ".........ktssSk.", ".........kzSSk..", "..........kkk..."], ox=2, oy=2)
    return s


# =============================================================================
# 2. CAPY-BLAST (Chunky 16-bit Rambo capybara + heavy Vulcan machine gun)
# =============================================================================
def build_capy():
    s = {}
    s["far_arm_0"] = from_grid(29, 12, [
        "..................", "..kUUU............", ".kUuuuuuUUUUk.....",
        ".kUuuuuuuuuuuUfuk.", ".kUUuuuuuuuuufUFk.", "..kkUUUUUUUUUffk..", "....kkkkkkkkkk....",
    ], ox=1, oy=1)
    s["far_arm_1"] = from_grid(29, 12, [
        ".............kk...", "..kUUU.....kffFk..", ".kUuuuuuUUkUufUk..",
        ".kUuuuuuuuuuuukk..", ".kUUuuuuuuuuUk....", "..kkUUUUUUUUk.....", "....kkkkkkkk......",
    ], ox=1, oy=1)
    s["coat_back"] = from_grid(25, 26, [
        "....kkkkk...", "...kUuffFk..", "..kUffffFFk.", "..kUfffffFk.", "..kUfffffFk.",
        "..kUfffffFk.", "..kUffffffk.", "..kUffffffk.", "..kUffffffk.", "..kUfffffuk.",
        "..kUfffffuk.", "..kUfffffuk.", "..kUUfffuuk.", "..kUUfffuuk.", "..kUUfffUUk.",
        "...kkUUUUkk.", ".....kkkk...",
    ], ox=10, oy=6)
    for i, fr in enumerate(make_body_14("n", "N", "j", "M", "o", "M", "m", "j", "R", "d")):
        s[f"body_{i:02d}"] = fr
    s["hood"] = from_grid(16, 16, [
        "...kkkkk....", "..kRRRRRk...", ".kRRRrrddk..", ".kRRrrdddk..", "..kkdddkk...", "....kkkk....",
    ], ox=3, oy=5)
    s["coat_front"] = from_grid(20, 19, [
        "...kkkkkkk....", "..kNnnnnNNk...", ".kjnnnnnnNNk..", ".kjnnMMmnNNk..",
        ".kjnnmMonNk...", ".kjnnnnnnNk...", ".kjjnnnnnNk...", ".kjnnnnnnnk...",
        ".kjnkMMknnk...", ".kjnkmoknnk...", ".kjnkjjknNk...", ".kjnnnnnnNk...",
        "kjjnnnnnnNk...", "kjnnnnnnNNk...", "kjnnNNnnnNk...", ".kjjnnNnjjk...", "..kkkkkkkk....",
    ], ox=1, oy=2)

    # Taller, chunkier, unmistakable square-snout Rambo capybara head!
    heads = [
        ([
            "..kkk..kkkkkkkk...",
            ".kufukRRRRRRRRkk..",
            ".kufukRRRRRRRRRdk.",
            ".kuffkddddddddddk.",
            "kufffffffFFFffFFFk",
            "kuffffffffffffffFk",
            "kuffffffffffffffUk",
            "kuffffffffffFFFFUk",
            ".kuuufffffffFuuuUk",
            "..kuuuffffffuuUUk.",
            "...kkkkUUUUUkkkk..",
        ], 7, 5),
        ([
            "..kkk..kkkkkkkk...",
            ".kufukRRRRRRRRkk..",
            ".kufukRRRRRRRRRdk.",
            ".kuffkddddddddddk.",
            "kufffffffFFFffFFFk",
            "kuffffffffffffffUk",
            "kuffffffffffFFFFUk",
            "kuffffffffffFuuuUk",
            ".kuuufffffffuuuuk.",
            "..kkkkUUUUUUkkkk..",
        ], 7, 4),
        ([
            "...kkk.kkkkkkkk...",
            "..kufukRRRRRRRkk..",
            ".kufukRRRRRRRRRdk.",
            ".kuffkddddddddddk.",
            "kufffffffFFFffFFUk",
            "kuffffffffffFFFFUk",
            "kuffffffffffFuuuk.",
            ".kuuufffffffuuuk..",
            "..kkkkUUUUUkkkk...",
        ], 7, 3),
        ([
            "....kkk.kkkkkkk...",
            "..kkufkRRRRRRRkk..",
            ".kufukRRRRRRRRRdk.",
            "kuffkdddddddddddk.",
            "kufffffffFFFffFFUk",
            "kuffffffffffFFFFUk",
            ".kufffffffffFuuuk.",
            "..kuuufffffuuuuk..",
            "...kkkkUUUUkkkk...",
        ], 6, 3),
    ]
    eye_pos = [(15, 10), (15, 8), (15, 6), (14, 5)]
    for b, (grid, ox, oy) in enumerate(heads):
        s[f"head_{b}"] = from_grid(31, 18, grid, ox=ox, oy=oy)
        for blink in (False, True):
            im = Image.new("RGBA", (31, 18), (0, 0, 0, 0))
            px = im.load()
            ex, ey = eye_pos[b]
            if blink:
                for dx in range(3): px[ex + dx, ey + 1] = PAL["e"]
            else:
                # Classic chill-but-gruff horizontal capybara brow + eye
                px[ex - 1, ey] = PAL["e"]; px[ex, ey] = PAL["e"]; px[ex + 1, ey] = PAL["e"]; px[ex + 2, ey] = PAL["e"]
                px[ex, ey + 1] = PAL["w"]; px[ex + 1, ey + 1] = PAL["e"]; px[ex + 2, ey + 1] = PAL["e"]
            s[f"eyes_{b}{'_blink' if blink else ''}"] = im

    # MASSIVE 16-bit heavy machine gun with perforated cooling jacket & brass ammo box!
    s["gun"] = from_grid(45, 15, [
        ".........kkkkkkkkkkkkkkkkkkkkkkkk......",
        "........kIIiiiiiiiiiiiiiiiiiiiiiIk.....",
        ".kkkkkkkGgggggggggggggGiGiGiGiGiGkkkk..",
        "kGGGGGGGGgggIIIIigggggGggggggggggGiiGk.",
        "kGgggGGGGgggggggggggggGiGiGiGiGiGgggGk.",
        "kGGGGGGkkGggMMMMMgggggGggggggggggGkkkk.",
        ".kkkkkk..kGGmMMmMGGGGGGkkkkkkkkkkk.....",
        ".........kGGmMMmMk.kGGk................",
        "..........kkMMMMkk..kk.................",
        "............kkkk.......................",
    ], ox=0, oy=2)
    s["near_arm_0"] = from_grid(19, 12, ["..kkkkk.....", ".kFFfffk....", "kFFffffuk...", "kFffffuuk...", "kfffffuuk...", ".kfffuuk....", "..kkkkk....."], ox=0, oy=1)
    s["near_arm_1"] = from_grid(19, 12, [".....kkkkkk...", "....kFFffffk..", "....kFffffuk..", "....kffffuuk..", ".....kkuuuk...", ".......kkk...."], ox=1, oy=2)
    s["near_arm_2"] = from_grid(19, 12, ["..........kkkk..", ".........kFfffk.", ".........kfffuk.", ".........kuUuk..", "..........kkk..."], ox=2, oy=2)
    return s


# =============================================================================
# 3. MECHA-PAWS (Tiny fearless tabby cat piloting a chunky scrap-metal mech)
# =============================================================================
def build_paws():
    s = {}
    s["far_arm_0"] = from_grid(29, 12, [
        "..................", "..kGGG............", ".kGgggggGGGGk.....",
        ".kGggggggggggGiGk.", ".kGGgggggggggiIGk.", "..kkGGGGGGGGGGkk..", "....kkkkkkkkkk....",
    ], ox=1, oy=1)
    s["far_arm_1"] = from_grid(29, 12, [
        ".............kk...", "..kGGG.....kgiGk..", ".kGgggggGGkGgiGk..",
        ".kGgggggggggggkk..", ".kGGggggggggGk....", "..kkGGGGGGGGk.....", "....kkkkkkkk......",
    ], ox=1, oy=1)
    s["coat_back"] = from_grid(25, 26, [
        "...kkkkkk...", "..kGiiiGGk..", ".kGgggggGGk.", ".kGgggggGGk.", ".kGgAAAggGk.",
        ".kGggggggGk.", ".kGggggggGk.", ".kGggggggGk.", ".kGggggggGk.", ".kGggggggGk.",
        ".kGgggggGGk.", ".kGgggggGGk.", ".kGGggggGGk.", ".kGGggggGGk.", "..kkGGGGkk..", "....kkkk....",
    ], ox=10, oy=5)
    for i, fr in enumerate(make_body_14("g", "I", "G", "A", "W", "q", "I", "G", "A", "W")):
        s[f"body_{i:02d}"] = fr
    s["hood"] = from_grid(16, 16, [
        "..kkkkkk....", ".kIIiiiGk...", "kIiggAAgGk..", "kiggAAWgGk..", "kiggggGGGk..", ".kgggGGGk...", "..kkkkkk....",
    ], ox=2, oy=4)
    # Chunky riveted scrap-metal armor front with hazard stripes & glowing cyan core!
    s["coat_front"] = from_grid(20, 19, [
        "..kkkkkkkk....", ".kIIIiiiiIk...", "kGiiiiiiiIIk..", "kGggAAAAggik..",
        "kGggAAWWggik..", "kGggggggggik..", "kGgiqqqqigik..", "kGgikqqkiigk..",
        "kGggggggggik..", "kGggggggggik..", "kGggAAAAggik..", "kGGgAWWWggik..",
        "kGGggggggiIk..", "kGGiiiigggGk..", ".kGGGGGGGGk...", "..kkkkkkkk....",
    ], ox=0, oy=2)

    heads = [
        ([
            "..kkk....kkk.....",
            ".k121k..k121k....",
            ".k1521kk1251k....",
            "kG1223232221Gk...",
            "kG1111111111Gk...",
            "kG1114444111Gk...",
            "kGG14455441GGk...",
            ".kGG144441GGk....",
            "..kGGiiiiGGk.....",
            "...kkkkkkkk......",
        ], 8, 5),
        ([
            "..kkk....kkk.....",
            ".k121k..k121k....",
            ".k1521kk1251k....",
            "kG1223232221Gk...",
            "kG1111111111Gk...",
            "kG1114444411Gk...",
            "kGG14455441GGk...",
            ".kGG144441GGk....",
            "..kGGiiiiGGk.....",
            "...kkkkkkkk......",
        ], 8, 4),
        ([
            "...kkk...kkk.....",
            "..k121k.k121k....",
            ".k1521kk1251k....",
            "kG1223232221Gk...",
            "kG1111111111Gk...",
            "kG1114455411Gk...",
            "kGG1144441GGk....",
            ".kGGGiiiiGGk.....",
            "..kkkkkkkkk......",
        ], 7, 3),
        ([
            "....kkk..kkk.....",
            "..k121k.k121k....",
            ".k1521kk1251k....",
            "kG1223232221Gk...",
            "kG1111455411Gk...",
            "kGG1114441GGk....",
            ".kGGGiiiiGGk.....",
            "..kkkkkkkkk......",
        ], 6, 3),
    ]
    eye_pos = [(15, 10), (15, 8), (14, 6), (13, 5)]
    for b, (grid, ox, oy) in enumerate(heads):
        s[f"head_{b}"] = from_grid(31, 18, grid, ox=ox, oy=oy)
        for blink in (False, True):
            im = Image.new("RGBA", (31, 18), (0, 0, 0, 0))
            px = im.load()
            ex, ey = eye_pos[b]
            if blink:
                for dx in range(5): px[ex + dx, ey + 1] = PAL["e"]
            else:
                px[ex, ey] = PAL["e"]; px[ex, ey + 1] = PAL["E"]
                px[ex + 3, ey] = PAL["e"]; px[ex + 3, ey + 1] = PAL["E"]
            s[f"eyes_{b}{'_blink' if blink else ''}"] = im

    # CHUNKY 3-barrel rotary Gatling cannon with hazard-orange ammo drum & muzzle clamps!
    s["gun"] = from_grid(45, 15, [
        ".........kkkkkkkkkk..kkkkkkkkkkkkkkkk..",
        "........kAAiiiiiiAAkkIiiiiIiiiiIiiiiIk.",
        ".kkkkkkkGggggggggggGkGggggGggggGggggGk.",
        "kGGGGGGGGggIIIIigggGkIiiiiIiiiiIiiiiIk.",
        "kGgggGGGGggggggggggGkGggggGggggGggggGk.",
        "kGGGGGkkkGGAAAWWGGGkkIiiiiIiiiiIiiiiIk.",
        ".kkkkk...kGAAAWWGGk..kkkkkkkkkkkkkkkk..",
        ".........kGWWWWWGGk....................",
        "..........kkkkkkkk.....................",
    ], ox=0, oy=3)
    s["near_arm_0"] = from_grid(19, 12, ["..kkkkkk....", ".kAAiiiiik..", "kAAiiiigGk..", "kAWiiiggGk..", "kGggggggGk..", ".kggggGGk...", "..kkkkkk...."], ox=0, oy=1)
    s["near_arm_1"] = from_grid(19, 12, [".....kkkkkk...", "....kIIiiiik..", "....kIiiiiGk..", "....kggggGGk..", ".....kkGGGk...", ".......kkk...."], ox=1, oy=2)
    s["near_arm_2"] = from_grid(19, 12, ["..........kkkk..", ".........kIiiGk.", ".........kAAgGk.", ".........kGGGk..", "..........kkk..."], ox=2, oy=2)
    return s


# =============================================================================
# 4. CHONK-1 (Armored raccoon, glowing green visor, flared green/orange RPG)
# =============================================================================
def build_chonk():
    s = {}
    s["far_arm_0"] = from_grid(29, 12, [
        "..................", "..k333............", ".k3222223333k.....",
        ".k32222222222312k.", ".k33222222222123k.", "..kk3333333333kk..", "....kkkkkkkkkk....",
    ], ox=1, oy=1)
    s["far_arm_1"] = from_grid(29, 12, [
        ".............kk...", "..k333.....k123k..", ".k32222233k3213k..",
        ".k322222222222kk..", ".k33222222223k....", "..kk33333333k.....", "....kkkkkkkk......",
    ], ox=1, oy=1)
    s["coat_back"] = from_grid(25, 26, [
        "....kkkkk...", "...k32112k..", "..k3222223k.", "..k3222223k.", "..k3222223k.",
        "..k3222223k.", "..k3222223k.", "..k3222223k.", "..k3222223k.", "..k3222223k.",
        "..k3222233k.", "..k3222233k.", "..k3322233k.", "..k3322233k.", "...kk3333kk.", ".....kkkk...",
    ], ox=10, oy=5)
    for i, fr in enumerate(make_body_14("2", "1", "3", "E", "n", "E", "n", "3", "E", "n")):
        s[f"body_{i:02d}"] = fr
    s["hood"] = from_grid(16, 16, [
        "...kkkkk....", "..kNnnn3k...", ".kNnnEE33k..", ".knnnn333k..", "..knn333k...", "...kkkkk....",
    ], ox=2, oy=4)
    s["coat_front"] = from_grid(20, 19, [
        "...kkkkkkk....", "..k1122211k...", ".k322222211k..", ".k322222211k..",
        ".k322222221k..", ".k322222221k..", "k3322222221k..", "k3222222222k..",
        "k322kEEk222k..", "k322knnk222k..", "k322k33k221k..", "k3222222221k..",
        "k3322222221k..", "k3222222211k..", "k3221122221k..", ".k332212233k..", "..kkkkkkkkk...",
    ], ox=0, oy=2)

    heads = [
        (["...kk....kk......", "..k31k..k13k.....", "..k341kk143k.....", ".k3222222223k....", ".k3223333333k....", ".k32233333344k...", ".k32224444443k...", "..k322444443k....", "...kk33223kk.....", ".....kkkkk......."], 8, 5),
        (["...kk....kk......", "..k31k..k13k.....", "..k341kk143k.....", ".k3222222223k....", ".k3223333333k....", ".k32233333444k...", ".k32224444443k...", "..k322444443k....", "...kk33223kk.....", ".....kkkkk......."], 8, 4),
        (["....kk...kk......", "...k31k.k13k.....", "..k341kk143k.....", ".k3222222223k....", ".k32233333444k...", ".k32224444443k...", "..k322444433k....", "...kk33223kk.....", ".....kkkkk......."], 7, 3),
        ([".....kk..kk......", "...k31k.k13k.....", "..k341kk143k.....", ".k32222223444k...", ".k32224444443k...", "..k322444433k....", "...kk33223kk.....", ".....kkkkk......."], 7, 3),
    ]
    eye_pos = [(15, 9), (15, 8), (14, 6), (13, 5)]
    for b, (grid, ox, oy) in enumerate(heads):
        s[f"head_{b}"] = from_grid(31, 18, grid, ox=ox, oy=oy)
        for blink in (False, True):
            im = Image.new("RGBA", (31, 18), (0, 0, 0, 0))
            px = im.load()
            ex, ey = eye_pos[b]
            if blink:
                for dx in range(4): px[ex + dx, ey + 1] = PAL["n"]
            else:
                px[ex, ey] = PAL["E"]; px[ex + 1, ey] = PAL["y"]; px[ex + 2, ey] = PAL["E"]; px[ex + 3, ey] = PAL["E"]
                px[ex, ey + 1] = PAL["n"]; px[ex + 1, ey + 1] = PAL["E"]; px[ex + 2, ey + 1] = PAL["E"]; px[ex + 3, ey + 1] = PAL["n"]
            s[f"eyes_{b}{'_blink' if blink else ''}"] = im

    # Flared 16-bit shoulder rocket launcher with rear exhaust bell & chunky orange warhead!
    s["gun"] = from_grid(45, 15, [
        ".kk...kkkkkkkkkkkkkkkkkkkkkkkkk...kkkk..",
        "kGGk.kNNnnnnnnnnNNNNnnnnnnnnnnNk.kAAWWk.",
        "kAAkkNnnnnnnnnnnNNNNnnnnnnnnnnnNkARAAWWk",
        "kWWkknnnnnnnnnnnNNNNnnnnnnnnnnnnkARRRWWk",
        "kAAkknnnnnnnnnnnjjjjnnnnnnnnnnnnkAAAAWWk",
        "kGGk.kjjjjjjjjjjjjjjjjjjjjjjjjjkkAAWWk..",
        ".kk...kkkkk.kGGk...kkkkk.kkkkkk...kkkk..",
        "............kGGk........................",
        ".............kk.........................",
    ], ox=0, oy=3)
    s["near_arm_0"] = from_grid(19, 12, ["..kkkkk.....", ".k11222k....", "k1122223k...", "k1222233k...", "k2222233k...", ".k22233k....", "..kkkkk....."], ox=0, oy=1)
    s["near_arm_1"] = from_grid(19, 12, [".....kkkkkk...", "....k112222k..", "....k122223k..", "....k222233k..", ".....kk333k...", ".......kkk...."], ox=1, oy=2)
    s["near_arm_2"] = from_grid(19, 12, ["..........kkkk..", ".........k1223k.", ".........k2233k.", ".........k333k..", "..........kkk..."], ox=2, oy=2)
    return s


# =============================================================================
# 5. CYBER-OSTEON (Chrome-white neon skeleton, glowing purple eyes, laser cannon)
# =============================================================================
def build_bones():
    s = {}
    s["far_arm_0"] = from_grid(29, 12, [
        "..................", "..k111............", ".k1444411k14441k..",
        ".k1444444144444k..", "..kk11111k1111k...", "....kkkkkkkkkk....",
    ], ox=1, oy=2)
    s["far_arm_1"] = from_grid(29, 12, [
        ".............kk...", "..k111.....k144k..", ".k1444411kk1444k..",
        ".k14444444441kk...", "..kk11111111k.....", "....kkkkkkkk......",
    ], ox=1, oy=1)
    s["coat_back"] = from_grid(25, 26, [
        "....kkkkk...", "...kQPPPpk..", "..kQPPPPpk..", "..kQPPPPPpk.", "..kQPPPPPpk.",
        "..kQPPPPPpk.", "..kQQPPPPpk.", "..kQQPPPPpk.", "..kQQPPPPpk.", "..kQQPPPQpk.",
        "..kQQPPPQpk.", "..kQQPPPQQk.", "..kQQQPPQQk.", "...kkQQQQkk.", ".....kkkk...",
    ], ox=10, oy=6)
    for i, fr in enumerate(make_ribcage_14()):
        s[f"body_{i:02d}"] = fr
    # Floating neon energy spine-ring / collar
    s["hood"] = from_grid(16, 16, [
        "...kkkkk....", "..kCCqqQk...", ".kCqqPPQQk..", ".kqPPPQQQk..", "..kPPQQQk...", "...kkkkk....",
    ], ox=2, oy=4)
    # Sleek chrome-and-neon shoulder/torso cyber frame (leaves glowing ribcage visible!)
    s["coat_front"] = from_grid(20, 19, [
        "...kkkkk......", "..kI444Ik.....", ".k144444k.....", ".k14qq44k.....",
        ".k144444k.....", "..k11411k.....", "..kV141Vk.....", "..kVP4PVk.....",
        "..kVQ4QVk.....", "..kV141Vk.....", "..k14441k.....", ".k14qqq4k.....",
        ".k144444k.....", "..k11111k.....", "...kkkkk......",
    ], ox=1, oy=3)

    # Futuristic metallic chrome skull with glowing purple/magenta eyes!
    heads = [
        (["....kkkkkkk......", "..kk4444444kk....", ".k44444444441k...", "k4444444444441k..", "k4441444444441k..", "k4441444444441k..", ".k14444444441k...", "..k144444441k....", "...kk1k4k4kk.....", ".....kkkkkk......"], 9, 5),
        (["....kkkkkkk......", "..kk4444444kk....", ".k44444444441k...", "k4444444444441k..", "k4441444444441k..", "k4441444444441k..", ".k14444444441k...", "..k144444441k....", "...kk1k4k4kk.....", ".....kkkkkk......"], 9, 4),
        ([".....kkkkkkk.....", "...kk4444444kk...", "..k44444444441k..", ".k444444444441k..", ".k444144444441k..", "..k1444444441k...", "...k1444k4k4k....", "....kkkkkkkk....."], 8, 3),
        (["......kkkkkk.....", "...kk4444444kk...", "..k44444444441k..", ".k444144444441k..", "..k1444444441k...", "...k144k4k4kk....", "....kkkkkkkk....."], 7, 3),
    ]
    eye_pos = [(18, 10), (18, 8), (17, 6), (16, 5)]
    for b, (grid, ox, oy) in enumerate(heads):
        s[f"head_{b}"] = from_grid(31, 18, grid, ox=ox, oy=oy)
        for blink in (False, True):
            im = Image.new("RGBA", (31, 18), (0, 0, 0, 0))
            px = im.load()
            ex, ey = eye_pos[b]
            if blink:
                for dx in range(3): px[ex + dx, ey + 1] = PAL["P"]
            else:
                px[ex, ey] = PAL["k"]; px[ex + 1, ey] = PAL["P"]; px[ex + 2, ey] = PAL["k"]
                px[ex, ey + 1] = PAL["P"]; px[ex + 1, ey + 1] = PAL["w"]; px[ex + 2, ey + 1] = PAL["P"]
            s[f"eyes_{b}{'_blink' if blink else ''}"] = im

    # High-energy neon plasma laser cannon!
    s["gun"] = from_grid(45, 15, [
        "...........kkkkkkkkkkkkkkkkkkkkk......",
        "..........k444444444444444444444kk....",
        ".kkkkkkkkkGVVVVVVVVVqqqqqqqqqqqqqCkk..",
        "kGGGGGGGGGgVVPPPPVVVCCCCCCCCCCCCCxxCk.",
        "kGgggGGGGGgVVVVVVVVVqqqqqqqqqqqqqCkk..",
        "kGGGGGkkkkGVVVVVVVVVVVVVVVVVVVVVkk....",
        ".kkkkk....kGGk.kkkkkkkkkkkkkkkkk......",
        "..........kGGk........................",
        "...........kk.........................",
    ], ox=0, oy=3)
    s["near_arm_0"] = from_grid(19, 12, ["..kkkkk.....", ".k44441k....", "k44PP41k....", "k144411k....", ".k1111k.....", "..kkkk......"], ox=0, oy=1)
    s["near_arm_1"] = from_grid(19, 12, [".....kkkkkk...", "....k444441k..", "....k144411k..", ".....kk111k...", ".......kkk...."], ox=1, oy=2)
    s["near_arm_2"] = from_grid(19, 12, ["..........kkkk..", ".........k4441k.", ".........k1411k.", "..........kkkk.."], ox=2, oy=2)
    return s


# =============================================================================
# 6. PUNK-ROO (Rebel kangaroo, hot-pink mohawk, black leather vest, punk gun)
# =============================================================================
def build_roo():
    s = {}
    s["far_arm_0"] = from_grid(29, 12, [
        "..................", "..kUUU............", ".kUfffffUUUUk.....",
        ".kUffffffffffFfk..", ".kUUfffffffffFFk..", "..kkUUUUUUUUUffk..", "....kkkkkkkkkk....",
    ], ox=1, oy=1)
    s["far_arm_1"] = from_grid(29, 12, [
        ".............kk...", "..kUUU.....kffFk..", ".kUfffffUUkUffFk..",
        ".kUfffffffffffkk..", ".kUUffffffffUk....", "..kkUUUUUUUUk.....", "....kkkkkkkk......",
    ], ox=1, oy=1)
    s["coat_back"] = from_grid(25, 26, [
        "....kkkkk...", "...kVvvvlk..", "..kVvvvvvlk.", "..kVvvvvvlk.", "..kVvvPvvlk.",
        "..kVvvvvvlk.", "..kVvvvvvvk.", "..kVvvvvvvk.", "..kVvvvvvvk.", "..kVvvvvvVk.",
        "..kVvvvvvVk.", "..kVVvvvvVk.", "..kVVvvvvVk.", "...kkVVVVkk.", ".....kkkk...",
    ], ox=10, oy=5)
    for i, fr in enumerate(make_body_14("V", "v", "K", "P", "Q", "P", "4", "V", "P", "Q")):
        s[f"body_{i:02d}"] = fr
    s["hood"] = from_grid(16, 16, [
        "...kkkkk....", "..kVvv4Vk...", ".kVvPPvVVk..", ".kVvvvvVVk..", "..kVVVVVk...", "...kkkkk....",
    ], ox=2, oy=4)
    # Black leather punk vest with chrome studs & hot-pink patch!
    s["coat_front"] = from_grid(20, 19, [
        "...kkkkkkk....", "..k4vvvvv4k...", ".kVvvvvvv4Vk..", ".kVvvPPvvvVk..",
        ".kVvvQQvvvVk..", ".kVvvvvvvvVk..", ".kVVvvvvvvVk..", ".kVvvvvvvvvK..",
        ".kVv4kk4vvvK..", ".kVvPPPPvvvK..", ".kVvvvvvvvvK..", ".kVvvvvvvvVk..",
        "kVVvvvvvvvVk..", "kVvvvvvvv4Vk..", "kVvv44vvvvVk..", ".kVVVVVVVVk...", "..kkkkkkkk....",
    ], ox=1, oy=2)

    # Rebel kangaroo head with tall spiky HOT-PINK MOHAWK & long snout!
    heads = [
        ([
            "...kPk.kPk.kPk...",
            "..kPPPkPPPkPPk...",
            "..kPPPQQQQPPPk...",
            ".kufffffffFFffk..",
            "kuffffffffffFFfk.",
            "kufffffffffffFFUk",
            ".kufffffffffFFUUk",
            "..kuuufffffffuuk.",
            "...kkkkUUUUkkkk..",
        ], 8, 5),
        ([
            "...kPk.kPk.kPk...",
            "..kPPPkPPPkPPk...",
            "..kPPPQQQQPPPk...",
            ".kufffffffFFffk..",
            "kufffffffffffFFUk",
            "kuffffffffffFFUUk",
            ".kuuufffffffuuuk.",
            "..kkkkUUUUUkkkk..",
        ], 8, 4),
        ([
            "....kPk.kPk.kPk..",
            "...kPPPkPPPkPPk..",
            "..kPPPQQQQPPPk...",
            ".kufffffffFFFfUk.",
            "kuffffffffffFFUUk",
            ".kuuufffffffuuuk.",
            "..kkkkUUUUUkkkk..",
        ], 7, 3),
        ([
            ".....kPk.kPk.kPk.",
            "...kPPPkPPPkPPk..",
            "..kPPPQQQQPPPk...",
            ".kufffffffFFfUUk.",
            "..kuffffffffuuuk.",
            "...kkkUUUUUkkkk..",
        ], 6, 3),
    ]
    eye_pos = [(17, 9), (17, 8), (16, 6), (15, 5)]
    for b, (grid, ox, oy) in enumerate(heads):
        s[f"head_{b}"] = from_grid(31, 18, grid, ox=ox, oy=oy)
        for blink in (False, True):
            im = Image.new("RGBA", (31, 18), (0, 0, 0, 0))
            px = im.load()
            ex, ey = eye_pos[b]
            if blink:
                for dx in range(3): px[ex + dx, ey + 1] = PAL["e"]
            else:
                px[ex, ey] = PAL["e"]; px[ex + 1, ey] = PAL["e"]; px[ex + 2, ey] = PAL["e"]
                px[ex, ey + 1] = PAL["w"]; px[ex + 1, ey + 1] = PAL["P"]; px[ex + 2, ey + 1] = PAL["e"]
            s[f"eyes_{b}{'_blink' if blink else ''}"] = im

    # Neon-pink trimmed punk rapid-fire blaster!
    s["gun"] = from_grid(45, 15, [
        "...........kkkkkkkkkkkkkkk..........",
        "..........kPPvvvvvvvvvvvPPkk........",
        ".kkkkkkkkkGvvvvvvv444vvvvvvGkkkkk...",
        "kGGGGGGGGGgvPPPPPvvvvvvvvvvgGPPPPk..",
        "kGgggGGGGGgvvvvvvvvvvvvvvvvgGvvvvk..",
        "kGGGGGkkkkGvvvvvvvvvvvvvvvGkkkkkk...",
        ".kkkkk....kGGk.kkkkkkkkkkk..........",
        "..........kGGk......................",
        "...........kk.......................",
    ], ox=0, oy=3)
    s["near_arm_0"] = from_grid(19, 12, ["..kkkkk.....", ".k4vvvVk....", "kVvvPPvVk...", "kVvvvvvVk...", ".kVVVVVk....", "..kkkkk....."], ox=0, oy=1)
    s["near_arm_1"] = from_grid(19, 12, [".....kkkkkk...", "....kFFffffk..", "....kFffffuk..", "....kffffuuk..", ".....kkuuuk...", ".......kkk...."], ox=1, oy=2)
    s["near_arm_2"] = from_grid(19, 12, ["..........kkkk..", ".........kPfffk.", ".........kQffuk.", ".........kuUuk..", "..........kkk..."], ox=2, oy=2)
    return s


PIVOTS = {
    "far_arm_0": [3, 3], "far_arm_1": [3, 3],
    "coat_back": [15, 23],
    **{f"body_{i:02d}": [9, 19] for i in range(14)},
    "hood": [8, 8],
    "coat_front": [10, 19],
    **{f"head_{b}": [16, 15] for b in range(4)},
    **{f"eyes_{b}": [16, 15] for b in range(4)},
    **{f"eyes_{b}_blink": [16, 15] for b in range(4)},
    "gun": [0, 7],
    "near_arm_0": [3, 3], "near_arm_1": [3, 3], "near_arm_2": [3, 3],
}


def render_sheet(sprites: dict[str, Image.Image], out_path: Path):
    scale = 6
    sheet = Image.new("RGBA", (180 * scale, 110 * scale), (32, 36, 44, 255))
    draw = ImageDraw.Draw(sheet)

    def blit(name: str, gx: int, gy: int, show_pivot: bool = True):
        im = sprites[name]
        up = im.resize((im.width * scale, im.height * scale), Image.NEAREST)
        sheet.alpha_composite(up, (gx * scale, gy * scale))
        if show_pivot:
            px, py = PIVOTS[name]
            cx = (gx + px) * scale + scale // 2
            cy = (gy + py) * scale + scale // 2
            draw.rectangle([cx - 2, cy - 2, cx + 2, cy + 2], fill=(255, 80, 120, 220))

    blit("coat_front", 6, 6)
    blit("coat_back", 32, 4)
    blit("hood", 62, 10)
    for b in range(4):
        gx = 82 + b * 24
        blit(f"head_{b}", gx, 8)
        blit(f"eyes_{b}", gx, 8, show_pivot=False)

    blit("gun", 6, 36)
    blit("far_arm_0", 58, 38)
    blit("far_arm_1", 90, 38)
    blit("near_arm_0", 124, 38)
    blit("near_arm_1", 142, 38)
    blit("near_arm_2", 158, 38)

    for i in range(14):
        blit(f"body_{i:02d}", 4 + i * 12, 68, show_pivot=(i == 0 or i == 13))
    sheet.save(out_path)


def build_all():
    builders = {
        "ranger": build_ranger,
        "capy": build_capy,
        "paws": build_paws,
        "chonk": build_chonk,
        "bones": build_bones,
        "roo": build_roo,
    }
    all_b64 = {}
    total = 0

    for fid, fn in builders.items():
        sprites = fn()
        fdir = PARTS_DIR / fid
        fdir.mkdir(parents=True, exist_ok=True)
        b64_map = {}
        for name, img in sprites.items():
            img.save(fdir / f"{name}.png")
            buf = io.BytesIO()
            img.save(buf, format="PNG")
            b64_map[name] = "data:image/png;base64," + base64.b64encode(buf.getvalue()).decode("ascii")
            total += 1
        all_b64[fid] = b64_map
        render_sheet(sprites, PARTS_DIR / f"parts-sheet-{fid}.png")

    (PARTS_DIR / "parts-sheet.png").write_bytes((PARTS_DIR / "parts-sheet-ranger.png").read_bytes())
    manifest = {"pivots": PIVOTS, "fighters": list(builders.keys())}
    (PARTS_DIR / "manifest.json").write_text(json.dumps(manifest, indent=2))

    js = (
        "// Auto-generated by art/make_parts.py — original Neon 16-bit pixel-art sprites (6 fighters)\n"
        f"window.NEON_PARTS_MANIFEST = {json.dumps(manifest)};\n"
        f"window.NEON_PARTS_DATA = {json.dumps(all_b64)};\n"
    )
    (PARTS_DIR / "parts-data.js").write_text(js)
    print(f"Generated {total} original 16-bit part PNGs across {len(builders)} fighters + sheets + parts-data.js")


if __name__ == "__main__":
    build_all()
