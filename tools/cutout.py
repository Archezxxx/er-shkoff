# -*- coding: utf-8 -*-
"""Пункт 6: вырезаем чехлы из студийных кадров папки photo.

На сайте картинка чехла лежит прямо на фоне страницы, поэтому фотографию нельзя
поставить как есть: серый задник и тень выдали бы прямоугольник.

Границу ищем двумя признаками сразу, потому что по одному не выходит.
1. Перепад яркости. Задник гладкий, у него градиента почти нет, кромка чехла
   даёт скачок. Но у молочного чехла на светлом заднике скачок местами слабее
   шума — заливка просачивается внутрь и от чехла остаётся только контур.
2. Отличие от задника. Задник восстанавливаем построчно по крайним столбцам
   кадра — там всегда только фон. Всё, что отличается от своей строки задника
   сильнее порога, стеной становится независимо от градиента, и дыры в контуре
   закрываются.

Тень при этом пришлось бы считать частью чехла: она тоже отличается от задника.
Поэтому мягкую серую тень (темнее задника, но не сильно, и без цвета) стеной
не считаем — заливка проходит её насквозь и снимает вместе с фоном.

Запуск: python tools/cutout.py IMG_6905 clear IMG_6954 lucky ...
"""
import sys, os
import numpy as np
from PIL import Image, ImageOps
from scipy import ndimage as nd

SRC, DST = 'photo', 'public/cases'
WALL = 2.3      # порог перепада яркости (градиент нормирован по масштабу)
DIFF = 24       # порог отличия от задника, уровней
SHADE = 52      # насколько тень темнее задника
SAT = 20        # тень бесцветна: разброс каналов меньше этого
TALL = 1000
PAD = 0.035


def disk(r):
    y, x = np.ogrid[-r:r + 1, -r:r + 1]
    return x * x + y * y <= r * r


