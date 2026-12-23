// ── THE TRUCK RADIO · real stations, live ───────────────────────────────────────────────
// The list comes from Radio Browser (api.radio-browser.info), a free, community-run directory; the sound comes straight from
// each station's own public stream. Nothing is fetched until the player turns the knob. Needs the internet, and a page that
// lets the game out: the downloaded file and GitHub Pages do, a Claude artifact doesn't.
const RSRV = ['https://de1.api.radio-browser.info', 'https://fi1.api.radio-browser.info', 'https://nl1.api.radio-browser.info', 'https://at1.api.radio-browser.info'];
const BANDS = [['Coney Island', 'CA'], ['Québec', 'CA'], ['France', 'FR'], ['Belgique', 'BE'], ['Haïti', 'HT'], ['Sénégal', 'SN'], ['Brasil', 'BR'], ['Italia', 'IT'], ['Ísland', 'IS'], ['日本', 'JP'], ['USA', 'US'], ['UK', 'GB']];
const MTL = /montr[eé]al|ckut|cism|cibl|chom|cjlo|cjad|ckoi|cbf|cbm\b|98[.,]5|centre-ville|cpam|ckvl|radio vm|rouge.*107|\bmtl\b/i, QC = /qu[eé]bec|montr[eé]al|saguenay|gatineau|sherbrooke|trois-rivi|laval|estrie/i;
const Radio = { el: null, on: false, band: 0, i: 0, lists: {}, st: '', show: 0, fails: 0, tok: 0,
  async list(b) {
    const k = BANDS[b][0]; if (this.lists[k]) return this.lists[k];
    const cc = BANDS[b][1], q = `/json/stations/search?countrycode=${cc}&hidebroken=true&is_https=true&order=clickcount&reverse=true&limit=${b < 2 ? 500 : 60}`; let raw = null;
    for (const s of RSRV) { try { const c = new AbortController(), t = setTimeout(() => c.abort(), 6000), r = await fetch(s + q, { signal: c.signal }); clearTimeout(t); if (r.ok) { raw = await r.json(); this.srv = s; break; } } catch (e) { /* next mirror */ } }
    if (!Array.isArray(raw)) return null;
    const nearMtl = (s) => s.geo_lat && Math.hypot(s.geo_lat - 45.51, (s.geo_long + 73.57) * 0.7) < 0.35, seen = new Set();
    const L = raw.filter((s) => { const u = String(s.url_resolved || s.url || ''), n = String(s.name || '').trim(); if (!/^https:\/\//.test(u) || s.hls || /\.m3u8/i.test(u) || !n || seen.has(n.toLowerCase())) return false;
      if (b === 0 && !(MTL.test(n) || /montr[eé]al/i.test(s.state + ' ' + s.tags) || nearMtl(s))) return false; if (b === 1 && (!(QC.test(s.state + ' ' + s.tags + ' ' + n)) || MTL.test(n) || nearMtl(s))) return false; seen.add(n.toLowerCase()); return true; })
      .map((s) => ({ id: String(s.stationuuid || ''), name: String(s.name).trim().slice(0, 34), url: s.url_resolved || s.url })).slice(0, 40);
    this.lists[k] = L; return L;
  },
  async tune() {   // play whatever band and station the knob is on
    const tok = ++this.tok; this.show = 5; this.st = 'tune'; if (!this.el) { this.el = new window.Audio(); this.el.preload = 'none'; this.el.addEventListener('playing', () => { this.st = 'play'; this.fails = 0; this.show = 5; }); this.el.addEventListener('error', () => this.bad()); }
    this.el.pause(); const L = await this.list(this.band); if (tok !== this.tok || !this.on) return;
    if (!L) { this.st = 'net'; this.on = false; this.show = 8; return; } if (!L.length) { this.st = 'none'; return; }
    this.i = ((this.i % L.length) + L.length) % L.length; const s = L[this.i]; this.name = s.name; this.el.src = s.url; this.el.volume = 0.55; clearTimeout(this.to); this.to = setTimeout(() => { if (tok === this.tok && this.st === 'tune') this.bad(); }, 9000);
    try { await this.el.play(); } catch (e) { if (tok === this.tok && e && e.name === 'NotAllowedError') { this.st = 'click'; } }
    if (s.id && this.srv && tok === this.tok) fetch(this.srv + '/json/url/' + encodeURIComponent(s.id)).catch(() => {});   // the directory asks apps to count plays
    Save.d.radio = [this.band, this.i]; Save.store();
  },
  bad() { if (!this.on) return; if (++this.fails > 5) { this.st = 'dead'; this.show = 6; return; } this.i++; this.tune(); },   // dead air: next station
  off() { this.on = false; this.tok++; clearTimeout(this.to); if (this.el) { this.el.pause(); this.el.removeAttribute('src'); this.el.load(); } this.show = 1.5; this.st = 'off'; },
  knob(e) {
    if (e.rd) { if (this.on) this.off(); else { if (Save.d.radio) [this.band, this.i] = Save.d.radio; this.on = true; this.fails = 0; this.tune(); } Audio.blip(); return; }
    if (!e.rl && !e.rr && !e.ru) return; this.fails = 0; Audio.blip(); if (!this.on) { this.on = true; if (Save.d.radio) [this.band, this.i] = Save.d.radio; }
    else if (e.ru) { this.band = (this.band + 1) % BANDS.length; this.i = 0; } else this.i += e.rr ? 1 : -1; if (this.i < 0) this.i += (this.lists[BANDS[this.band][0]] || [0]).length; this.tune();
  },
  draw(dt = 1 / 60) {   // a little chrome readout under the cash
    this.show = Math.max(0, this.show - dt); if (!this.on && this.show <= 0) return; const big = this.show > 0, s = { tune: '…', play: '', net: T('rdNet'), none: T('rdNone'), dead: T('rdNone'), click: T('rdClick'), off: 'OFF' }[this.st];
    const a = this.st === 'net' ? s : '♪ ' + BANDS[this.band][0] + (this.st === 'off' ? ' · OFF' : ' · ' + (s || this.name) + (this.st === 'tune' ? ' ' + (this.name || '') : '')); ctx.font = `800 ${big ? 15 : 12}px ${UIF}`; const w = Math.min(420, ctx.measureText(a).width + 22), h = big ? 28 : 22, x = VW - 12 - w;
    fadeFor('radio', x, 60, w, h); ctx.fillStyle = 'rgba(16,18,22,0.9)'; rrect(ctx, x, 60, w, h, 7); ctx.fill(); ctx.strokeStyle = big ? '#ffb84a' : 'rgba(255,255,255,0.2)'; ctx.lineWidth = 1.5; ctx.stroke(); ctx.save(); ctx.beginPath(); ctx.rect(x + 6, 60, w - 12, h); ctx.clip(); txt(a, x + 11, 61 + h / 2, big ? 15 : 12, this.st === 'net' || this.st === 'dead' ? '#ff8a7e' : '#ffd9a0', 'left', 800); ctx.restore(); ctx.globalAlpha = 1;
  } };
