#!/usr/bin/env python3
"""Create games/vertical-<slug>/index.html from the engine page. Usage: new_game.py <slug>"""
import sys, os, re
slug = sys.argv[1]
games = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
src = open(os.path.join(games, 'vertical-engine', 'index.html')).read()
src = src.replace('href="styles.css"', 'href="../vertical-engine/styles.css"')
src = re.sub(r'<script type="module">.*?</script>',
             '<script type="module">import { boot } from "../vertical-engine/src/game.js"; import genre from "./genre.js"; boot(genre);</script>', src, flags=re.S)
out = os.path.join(games, f'vertical-{slug}')
os.makedirs(out, exist_ok=True)
open(os.path.join(out, 'index.html'), 'w').write(src)
print('wrote', out)