def cut(name, out):
    im = ImageOps.exif_transpose(Image.open(os.path.join(SRC, name + '.JPG'))).convert('RGB')
    im.thumbnail((1800, 1800))
    a = np.asarray(im, dtype=np.float32)
    h, w = a.shape[:2]
    gray = a @ np.array([0.299, 0.587, 0.114], dtype=np.float32)

    # Задник: гладкая поверхность второго порядка, подогнанная по рамке кадра.
    # Построчной медианы не хватает — у задника есть и горизонтальный перепад,
    # и половина фона тогда уходит в «стены».
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    yy /= h
    xx /= w
    basis = np.stack([np.ones_like(xx), xx, yy, xx * xx, xx * yy, yy * yy], axis=-1)

    frame = np.zeros((h, w), bool)
    bx, by = max(6, int(w * 0.05)), max(6, int(h * 0.06))
    frame[:, :bx] = frame[:, -bx:] = frame[:by] = True

    coef, *_ = np.linalg.lstsq(basis[frame], a[frame], rcond=None)
    bgmap = basis @ coef

    dist = np.abs(a - bgmap).max(axis=2)
    lum = np.array([0.299, 0.587, 0.114], dtype=np.float32)
    dark = gray - bgmap @ lum
    sat = a.max(axis=2) - a.min(axis=2)
    shadowish = (dark < 0) & (dark > -SHADE) & (sat < SAT)

    # Перепад берём в двух масштабах и нормируем на масштаб: мелкий ловит резкую
    # кромку, крупный — размытую кромку молочного чехла на светлом заднике,
    # которую на мелком масштабе не отличить от шума.
    grad = np.maximum(nd.gaussian_gradient_magnitude(gray, 1.2) * 1.2,
                      nd.gaussian_gradient_magnitude(gray, 3.0) * 3.0)
    wall = (grad > WALL) | ((dist > DIFF) & ~shadowish)

    lab, n = nd.label(~wall)
    edge = np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))
    bg = np.isin(lab, edge[edge > 0])

    obj = nd.binary_fill_holes(~bg)
    obj = nd.binary_closing(obj, disk(6))
    obj = nd.binary_fill_holes(obj)
    obj = nd.binary_opening(obj, disk(3))

    # Стол, на котором стоит чехол, светлее подогнанного задника и потому тоже
    # становится стеной — снизу кадра остаётся широкая тонкая полоса. Убираем её
    # размыканием вертикальной линией: полоса по высоте тонкая и не выживает, а
    # чехол высокий, его форма восстанавливается почти без потерь.
    obj = nd.binary_opening(obj, np.ones((max(9, int(h * 0.10)), 1), bool))

    # Остаток полосы у самого основания уходит по ширине: чехол занимает свой
    # столбец кадра, а стол тянется далеко в сторону. В нижней пятой части кадра
    # оставляем только то, что попадает в габарит чехла, снятый выше по кадру.
    ys0 = np.nonzero(obj.any(axis=1))[0]
    if len(ys0):
        cut_y = ys0.min() + int((ys0.max() - ys0.min()) * 0.80)
        span = np.nonzero(obj[:cut_y].any(axis=0))[0]
        if len(span):
            keep = np.zeros(w, bool)
            grow = max(4, int((span.max() - span.min()) * 0.04))
            keep[max(0, span.min() - grow):span.max() + grow + 1] = True
            obj[cut_y:] &= keep[None, :]

    lab, n = nd.label(obj)
    if n > 1:
        sizes = nd.sum(obj, lab, range(1, n + 1))
        obj = lab == (int(np.argmax(sizes)) + 1)
    obj = nd.binary_fill_holes(obj)

    # Под чехлом остаётся подставка — освещённый стол в габарите самого чехла.
    # Ни по ширине, ни по яркости её не отделить: она и шириной с основание, и
    # светлая, как молочный чехол. Зато стык чехла со столом — это резкая
    # горизонтальная кромка во всю ширину силуэта, а печать на чехле такой
    # кромки не даёт: её перепады узкие. Ищем в нижней четверти силуэта строку
    # с самым сильным вертикальным перепадом, усреднённым по ширине, и режем.
    gy = np.abs(nd.sobel(gray, axis=0))
    wid = obj.sum(axis=1)
    ys0 = np.nonzero(wid)[0]
    if len(ys0):
        lo, hi = ys0.min(), ys0.max()
        z0 = lo + int((hi - lo) * 0.75)
        cnt = np.maximum(wid[z0:hi + 1], 1)
        score = (gy[z0:hi + 1] * obj[z0:hi + 1]).sum(axis=1) / cnt
        score[wid[z0:hi + 1] < wid.max() * 0.55] = 0
        # Чехол стоит с наклоном, его кромка в кадре не строго горизонтальна,
        # поэтому самая сильная строка приходится на середину наклона. Опускаем
        # рез на пару процентов высоты, иначе у основания срезается угол.
        if score.max() > 0:
            obj[z0 + int(np.argmax(score)) + int((hi - lo) * 0.05):] = False

    obj = nd.binary_fill_holes(obj)
    obj = nd.median_filter(obj, size=7)          # сглаживаем зубцы контура

    ys, xs = np.nonzero(obj)
    if not len(ys):
        raise SystemExit('пусто: ' + name)

    # мягкая кромка: размываем маску и берём узкую полосу перехода
    soft = nd.gaussian_filter(obj.astype(np.float32), 1.1)
    alpha = np.clip((soft - 0.42) / 0.22, 0, 1)

    rgba = np.dstack([a, alpha * 255]).astype(np.uint8)
    y0, y1, x0, x1 = ys.min(), ys.max(), xs.min(), xs.max()
    m = int(max(y1 - y0, x1 - x0) * PAD)
    y0, y1 = max(0, y0 - m), min(h, y1 + m + 1)
    x0, x1 = max(0, x0 - m), min(w, x1 + m + 1)

    res = Image.fromarray(rgba[y0:y1, x0:x1], 'RGBA')
    if res.height > TALL:
        res = res.resize((round(res.width * TALL / res.height), TALL), Image.LANCZOS)
    os.makedirs(DST, exist_ok=True)
    # WebP, а не PNG: это фотографии, и в PNG каждая весила бы под полмегабайта,
    # а на главной рулетка грузит сразу все чехлы. Прозрачность WebP держит.
    path = os.path.join(DST, out + '.webp')
    res.save(path, quality=86, method=6)
    print('%-10s -> %-24s %dx%d  %d KB' %
          (name, out + '.webp', res.width, res.height, os.path.getsize(path) // 1024))


pairs = sys.argv[1:]
for i in range(0, len(pairs), 2):
    cut(pairs[i], pairs[i + 1])
