# -*- coding: utf-8 -*-
# Контактные листы по папке photo: чтобы глазами отобрать удачные кадры (пункт 6).
import io, os, sys
from PIL import Image, ImageOps, ImageDraw

SRC = 'photo'
OUT = 'tools/sheets'
COLS, ROWS = 6, 8
CELL = 200
LABEL = 18

os.makedirs(OUT, exist_ok=True)
names = sorted(n for n in os.listdir(SRC) if n.lower().endswith(('.jpg', '.jpeg', '.png')))
per = COLS * ROWS
sheets = (len(names) + per - 1) // per

for si in range(sheets):
    chunk = names[si * per:(si + 1) * per]
    rows = (len(chunk) + COLS - 1) // COLS
    sheet = Image.new('RGB', (COLS * CELL, rows * (CELL + LABEL)), (24, 24, 24))
    draw = ImageDraw.Draw(sheet)
    for i, n in enumerate(chunk):
        x, y = (i % COLS) * CELL, (i // COLS) * (CELL + LABEL)
        try:
            im = ImageOps.exif_transpose(Image.open(os.path.join(SRC, n))).convert('RGB')
            im.thumbnail((CELL, CELL))
            sheet.paste(im, (x + (CELL - im.width) // 2, y + (CELL - im.height) // 2))
        except Exception as e:
            draw.text((x + 6, y + 6), 'err', fill=(255, 80, 80))
        draw.text((x + 4, y + CELL + 3), n.replace('IMG_', '').replace('.JPG', ''), fill=(230, 230, 230))
    path = '%s/sheet%02d.jpg' % (OUT, si + 1)
    sheet.save(path, quality=72)
    print(path, sheet.size, len(chunk), chunk[0], '->', chunk[-1])
