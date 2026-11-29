#!/usr/bin/env python3
"""Inline every fighter's parts/<id>/parts.json into demo.src.html -> index.html. Run after art/make_parts.py (ranger) and art/make_fighters.py (capy/paws/chonk)."""
import json, os
H = os.path.dirname(os.path.abspath(__file__)); metas = {}
for cid in sorted(os.listdir(os.path.join(H, 'parts'))):
    p = os.path.join(H, 'parts', cid, 'parts.json')
    if os.path.exists(p): metas[cid] = {k: {'w': v['w'], 'h': v['h'], 'px': v['px'], 'py': v['py']} for k, v in json.load(open(p)).items()}
src = open(os.path.join(H, 'demo.src.html')).read()
open(os.path.join(H, 'index.html'), 'w').write(src.replace('__META__', json.dumps(metas)))
print('index.html written:', {k: len(v) for k, v in metas.items()})
