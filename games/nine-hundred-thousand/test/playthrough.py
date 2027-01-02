"""A bot plays the story from a given act to an ending. Argument: a JSON list of runs."""
import os, pathlib
GAME = (pathlib.Path(__file__).resolve().parent.parent / 'nine-hundred-thousand.html').as_uri()
CHROME = dict(executable_path=os.environ['CHROME']) if os.environ.get('CHROME') else {}
import json,sys
from playwright.sync_api import sync_playwright
bot=open(pathlib.Path(__file__).with_name('bot.js')).read();brain=open(pathlib.Path(__file__).with_name('brain.js')).read()
with sync_playwright() as p:
    b=p.chromium.launch(**CHROME, args=['--no-sandbox']); 
    for o in json.loads(sys.argv[1] if len(sys.argv) > 1 else '[{"seed":1,"max":9000,"gun":1,"pad":1}]'):
        pg=b.new_page(viewport={'width':1280,'height':720}); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e))); pg.goto(GAME); pg.wait_for_function("()=>scene==='title'",timeout=20000); pg.evaluate('()=>{window.requestAnimationFrame=()=>0;'+brain+'}'); pg.evaluate("()=>{loop=()=>{}}") if False else None
        try: r=pg.evaluate(f"({bot})({json.dumps(o)})"); print(json.dumps(o)); print(' | '.join(r.pop('log'))); print(json.dumps(r))
        except Exception as e: print(json.dumps(o),'ERR',str(e)[:900])
        if errs: print('pageerr',errs[:2])
        pg.close()
