// Server hry bez závislostí (Node 22+). Spustenie: ADMIN_PASSWORD=... node server.js
const http = require('http'), fs = require('fs'), path = require('path'), crypto = require('crypto'), zlib = require('zlib');
const G = require('./game-state'), IG = require('./instagram'), { parseCommand, CITIES, canonCity } = require('./parse');
const PORT = process.env.PORT || 3000, PASS = process.env.ADMIN_PASSWORD || '';
const PUB = fs.existsSync(path.join(__dirname, 'public')) ? path.join(__dirname, 'public') : __dirname, NAME = process.env.GAME_NAME || 'Aréna followerov';
const FILES = { '/': 'index.html', '/admin': 'admin.html', '/reel': 'index.html', '/sukromie': 'sukromie.html', '/core.js': 'core.js', '/app.js': 'app.js', '/studio.js': 'studio.js', '/audio.js': 'audio.js' };
const fails = new Map(), joins = new Map();
const ipOf = req => String(req.headers['x-forwarded-for'] || req.socket.remoteAddress).split(',').pop().trim();
// max 5 nových bojovníkov z jednej adresy za hodinu (ochrana proti spamu)
function joinLimited(ip) { const now = Date.now(), a = (joins.get(ip) || []).filter(t => now - t < 36e5); const full = a.length >= 5; if (!full) a.push(now); joins.set(ip, a); return full; }
// odpovede nad 2 kB sa komprimujú (zoznam tisícok bojovníkov by inak mal stovky kB); rovnaká odpoveď sa komprimuje len raz
const gz = new Map();
const out = (res, code, data, type) => {
  const body = type ? data : JSON.stringify(data), h = { 'Content-Type': type || 'application/json; charset=utf-8', 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer', 'Cache-Control': 'no-store' };
  if (body.length > 2048 && /\bgzip\b/.test(String(res.req && res.req.headers['accept-encoding'] || ''))) {
    let z = gz.get(body); if (!z) { if (gz.size > 8) gz.clear(); z = zlib.gzipSync(body); gz.set(body, z); }
    h['Content-Encoding'] = 'gzip'; h.Vary = 'Accept-Encoding'; res.writeHead(code, h); return res.end(z);
  }
  res.writeHead(code, h); res.end(body);
};
const read = req => new Promise((ok, no) => { const c = []; let n = 0; req.on('data', d => { n += d.length; if (n > 1e6) { no(new Error('big')); req.destroy(); } else c.push(d); }); req.on('end', () => ok(Buffer.concat(c))); req.on('error', no); });
const same = (a, b) => crypto.timingSafeEqual(crypto.createHash('sha256').update(a).digest(), crypto.createHash('sha256').update(b).digest());
function isAdmin(req) {
  const ip = ipOf(req);
  const f = fails.get(ip) || { n: 0, at: 0 };
  if (f.n >= 10 && Date.now() - f.at < 6e5) return false;
  const ok = PASS.length > 0 && same(String(req.headers.authorization || ''), 'Bearer ' + PASS);
  if (ok) fails.delete(ip); else fails.set(ip, { n: (Date.now() - f.at < 6e5 ? f.n : 0) + 1, at: Date.now() });
  return ok;
}
const BOTS = ['skriatok', 'halusky', 'bryndza', 'zbojnik', 'kapusta', 'juraj', 'mia', 'tomi', 'laura'];
function admin(a, d) {
  const S = G.S;
  if (a === 'running') { G.tick(); S.running = !!d.value; if (S.running && !S.round.elapsed) G.newRound(false); S.v++; } // zdravie sa prispôsobí počtu pri štarte kola
  else if (a === 'newRound') G.newRound(false);
  else if (a === 'newSeason') { S.round.farms = 3; S.round.boss = 0; S.round.season++; S.fighters.forEach(f => f.dmg = f.hits = 0); S.event = null; G.newRound(false); }
  else if (a === 'hp') { const v = Math.max(1000, Math.min(1e10, Math.round(Number(d.value) || 0))); S.minHp = v; S.round.hp0 = v; S.round.hp = v; S.round.elapsed = 0; }
  else if (a === 'settings') { for (const k of ['replyComments', 'autoJoin']) if (k in d) S.settings[k] = !!d[k]; for (const k of ['webUrl', 'igHandle']) if (k in d) S.settings[k] = String(d[k]).trim().replace(/\/+$/, '').slice(0, 200); S.v++; }
  else if (a === 'add') {
    let added = 0; const bad = [];
    for (const line of String(d.lines || '').split('\n').map(x => x.trim()).filter(Boolean).slice(0, 500)) {
      const m = line.match(/^@?([\w.]+)[\s:,-]+(.*)$/), cmd = m && parseCommand('boj ' + m[2]);
      if (cmd && G.upsert({ name: m[1], ...cmd, verified: true })) added++; else bad.push(line);
    }
    G.touch(); return { added, bad };
  }
  else if (a === 'bots') { for (let i = 0; i < 25; i++) G.upsert({ name: BOTS[i % 9] + crypto.randomInt(10000), city: ['Bratislava', 'Košice', 'Žilina', 'Nitra', 'Brno', 'Prešov'][crypto.randomInt(6)], bot: true }); }
  else if (a === 'clearBots') { S.fighters = S.fighters.filter(f => !f.bot); S.v++; }
  else if (a === 'remove') G.remove(String(d.id), !!d.ban);
  else if (a === 'mute') { const f = S.fighters.find(x => x.id === d.id); if (f) { f.say = ''; S.v++; } }
  else if (a === 'unban') S.banned = S.banned.filter(x => x !== d.name);
  else if (a === 'subscribe') return IG.subscribe();
  else throw new Error('Neznáma akcia');
  G.save(); return {};
}
const server = http.createServer(async (req, res) => {
  try {
    const u = new URL(req.url, 'http://x'), p = u.pathname;
    if (req.method === 'GET' && FILES[p]) { const js = FILES[p].endsWith('.js'), body = fs.readFileSync(path.join(PUB, FILES[p]), 'utf8'); return out(res, 200, js ? body : body.replaceAll('{{NAME}}', NAME), js ? 'text/javascript; charset=utf-8' : 'text/html; charset=utf-8'); }
    if (p === '/api/state') return out(res, 200, G.publicState());
    if (p === '/api/cities') return out(res, 200, CITIES);
    if (p === '/api/city') return out(res, 200, { city: canonCity(u.searchParams.get('q') || '') });
    if (p === '/api/poke' && req.method === 'POST') { const d = JSON.parse(await read(req)); return out(res, 200, { ok: G.poke(String(d.id || ''), ipOf(req)) }); }
    if (p === '/api/fighters') return out(res, 200, { v: G.S.v, list: G.S.fighters.map(G.pub) });
    if (p === '/api/me') {
      const t = String(req.headers['x-token'] || ''), f = t && G.S.fighters.find(x => x.token === t);
      if (!f) return out(res, 404, { error: 'Neplatný odkaz' });
      if (req.method === 'POST') { const d = JSON.parse(await read(req)); if (d.delete) { G.remove(f.id); return out(res, 200, { ok: true }); } G.upsert({ name: f.name, ci: d.ci, wi: d.wi, hi: d.hi, col: d.col, city: String(d.city || ''), say: String(d.say || ''), allowEmpty: true }); }
      return out(res, 200, G.pub(f));
    }
    if (p === '/api/join' && req.method === 'POST') {
      const d = JSON.parse(await read(req));
      if (d.website) return out(res, 200, { ok: true }); // políčko, ktoré vidia len roboty
      if (joinLimited(ipOf(req))) return out(res, 429, { error: 'Príliš veľa pokusov, skús to o chvíľu.' });
      const r = G.webJoin(d); if (r.error) return out(res, 409, { error: r.error });
      G.save(); return out(res, 200, { token: r.f.token, fighter: G.pub(r.f) });
    }
    if (p === '/webhook' && req.method === 'GET') {
      const q = u.searchParams, v = process.env.IG_VERIFY_TOKEN;
      return v && q.get('hub.mode') === 'subscribe' && q.get('hub.verify_token') === v ? out(res, 200, q.get('hub.challenge') || '', 'text/plain') : out(res, 403, { error: 'forbidden' });
    }
    if (p === '/webhook' && req.method === 'POST') {
      const raw = await read(req);
      if (!IG.validSignature(raw, req.headers['x-hub-signature-256'])) return out(res, 401, { error: 'bad signature' });
      const body = JSON.parse(raw); out(res, 200, { ok: true }); IG.handle(body); return;
    }
    if (p.startsWith('/api/admin')) {
      if (!isAdmin(req)) return out(res, 401, { error: 'Nesprávne heslo (po 10 pokusoch počkaj 10 minút)' });
      if (req.method === 'POST') return out(res, 200, await admin(p.split('/')[3], JSON.parse((await read(req)).toString() || '{}')));
      const S = G.S;
      return out(res, 200, { ...G.publicState(), settings: S.settings, minHp: S.minHp, banned: S.banned, log: S.log.slice(0, 60), pending: Object.keys(S.pending).length, igReady: IG.configured(), fighters: S.fighters.map(f => ({ ...G.pub(f), bot: f.bot, token: f.token })) });
    }
    out(res, 404, { error: 'not found' });
  } catch (e) { if (!res.headersSent) out(res, 400, { error: e.message }); }
});
for (const s of ['SIGINT', 'SIGTERM']) process.on(s, () => { G.save(); process.exit(0); });
if (!PASS) console.warn('POZOR: nie je nastavené ADMIN_PASSWORD, admin je vypnutý.');
server.listen(PORT, () => console.log('Aréna beží na porte ' + PORT));
