# -*- coding: utf-8 -*-
# Крупный лист отобранных кандидатов (пункт 6).
import os
from PIL import Image, ImageOps, ImageDraw

SRC, OUT = 'photo', 'tools/sheets'
CELL, LABEL, COLS = 300, 20, 6
GROUPS = {
    'clear':  [6861, 6867, 6905, 6949, 6999, 7002],
    'lucky':  [6899, 6953, 6954, 7006, 7007, 5610],
    'westie': [6929, 6930, 7012, 7013, 7019, 7021],
    'puppy':  [6892, 6979, 6982, 7037, 7040, 7044],
    'denim':  [6872, 6918, 6919, 6958, 7026, 7033],
    'box':    [7051, 7053, 7055, 7057, 7059, 7069]
}
rows = len(GROUPS)
sheet = Image.new('RGB', (COLS * CELL, rows * (CELL + LABEL)), (24, 24, 24))
d = ImageDraw.Draw(sheet)
for r, (g, ids) in enumerate(GROUPS.items()):
    for c, n in enumerate(ids):
        p = os.path.join(SRC, 'IMG_%d.JPG' % n)
        x, y = c * CELL, r * (CELL + LABEL)
        im = ImageOps.exif_transpose(Image.open(p)).convert('RGB')
        im.thumbnail((CELL, CELL))
        sheet.paste(im, (x + (CELL - im.width) // 2, y + (CELL - im.height) // 2))
        d.text((x + 4, y + CELL + 4), '%s %d' % (g, n), fill=(240, 240, 240))
sheet.save('%s/cand.jpg' % OUT, quality=80)
print(sheet.size)
