#!/bin/bash
# the release kit: poster, album, book, then one file that is all of them plus the game. ./build.sh VERSION
# needs: pip install playwright cairocffi opencv-python numpy pikepdf pypdfium2 pypdf pillow fonttools brotli · ffmpeg · Chrome
set -e; cd "$(dirname "$0")"; export KIT="${KIT:-$PWD/out}"; mkdir -p "$KIT/wav" ~/.fonts
python3 - <<'P'
from fontTools.ttLib import TTFont
import glob,os
for f in glob.glob('../../src/fonts/*.woff2'):
    t=TTFont(f); t.flavor=None; b=os.path.basename(f)[:-6]
    for r in t['name'].names:
        if r.nameID in (1,4,6,16): r.string='Bordee'+b
    t.save(os.path.expanduser(f'~/.fonts/bordee_{b}.ttf'))
P
fc-cache -f; python3 poster.py; python3 album.py; python3 dump.py > /dev/null; python3 histpics.py; python3 bookshots.py; python3 book.py "$1"; python3 mp3.py
python3 ../../../../tools/polyglot/polyglot.py --html ../../bordee.html --pdf "$KIT/book.pdf" --mp3 "$KIT/album.mp3" --png "$KIT/poster_full.png" --out ../../release --name La_Grande_Embordee --title "La Grande Embordee"
python3 ../../../../tools/polyglot/check_html.py ../../release/La_Grande_Embordee.html
