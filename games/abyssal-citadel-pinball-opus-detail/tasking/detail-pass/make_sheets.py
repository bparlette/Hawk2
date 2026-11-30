# Builds the labelled comparison sheets from the captures in shots/.
import os
from PIL import Image, ImageDraw, ImageFont
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'shots')
F = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
font = ImageFont.truetype(F, 19); small = ImageFont.truetype(F, 13)
def im(n): return Image.open(os.path.join(D, n)).convert('RGB')
def card(img, title, sub, w=360, h=420):
    c = Image.new('RGB', (w, h + 70), (26, 14, 6))
    img = img.copy(); img.thumbnail((w, h)); c.paste(img, ((w - img.width) // 2, 70 + (h - img.height) // 2))
    d = ImageDraw.Draw(c); d.text((12, 8), title, font=font, fill=(253, 230, 138)); d.text((12, 40), sub, font=small, fill=(214, 185, 138))
    return c
def sheet(cards, cols, out, head):
    w, h = cards[0].size; rows = (len(cards) + cols - 1) // cols
    S = Image.new('RGB', (w * cols + 10 * (cols + 1), h * rows + 10 * (rows + 1) + 56), (12, 6, 2))
    ImageDraw.Draw(S).text((14, 14), head, font=font, fill=(255, 247, 214))
    for i, c in enumerate(cards):
        S.paste(c, (10 + (i % cols) * (w + 10), 66 + (i // cols) * (h + 10)))
    S.save(os.path.join(os.path.dirname(D), out))
# HOMAGE-READ: 7 elements, phone-size crops, one-line label each
H = [
    (im('opus_mobile_h_pipe.jpg').crop((20, 190, 370, 470)), '1 GREEN WARP PIPE -> Mario', 'T1 crypt tunnel: in (466,345), out (122,162)'),
    (im('opus_mobile_h_rings_wide.jpg').crop((10, 110, 330, 420)), '2 GOLD RINGS -> Sonic', 'T5: 5 rings arc up the left ramp'),
    (im('opus_mobile_h_greenhill_loop_cube.jpg').crop((10, 160, 300, 520)), '3 LOOP + CHECKER -> Sonic', 'T6: green loop on checker earth'),
    (im('opus_mobile_h_spring.jpg').crop((40, 280, 340, 460)), '4 RED SPRING -> Sonic', 'T2: two red/yellow springs'),
    (im('opus_mobile_h_greenhill_loop_cube.jpg').crop((60, 280, 300, 470)), '5 ? BLOCK -> Mario', 'T6: floating gold ? cube'),
    (im('opus_mobile_h_stars.jpg').crop((0, 90, 390, 380)), '6 STAR SHIMMER -> Mario', 'Multiball: star trails + arp loop'),
    (im('opus_mobile_t6_wide.jpg'), '7 GREEN HILL TIER -> Sonic', 'T6: checker, grass, palms, flowers'),
]
sheet([card(a, b, c) for a, b, c in H], 4, 'homage_read_sheet.jpg', 'HOMAGE MUST READ - 7 elements at phone size (390x844 captures)')
# camera strip: wide -> ride in -> push-in -> back to wide
C = [('opus_mobile_t1_wide.jpg', 'a) WIDE (normal play)', 'default resting shot'), ('opus_mobile_ride_mid.jpg', 'b) RIDE SHOT', 'over-shoulder, 0.42x slow-mo'),
     ('opus_mobile_ride_loop.jpg', 'b2) RIDE, loop/rail', 'camera rides with the ball'), ('opus_mobile_gate_pushin.jpg', 'c) GATE PUSH-IN', '~1 s, 0.35x'), ('opus_mobile_ride_back_wide.jpg', 'd) BACK TO WIDE', 'eased out after the ride')]
sheet([card(im(a), b, c) for a, b, c in C], 5, 'camera_strip.jpg', 'CINEMATIC CAMERA - 4-frame strip (headless frames, not a video)')
# before/after matched framing
P = [('t1_wide', 'Tier 1 wide'), ('t7_wide', 'Upper tier wide'), ('t6_wide', 'Tier 6 wide'), ('ride_mid', 'Ride frame')]
cards = []
for n, lab in P:
    cards.append(card(im(f'baseline_mobile_{n}.jpg'), f'BEFORE - {lab}', 'shared baseline build'))
    cards.append(card(im(f'opus_mobile_{n}.jpg'), f'AFTER - {lab}', 'opus-detail build'))
sheet(cards, 4, 'before_after_sheet.jpg', 'MATCHED FRAMING - baseline vs opus-detail, 390x844')
