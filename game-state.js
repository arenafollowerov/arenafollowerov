// Autoritatívny stav hry. Server počíta zdravie príšery, prehliadače ho iba zobrazujú.
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const { cleanText, cleanNick, cityOf } = require('./parse');
const DAY = Number(process.env.DAY_SECONDS || 86400), DAYDMG = Number(process.env.DAY_DAMAGE || 1000), LIMIT = 7, MAXF = 5000, PAUSE = Math.min(3600, DAY / 24) * 1000;
const COLS = 10, rand = n => crypto.randomInt(n);
const dir = process.env.DATA_DIR || path.join(__dirname, 'data'), file = path.join(dir, 'state.json');
fs.mkdirSync(dir, { recursive: true });
let S = {
  v: 1, running: false, seeded: false, minHp: 1000000, round: { boss: 0, hp0: 1000000, hp: 1000000, elapsed: 0, farms: 3, season: 1 },
  event: null, over: null, last: Date.now(), fighters: [], banned: [], pending: {}, seen: [], log: [], token: null,
  settings: { replyComments: false, autoJoin: true, webUrl: process.env.BASE_URL || '', igHandle: '' }
};
if (fs.existsSync(file)) S = Object.assign(S, JSON.parse(fs.readFileSync(file, 'utf8')));
// staré dáta: zjednotiť mestá napísané s preklepom / bez diakritiky, doplniť počítadlo interakcií
S.fighters.forEach(f => { f.city = cityOf(f.city); f.hits = f.hits || 0; });
// Miestni chlapi (NPC): v aréne sú od začiatku, aby nebola prázdna. Poškodenie dávajú ako ostatní.
// indexy: trieda 0 rytier 1 mag 2 barbar 3 ninja 4 pirát 5 robot 6 upír 7 kuchár 8 astronaut | zbraň 0 motorovka 1 meč 2 luk 3 sekera 4 kladivo 5 palica 6 gitara 7 palacinka
const NPCS = [['Fero', 2, 3, 3, 2, 'Žilina', 'Ja som tu doma!'], ['Dežo', 0, 4, 2, 5, 'Nitra', 'Za salaš!'], ['Miško', 7, 7, 7, 0, 'Košice', 'Halušky nedám!'], ['Jano', 3, 2, 12, 4, 'Prešov', 'Ani ma nevidno.'], ['Paľo', 8, 0, 8, 1, 'Bratislava', 'Ta čo, drak?']];
if (!S.seeded) {
  NPCS.forEach(([name, ci, wi, hi, col, city, say], i) => S.fighters.push({ id: crypto.randomUUID(), token: crypto.randomBytes(16).toString('hex'), name, ci, wi, hi, col, city, say, dmg: 0, joinedAt: Date.now() + i, npc: true }));
  S.seeded = true;
}
let dirty = false;
function save() { fs.writeFileSync(file + '.tmp', JSON.stringify(S)); fs.renameSync(file + '.tmp', file); dirty = false; }
const touch = () => { dirty = true; };
const log = m => { S.log.unshift({ at: Date.now(), m }); S.log.length = Math.min(S.log.length, 200); touch(); };
// každá ďalšia príšera má o 20 % viac zdravia ako základ
const hpFor = b => Math.round(S.minHp * (1 + 0.2 * b) / 1000) * 1000;
function newRound(nextBoss) {
  const r = S.round; if (nextBoss) r.boss++;
  r.hp0 = hpFor(r.boss); r.hp = r.hp0; r.elapsed = 0; S.over = null; S.v++; touch();
}
function finish(type) {
  const r = S.round;
  if (type === 'win') r.farms = Math.min(3, r.farms + 1); else r.farms--;
  S.event = { id: Date.now(), type, farms: r.farms, boss: r.boss }; S.over = { type, until: Date.now() + PAUSE };
  log(type === 'win' ? 'Príšera porazená' : 'Príšera utiekla, zostáva salašov: ' + r.farms); S.v++;
}
function tick(now = Date.now()) {
  const dt = Math.max(0, (now - S.last) / 1000); S.last = now;
  if (!S.running) return;
  if (S.over) {
    if (now < S.over.until) return;
    if (S.over.type === 'win') return newRound(true);
    if (S.round.farms <= 0) { S.round.farms = 3; S.round.boss = 0; S.round.season++; S.fighters.forEach(f => f.dmg = f.hits = 0); }
    return newRound(false);
  }
  const r = S.round, n = S.fighters.length;
  // koľko sekúnd z uplynutého času ešte patrí do tohto kola (aj po výpadku servera)
  let use = Math.min(dt, LIMIT * DAY - r.elapsed);
  if (n) use = Math.min(use, r.hp / (n * DAYDMG / DAY));
  const each = use * DAYDMG / DAY;
  S.fighters.forEach(f => f.dmg += each);
  r.hp = Math.max(0, r.hp - each * n); r.elapsed += use; touch();
  if (r.hp <= 0.001) finish('win'); else if (r.elapsed >= LIMIT * DAY - 0.001) finish('lose');
}
const nick = s => '@' + (cleanNick(s) || 'hrdina' + rand(9999));
const idx = (v, n, dflt) => Number.isInteger(v) && v >= 0 && v < n ? v : dflt;
// vytvorí bojovníka alebo upraví existujúceho s rovnakým menom (jeden účet = jeden panáčik)
function upsert(d) {
  const name = nick(d.name), key = name.toLowerCase();
  if (S.banned.includes(key)) return null;
  let f = S.fighters.find(x => x.name.toLowerCase() === key);
  if (!f) {
    f = { id: crypto.randomUUID(), token: crypto.randomBytes(16).toString('hex'), name, ci: rand(9), wi: rand(8), hi: rand(15), col: rand(COLS), city: '', say: '', dmg: 0, hits: 0, joinedAt: Date.now(), bot: !!d.bot };
    S.fighters.push(f);
  }
  f.ci = idx(d.ci, 9, f.ci); f.wi = idx(d.wi, 8, f.wi); f.hi = idx(d.hi, 15, f.hi); f.col = idx(d.col, COLS, f.col);
  if (d.city) f.city = cityOf(cleanText(d.city, 30));
  if (typeof d.say === 'string' && (d.say || d.allowEmpty)) f.say = cleanText(d.say, 32);
  if (d.verified) { if (!f.verified) f.token = crypto.randomBytes(16).toString('hex'); f.verified = true; } // overený účet z Instagramu prebije mená zadané na webe
  S.v++; touch(); return f;
}
function remove(id, ban) {
  const f = S.fighters.find(x => x.id === id); if (!f) return false;
  S.fighters = S.fighters.filter(x => x !== f); if (ban) S.banned.push(f.name.toLowerCase()); S.v++; log((ban ? 'Zablokovaný ' : 'Zmazaný ') + f.name); return true;
}
// vstup z webu: meno musí byť voľné
function webJoin(d) {
  const clean = cleanNick(d.name);
  if (clean.length < 2) return { error: 'Zadaj meno (aspoň 2 znaky: písmená bez diakritiky, čísla, bodka, podčiarnik).' };
  const key = '@' + clean.toLowerCase();
  if (S.banned.includes(key)) return { error: 'Toto meno sa použiť nedá.' };
  if (S.fighters.some(x => x.name.toLowerCase() === key)) return { error: 'Toto meno už v aréne bojuje. Skús iné.' };
  if (S.fighters.length >= MAXF) return { error: 'Aréna je plná.' };
  const f = upsert({ name: clean, ci: d.ci, wi: d.wi, hi: d.hi, col: d.col, city: d.city, say: d.say });
  if (f) log('Z webu vstúpil ' + f.name);
  return f ? { f } : { error: 'Toto meno sa použiť nedá.' };
}
// interakcie: ťuknutie na panáčika alebo jeho gesto. Jedna adresa môže jednému bojovníkovi pripočítať max 1 za minútu a 50 za deň.
const pk = new Map();
function poke(id, ip) {
  const f = S.fighters.find(x => x.id === id); if (!f || f.npc) return false;
  const k = ip + '|' + id, now = Date.now(), r = pk.get(k) || { last: 0, day: now, n: 0 };
  if (now - r.day > 864e5) { r.day = now; r.n = 0; }
  if (now - r.last < 60000 || r.n >= 50) return false;
  r.last = now; r.n++; pk.set(k, r); f.hits = (f.hits || 0) + 1; touch(); return true;
}
setInterval(() => { const now = Date.now(); for (const [k, r] of pk) if (now - r.last > 864e5) pk.delete(k); }, 36e5).unref();
const pub = f => ({ npc: !!f.npc, id: f.id, name: f.name, ci: f.ci, wi: f.wi, hi: f.hi, col: f.col, city: f.city, say: f.say, dmg: Math.round(f.dmg), hits: f.hits || 0, joinedAt: f.joinedAt });
function publicState() {
  const r = S.round;
  return { v: S.v, running: S.running, count: S.fighters.length, boss: r.boss, hp: Math.round(r.hp), hp0: r.hp0, farms: r.farms, season: r.season, elapsed: r.elapsed, day: DAY, event: S.event, over: S.over && S.over.type, igHandle: S.settings.igHandle, url: S.settings.webUrl, daydmg: DAYDMG };
}
setInterval(() => tick(), 1000).unref();
setInterval(() => dirty && save(), 5000).unref();
module.exports = { get S() { return S; }, save, touch, log, tick, newRound, upsert, remove, poke, pub, publicState, webJoin, DAY, DAYDMG, LIMIT };
