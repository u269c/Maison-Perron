#!/usr/bin/env python3
"""One file, four readers. polyglot.py --html G.html --pdf B.pdf --mp3 M.mp3 --png P.png --out DIR --name NAME

  PNG  starts at byte 0, ends at IEND, skips chunks it doesn't know.
  PDF  looks for %PDF- in the first 1024 bytes and finds its index from the end.
  MP3  skips bytes until the first frame: the music is the first object inside the PDF, 200 bytes in.
  HTML reads from the top; everything that isn't the game sits in comments.

  [PNG signature][IHDR][chunk htMl: <!doctype html><meta><!-- %PDF, the mp3, the book --> the game <!--][IDAT][IEND][xref][%%EOF][ID3v1: --><!--]
"""
import argparse, os, re, struct, subprocess, sys, tempfile, zlib
import pikepdf
CLOSE = (b'-->', b'--!>')
def chunk(t, d): return struct.pack('>I', len(d)) + t + d + struct.pack('>I', zlib.crc32(t + d))
def clean(b): return not any(c in b for c in CLOSE)
def png_parts(path):
    b = open(path, 'rb').read(); i, P, dat = 8, [], b''
    while i < len(b):
        n, t = struct.unpack('>I4s', b[i:i + 8]); d = b[i + 8:i + 8 + n]; i += 12 + n
        if t == b'IDAT': dat += d
        elif t in (b'IHDR', b'PLTE'): P.append((t, d))
    raw = zlib.decompress(dat)
    for lv in (9, 8, 7, 6, 5):
        for sz in (1 << 20, 777777, 500009):
            z = zlib.compress(raw, lv); C = b''.join(chunk(b'IDAT', z[k:k + sz]) for k in range(0, len(z), sz))
            if clean(C): return P, C
    raise SystemExit('png: no clean encoding')
def pdf_parts(path):
    """body from %PDF- to the last endobj, the offset of each object, and the trailer"""
    for q in range(12):
        with tempfile.NamedTemporaryFile(suffix='.pdf') as t:
            p = pikepdf.open(path); p.docinfo['/Pad'] = 'x' * (q * 7 + 1)
            for o in p.objects:   # a picture or a font that happens to hold "-->": pack it once more, a little differently each try
                if isinstance(o, pikepdf.Stream) and not clean(o.read_raw_bytes()):
                    r, f = o.read_raw_bytes(), o.get('/Filter'); f = [] if f is None else list(f) if isinstance(f, pikepdf.Array) else [f]
                    if f == [pikepdf.Name('/FlateDecode')]: r, f = zlib.decompress(r), []
                    for lv in (9, 6, 5, 4, 3, 2, 1):
                        z = zlib.compress(r, lv)
                        if clean(z): break
                    o.write(z, filter=pikepdf.Array([pikepdf.Name('/FlateDecode')] + f), decode_parms=None)
            p.save(t.name, object_stream_mode=pikepdf.ObjectStreamMode.disable, compress_streams=False, stream_decode_level=pikepdf.StreamDecodeLevel.none, static_id=True); b = open(t.name, 'rb').read()
        x = int(re.search(rb'startxref\s+(\d+)\s+%%EOF\s*$', b).group(1)); body, tail = b[:x], b[x:]
        if clean(body): break
    else: raise SystemExit('pdf: no clean encoding')
    m = re.match(rb'xref\s+0 (\d+)\s+', tail); n = int(m.group(1)); E = tail[m.end():m.end() + 20 * n]; T = re.search(rb'trailer\s*(<<.*>>)\s*startxref', tail, re.S).group(1)
    head = body.index(b'\n', body.index(b'\n') + 1) + 1   # %PDF-1.x and the binary comment
    return body[:head], body[head:], [(int(E[k * 20:k * 20 + 10]), E[k * 20 + 10:k * 20 + 15], E[k * 20 + 17:k * 20 + 18]) for k in range(n)], T
