// Instagram API with Instagram Login: komentár pod ľubovoľným reelom -> bojovník v aréne (bez správ a bez kontroly followu)
const crypto = require('crypto');
const G = require('./game-state');
const { parseCommand } = require('./parse');
const BASE = process.env.GRAPH_BASE || 'https://graph.instagram.com', VER = process.env.GRAPH_VERSION || 'v26.0';
const token = () => G.S.token || process.env.IG_ACCESS_TOKEN;
const ME = () => process.env.IG_USER_ID;
function validSignature(raw, header) {
  const secret = process.env.IG_APP_SECRET; if (!secret || !header) return false;
  const a = Buffer.from('sha256=' + crypto.createHmac('sha256', secret).update(raw).digest('hex')), b = Buffer.from(header);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}
async function graph(path, body, method) {
  const res = await fetch(`${BASE}/${VER}/${path}`, { method: method || (body ? 'POST' : 'GET'), headers: { Authorization: 'Bearer ' + token(), 'Content-Type': 'application/json' }, body: body && JSON.stringify(body), signal: AbortSignal.timeout(15000) });
  const j = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error((j.error && j.error.message) || 'HTTP ' + res.status);
  return j;
}
async function onComment(c) {
  if (!c || !c.id || !c.from || !c.from.username || String(c.from.id) === String(ME()) || G.S.seen.includes(c.id)) return;
  const cmd = parseCommand(c.text); if (!cmd) return;
  G.S.seen.push(c.id); if (G.S.seen.length > 5000) G.S.seen.splice(0, 1000); G.touch();
  if (!G.S.settings.autoJoin) return G.log('Automatika vypnutá, komentár od @' + c.from.username);
  const f = G.upsert({ name: c.from.username, ...cmd, verified: true });
  if (!f) return G.log('Komentár od @' + c.from.username + ' som nepridal (zablokovaný účet)');
  G.log('Z komentára: ' + f.name);
  const s = G.S.settings;
  if (s.replyComments && s.webUrl) await graph(`${c.id}/replies`, { message: `⚔️ ${f.name} je v aréne! Pozri sa na neho: ${s.webUrl}` });
}
// webhooky potvrdíme hneď a spracujeme postupne
let chain = Promise.resolve();
function handle(body) {
  for (const e of body.entry || []) for (const ch of e.changes || []) if (ch.field === 'comments') queue(() => onComment(ch.value));
  return chain;
}
function queue(fn) {
  chain = chain.then(async () => {
    for (let i = 0; i < 3; i++) try { return await fn(); } catch (err) {
      if (i === 2 || !/rate|limit|timeout|HTTP 5/i.test(err.message)) return G.log('Instagram chyba: ' + err.message);
      await new Promise(r => setTimeout(r, 5000 * (i + 1)));
    }
  });
}
async function refreshToken() {
  if (!token()) return;
  try {
    const r = await fetch(`${BASE}/refresh_access_token?grant_type=ig_refresh_token&access_token=${encodeURIComponent(token())}`);
    const j = await r.json(); if (j.access_token) { G.S.token = j.access_token; G.save(); } else G.log('Token sa neobnovil, skontroluj ho');
  } catch (e) { G.log('Obnovenie tokenu zlyhalo'); }
}
if (process.env.IG_ACCESS_TOKEN) setInterval(refreshToken, 7 * 864e5).unref();
const subscribe = () => graph(`${ME()}/subscribed_apps?subscribed_fields=comments`, null, 'POST');
module.exports = { validSignature, handle, subscribe, configured: () => !!(token() && ME() && process.env.IG_APP_SECRET && process.env.IG_VERIFY_TOKEN) };
