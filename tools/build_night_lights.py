#!/usr/bin/env python3
"""夜間燈光底圖 · night-lights texture for the globe's day/night layer.

下載 NASA Earth Observatory 的 Black Marble 2016（Suomi NPP VIIRS 夜間燈光，0.1 度彩色圖，3600×1800；
NASA 影像是美國政府著作、在美國不受著作權保護），以「紅減 0.6 倍藍」取出偏白、偏黃的城市燈光（冰原、沙漠與海面偏藍，歸零），
縮成 2048×1024 的 JPEG：assets/img/globe/night_2k.jpg。地球儀在「晨昏線與夜間燈光」打開時才載入它，
夜側才看得到，日側不顯示。網站與單檔版的出處文字寫在 globe.js（attrNight）。

Downloads NASA Earth Observatory's Black Marble 2016 (Suomi NPP VIIRS night lights, 0.1-degree colour map,
3600×1800; NASA imagery is a US Government work, not under copyright in the US), keeps the white and yellow city lights as
"red − 0.6 × blue" (bluish ice, desert and sea drop to zero), and writes a 2048×1024 JPEG to assets/img/globe/night_2k.jpg. The
globe loads it only when "Day/night and city lights" is on and shows it on the night side only. The credit text
lives in globe.js (attrNight).

  python3 tools/build_night_lights.py            # 下載並產生 · download and build
  python3 tools/build_night_lights.py FILE.jpg   # 用已下載的檔案 · use a downloaded copy
"""
import os
import sys
import tempfile
import urllib.request

from PIL import Image, ImageChops, ImageFilter

URL = 'https://assets.science.nasa.gov/content/dam/science/esd/eo/images/imagerecords/144000/144898/BlackMarble_2016_01deg.jpg'
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets', 'img', 'globe', 'night_2k.jpg')
WARM, GAIN, GAMMA = 0.6, 2.5, 0.85            # 燈光＝紅減 0.6 倍藍：冰原、沙漠與海面偏藍（藍約為紅的兩倍）會歸零 · lights = red − 0.6 × blue; bluish ice, desert and sea drop to zero


def fetch(dst):
    req = urllib.request.Request(URL, headers={'User-Agent': 'windfarmTaiwan-build/1.0'})
    with urllib.request.urlopen(req, timeout=120) as r, open(dst, 'wb') as f:
        f.write(r.read())
    return dst


def main():
    if len(sys.argv) > 1:
        src = sys.argv[1]
    else:
        tmp = tempfile.mkdtemp(prefix='nightlights-')       # 下載檔放在獨立的空資料夾 · downloads go to their own empty folder
        src = fetch(os.path.join(tmp, 'BlackMarble_2016_01deg.jpg'))
    im = Image.open(src)
    if im.size != (3600, 1800):
        sys.exit(f'unexpected size {im.size}; expected the 0.1-degree map (3600×1800)')
    r, _, b = im.convert('RGB').split()
    warm = ImageChops.subtract(r, b.point(lambda v: round(WARM * v)))      # 負值歸零 · negatives clip to zero
    warm = warm.point(lambda v: min(255, round(v * GAIN)))
    g = warm.resize((2048, 1024), Image.LANCZOS).filter(ImageFilter.GaussianBlur(0.5))
    g = g.point([min(255, round(255 * (v / 255) ** GAMMA)) for v in range(256)])
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    g.save(OUT, 'JPEG', quality=82, optimize=True, progressive=True)
    h = g.histogram(); lit = sum(h[16:]) / sum(h)
    print(f'wrote {os.path.relpath(OUT)}  {os.path.getsize(OUT) / 1024:.0f} kB  lit pixels {lit:.1%}')


if __name__ == '__main__':
    main()
