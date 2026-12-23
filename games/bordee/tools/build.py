import pathlib
root = pathlib.Path(__file__).resolve().parent.parent
src = root / 'src'
js = '\n'.join((src / f).read_text() for f in ['core.js', 'art.js', 'street.js', 'sim.js', 'damage.js', 'dash.js', 'jobs.js', 'radio.js', 'life.js', 'trophies.js', 'career.js', 'crew.js', 'rewards.js', 'story.js', 'night.js', 'debug.js', 'game.js'])
html = f'''<!doctype html>
<html lang="fr-CA">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="apple-mobile-web-app-capable" content="yes">
<title>La Grande Embordée · Les Productions Maison Perron</title>
<style>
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
