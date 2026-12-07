#!/usr/bin/env python3
# LionPhotos — Copyright (C) 2026 LionPhotos Team. Created and conceived by Daniel Michelon De Carli.
# Licensed under the MIT License. See LICENSE in the project root.
"""The demonstration collection of the README screenshots (tools/readme-shots.js).

Downloads the public-domain photos credited at the end of README.md (WordPress Photo Directory, CC0)
and lays them out as a collection: one folder per trip inside the year it starts, named
IMG_<date>_<n>.jpg, at most 2048 px, their EXIF kept; Lake Garda loose in 2026; two old copies in
"Backup antigo" (for Repeated files). Beside it, an "SD card" with photos the collection has, four it
lacks and one it keeps in another folder (for Sync and Backup).

    python3 tools/make-demo.py <dir>      →  <dir>/Photos and <dir>/SD card
"""
import datetime, glob, json, os, re, shutil, subprocess, sys, warnings
from PIL import Image

warnings.filterwarnings('ignore')
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.abspath(sys.argv[1])
CACHE = os.path.join(OUT, '.originals')
os.makedirs(CACHE, exist_ok=True)


def get(url):
    return subprocess.run(['curl', '-sSL', '--max-time', '120', url], capture_output=True, check=True).stdout


# the photos, by group, as the README credits them
readme = open(os.path.join(ROOT, 'README.md'), encoding='utf-8').read()
credits = readme[readme.index('The photos in the screenshots'):]
photos = []
for line in credits.split('\n'):
    m = re.match(r'- \*\*(.+?):\*\*', line)
    if m:
        photos += [(m.group(1), pid) for pid in re.findall(r'wordpress\.org/photos/photo/([0-9a-f]+)/', line)]

items = []
for i, (group, pid) in enumerate(photos):
    have = [x for x in glob.glob(os.path.join(CACHE, pid + '.*')) if not x.endswith('.url')]
    if have:
        f, url = have[0], open(have[0] + '.url').read()
    else:
        html = get(f'https://wordpress.org/photos/photo/{pid}/').decode('utf-8', 'replace')
        urls = sorted(set(re.findall(r'https://pd\.w\.org/[^"\' ]+?\.(?:jpe?g|png)', html)))
        url = [u for u in urls if not re.search(r'-\d+x\d+\.|-rotated|-scaled', u)][0]
        f = os.path.join(CACHE, pid + os.path.splitext(url)[1])
        open(f, 'wb').write(get(url))
        open(f + '.url', 'w').write(url)
    ex = Image.open(f).getexif()
    d = ex.get_ifd(0x8769).get(36867) or ex.get(306)
    if d:
        dt = datetime.datetime.strptime(d.strip()[:19], '%Y:%m:%d %H:%M:%S')
    else:  # no date in the file: the month it was published, a day and an hour of the demonstration's own
        y, mo = url.split('/')[3:5]
        dt = datetime.datetime(int(y), int(mo), 9 + i % 6, 10 + i % 8, i * 7 % 60)
    items.append((group, pid, f, dt))


def save(im, ex, out, dt):
    w, h = im.size
    s = 2048 / max(w, h)
    if s < 1:
        im = im.resize((round(w * s), round(h * s)), Image.LANCZOS)
    im.convert('RGB').save(out, 'JPEG', quality=88, exif=ex.tobytes())
    os.utime(out, (dt.timestamp(), dt.timestamp()))


photos_dir = os.path.join(OUT, 'Photos')
card = os.path.join(OUT, 'SD card')
shutil.rmtree(photos_dir, ignore_errors=True)
shutil.rmtree(card, ignore_errors=True)
first = {}
for g, _, _, dt in items:
    first[g] = min(first.get(g, dt), dt)
count, made = {}, []
for g, pid, f, dt in items:
    key = dt.strftime('%Y%m%d')
    count[key] = count.get(key, 0) + 1
    fd = first[g]
    folder = os.path.join(photos_dir, '2026') if g == 'Lake Garda' else os.path.join(photos_dir, str(fd.year), fd.strftime('%Y-%m-%d') + '-' + g)
    os.makedirs(folder, exist_ok=True)
    out = os.path.join(folder, f'IMG_{key}_{count[key]:03d}.jpg')
    im = Image.open(f)
    save(im, im.getexif(), out, dt)
    made.append((g, pid, out, dt))
os.makedirs(os.path.join(photos_dir, 'Backup antigo'))
for g in ('Rome', 'Lisbon'):
    src = next(m for m in made if m[0] == g)[2]
    shutil.copy2(src, os.path.join(photos_dir, 'Backup antigo'))

# the SD card: three photos of Rome the collection has, four new ones (another framing, minutes later),
# and a photo of Lisbon the collection keeps in another folder
rome = [m for m in made if m[0] == 'Rome']
dst = os.path.join(card, '2019', '2019-12-15-Rome')
os.makedirs(dst)
for m in rome[:3]:
    shutil.copy2(m[2], dst)
for i, (g, pid, out, dt) in enumerate(rome[3:7]):
    im = Image.open(next(x[2] for x in items if x[1] == pid))
    w, h = im.size
    box = (int(w * .18), int(h * .12), int(w * .9), int(h * .84)) if i % 2 == 0 else (0, int(h * .2), int(w * .75), h)
    d = dt + datetime.timedelta(minutes=4)
    ex = im.getexif()
    ex[306] = d.strftime('%Y:%m:%d %H:%M:%S')
    ex.get_ifd(0x8769)[36867] = ex[306]
    save(im.crop(box), ex, os.path.join(dst, f'IMG_{d:%Y%m%d}_{101 + i}.jpg'), d)
os.makedirs(os.path.join(card, 'DCIM'))
shutil.copy2([m for m in made if m[0] == 'Lisbon'][3][2], os.path.join(card, 'DCIM'))
print(json.dumps({'photos': len(made) + 2, 'card': sum(len(f) for _, _, f in os.walk(card))}))