def build(a):
    mp3 = open(a.mp3, 'rb').read(); assert clean(mp3), 'mp3: "-->" in the music; encode it again with another gain'
    game = open(a.html, encoding='utf-8').read(); game = re.sub(r'^\s*<!doctype html>', '', game, flags=re.I)
    P, idat = png_parts(a.png); head, body, X, T = pdf_parts(a.pdf); N = len(X)
    music = b'%d 0 obj\n<</Type/EmbeddedFile/Subtype/audio#2Fmpeg/Length %d>>stream\n' % (N, len(mp3)) + mp3 + b'\nendstream\nendobj\n'; shift = len(music)
    # the bytes before the doctype show up as text: the first script sweeps them (and this page is in quirks mode)
    sweep = '<script>for(const n of[...document.body.childNodes])if(n.nodeType===3)n.remove()</script>'
    pre = b'<!doctype html><meta charset=utf-8><!--'; html = pre + head + music + body + b'-->' + (sweep + game).encode() + b'<!--'
    out = b'\x89PNG\r\n\x1a\n' + b''.join(chunk(*p) for p in P); base = len(out) + 8 + len(pre); out += chunk(b'htMl', html) + idat + chunk(b'IEND', b'')
    assert out[base:base + 5] == b'%PDF-' and base < 1000
    L = [b'xref\n0 %d\n' % (N + 1)] + [b'%010d %s %s \n' % (o + shift if k == b'n' else o, g, k) for o, g, k in X] + [b'%010d 00000 n \n' % len(head)]
    x = len(out) - base; T = re.sub(rb'/Size \d+', b'/Size %d' % (N + 1), T); out += b''.join(L) + b'trailer\n' + T + b'\nstartxref\n%d\n%%%%EOF\n' % x
    f = lambda s, n: s.encode('latin-1', 'replace')[:n].ljust(n, b'\0'); out += b'TAG' + f(a.title, 30) + f(a.artist, 30) + f(a.title, 30) + a.year.encode() + f('--><!--', 30) + bytes([80])
    os.makedirs(a.out, exist_ok=True); F = {}
    for e in ('html', 'pdf', 'mp3', 'png'): F[e] = os.path.join(a.out, f'{a.name}.{e}'); open(F[e], 'wb').write(out)
    return F, len(out)
def check(F, a):
    ok = True
    def say(n, v, *x):
        nonlocal ok; ok &= bool(v); print('ok ' if v else 'BAD', n, *x)
    import pypdfium2, pypdf; d = pypdfium2.PdfDocument(F['pdf']); n0 = len(pypdfium2.PdfDocument(a.pdf)); [d[i].render(scale=.2) for i in range(len(d))]; say('pdf, Chrome\'s reader', len(d) == n0, len(d), 'pages'); r = pypdf.PdfReader(F['pdf'], strict=False); say('pdf, pypdf', len(r.pages) == n0)
    if not subprocess.run(['which', 'pdfinfo'], capture_output=True).returncode: q = subprocess.run(['pdfinfo', F['pdf']], capture_output=True, text=True); say('pdf, poppler', f'Pages:           {n0}' in q.stdout, q.stderr[:120])
    if not subprocess.run(['which', 'mutool'], capture_output=True).returncode: q = subprocess.run(['mutool', 'info', F['pdf']], capture_output=True, text=True); say('pdf, mupdf', f'Pages: {n0}' in q.stdout, q.stderr[:160])
    from PIL import Image, ImageChops; im = Image.open(F['png']); im.load(); say('png', ImageChops.difference(im.convert('RGB'), Image.open(a.png).convert('RGB')).getbbox() is None, im.size)
    D = lambda p, *o: subprocess.run(['ffmpeg', '-v', 'error', *o, '-i', p, '-map', '0:a', '-f', 's16le', '-'], capture_output=True).stdout
    say('mp3, every second', abs(len(D(F['mp3'], '-f', 'mp3')) - len(D(a.mp3))) < 40000, len(D(a.mp3)) // 1000, 'kB of sound')
    b = open(F['html'], 'rb').read(); say('same bytes', all(open(p, 'rb').read() == b for p in F.values()), f'{len(b) / 1e6:.1f} MB'); return ok
if __name__ == '__main__':
    p = argparse.ArgumentParser()
    for k in ('html', 'pdf', 'mp3', 'png', 'out', 'name'): p.add_argument('--' + k, required=True)
    p.add_argument('--title', default=''); p.add_argument('--artist', default='Les Productions Maison Perron'); p.add_argument('--year', default='2026'); a = p.parse_args(); a.title = a.title or a.name
    F, n = build(a); sys.exit(0 if check(F, a) else 1)
