import pathlib
root = pathlib.Path(__file__).resolve().parent.parent
src = root / 'src'
js = '\n'.join((src / f).read_text() for f in ['core.js', 'years.js', 'art.js', 'trucks.js', 'profil.js', 'autos.js', 'ink.js', 'street.js', 'sim.js', 'damage.js', 'dash.js', 'jobs.js', 'radio.js', 'life.js', 'trophies.js', 'career.js', 'crew.js', 'fleet.js', 'convoy.js', 'coney.js', 'dindes.js', 'summer.js', 'company.js', 'bids.js', 'rewards.js', 'story.js', 'saga.js', 'night.js', 'dawn.js', 'lueur.js', 'lux.js', 'page.js', 'voice.js', 'room.js', 'places.js', 'cat.js', 'home.js', 'panels.js', 'setup.js', 'aide.js', 'nids.js', 'histoire.js', 'musique.js', 'office.js', 'desk.js', 'gens.js', 'choices.js', 'debug.js', 'game.js'])
import base64
faces = '\n'.join('@font-face{font-family:"%s";src:url(data:font/woff2;base64,%s) format("woff2");font-weight:%s}' % (n, base64.b64encode((src / 'fonts' / (f + '.woff2')).read_bytes()).decode(), w) for n, f, w in [('Perron', 'ui', '100 900'), ('PerronMono', 'mo', '100 800'), ('Affiche', 'os', '200 700'), ('Therese', 'th', '400'), ('Louise', 'lo', '400')])
html = f'''<!doctype html>
<html lang="fr-CA">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="apple-mobile-web-app-capable" content="yes">
<title>La Grande Embordée · Les Productions Maison Perron</title>
<style>
/* Inter, JetBrains Mono, Oswald, Playwrite CA, Patrick Hand: subsets, SIL Open Font License 1.1 */
{faces}
html,body{{margin:0;height:100%;background:#05070c;overflow:hidden}}
body{{display:flex;align-items:center;justify-content:center}}
canvas{{image-rendering:pixelated;image-rendering:crisp-edges;display:block}}
</style>
</head>
<body>
<canvas id="c" width="960" height="540" tabindex="0" aria-label="La Grande Embordée: drive a 1965 pickup and plow driveways on a Montréal street"></canvas>
<script>
{js}
</script>
</body>
</html>
'''
out = root / 'bordee.html'; out.write_text(html); print(len(html))
