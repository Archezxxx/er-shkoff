# -*- coding: utf-8 -*-
# Проверка вырезки: кладём на светлый и тёмный фон сайта.
import os, sys
from PIL import Image, ImageDraw
D = sys.argv[1] if len(sys.argv) > 1 else 'tools/try'
names = sorted(n for n in os.listdir(D) if n.endswith('.png'))
H, W = 460, 300
sheet = Image.new('RGB', (W * len(names), H * 2 + 22), (245, 243, 238))
d = ImageDraw.Draw(sheet)
d.rectangle([0, H, sheet.width, H * 2], fill=(20, 20, 22))
for i, n in enumerate(names):
    im = Image.open(os.path.join(D, n)).convert('RGBA')
    im.thumbnail((W - 20, H - 20))
    for row in (0, 1):
        sheet.paste(im, (i * W + (W - im.width) // 2, row * H + (H - im.height) // 2), im)
    d.text((i * W + 6, H * 2 + 5), n, fill=(20, 20, 20))
sheet.save(D + '/_check.jpg', quality=88)
print(D + '/_check.jpg', sheet.size)
