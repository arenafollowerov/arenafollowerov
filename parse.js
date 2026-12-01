// Rozpoznanie postavy z komentára, napr.: astronaut gitara prilba "Ta čo, drak?" Košice
const norm = s => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
// Zoznam miest zoradený zhruba podľa veľkosti (pri remíze vyhrá väčšie mesto). Ostatné obce sa uložia tak, ako ich hráč napíše.
const CITIES = ['Bratislava','Košice','Prešov','Žilina','Nitra','Banská Bystrica','Trnava','Trenčín','Martin','Poprad','Prievidza','Zvolen','Považská Bystrica','Michalovce','Nové Zámky','Spišská Nová Ves','Komárno','Levice','Humenné','Bardejov','Liptovský Mikuláš','Ružomberok','Lučenec','Piešťany','Topoľčany','Trebišov','Čadca','Dubnica nad Váhom','Rimavská Sobota','Partizánske','Vranov nad Topľou','Pezinok','Šaľa','Brezno','Senica','Dunajská Streda','Snina','Rožňava','Žiar nad Hronom','Bánovce nad Bebravou','Púchov','Detva','Galanta','Hlohovec','Nové Mesto nad Váhom','Malacky','Senec','Skalica','Kysucké Nové Mesto','Dolný Kubín','Stará Ľubovňa','Kežmarok','Levoča','Veľký Krtíš','Revúca','Myjava','Sereď','Ilava','Zlaté Moravce','Šamorín','Veľký Meder','Handlová','Stupava','Svidník','Stropkov','Sabinov','Medzilaborce','Sobrance','Gelnica','Krompachy','Rajec','Turčianske Teplice','Tvrdošín','Trstená','Námestovo','Bytča','Žarnovica','Krupina','Banská Štiavnica','Sliač','Fiľakovo','Tornaľa','Štúrovo','Kolárovo','Šurany','Hurbanovo','Holíč','Gbely','Modra','Svätý Jur','Bernolákovo','Ivanka pri Dunaji','Kremnica','Nová Baňa','Šahy','Želiezovce','Strážske','Kráľovský Chlmec','Sečovce','Spišská Belá','Podolínec','Spišské Podhradie','Poltár','Hnúšťa','Dobšiná','Moldava nad Bodvou','Čierna nad Tisou','Svit','Vysoké Tatry','Lipany','Hanušovce nad Topľou','Giraltovce','Vrútky','Rajecké Teplice','Dudince','Brno','Praha','Ostrava','Plzeň','Olomouc','Zlín','Liberec','Pardubice','Hradec Králové','České Budějovice','Ústí nad Labem','Karlovy Vary','Jihlava','Opava','Frýdek-Místek','Viedeň','Londýn','Dublin','Berlín','Budapešť','Mníchov','Paríž','Amsterdam'];
// skratky (ŠPZ okresov, bežné prezývky, mestské časti): platia len keď hráč napíše presne toto
const ALIASES = {
  Bratislava: 'ba blava bratka petrzalka ruzinov dubravka karlova ves devinska nova ves raca vajnory lamac rusovce jarovce cunovo podunajske biskupice vrakuna',
  Košice: 'ke terasa tahanovce saca kvp sidlisko kvp dargovskych hrdinov', Prešov: 'po', Žilina: 'za', Nitra: 'nr', 'Banská Bystrica': 'bb bystrica', Trnava: 'tt', Trenčín: 'tn', Martin: 'mt',
  Poprad: 'pp', Prievidza: 'pd', Zvolen: 'zv', 'Považská Bystrica': 'pb', Michalovce: 'mi', 'Nové Zámky': 'nz', 'Spišská Nová Ves': 'sn snv', Komárno: 'kn', Levice: 'lv', Humenné: 'he', Bardejov: 'bj',
  'Liptovský Mikuláš': 'lm mikulas', Ružomberok: 'rk', Lučenec: 'lc', Piešťany: 'pn', Trebišov: 'tv', Čadca: 'ca', 'Rimavská Sobota': 'rs', 'Vranov nad Topľou': 'vt vranov', Pezinok: 'pk', Senica: 'se',
  'Dunajská Streda': 'ds', 'Dolný Kubín': 'dk', Malacky: 'ma', Galanta: 'ga', Partizánske: 'pe', 'Stará Ľubovňa': 'sl', Kežmarok: 'kk', Brezno: 'br', Rožňava: 'rv', 'Žiar nad Hronom': 'zh', 'Zlaté Moravce': 'zm',
  Hlohovec: 'hc', 'Nové Mesto nad Váhom': 'nm', Viedeň: 'wien vienna', Londýn: 'london', Praha: 'prague', Budapešť: 'budapest', Mníchov: 'munchen munich', Paríž: 'paris'
};
const tok = s => norm(s).replace(/[^a-z0-9]+/g, ' ').trim();
const CK = CITIES.map(tok), CKT = CK.map(c => c.split(' ')), AL = new Map();
CITIES.forEach((c, i) => AL.set(CK[i], c));
for (const [c, list] of Object.entries(ALIASES)) for (const a of list.split(/ (?=[a-z])/)) AL.set(a.trim(), c);
// Damerau-Levenshtein (prehodené písmená a preklepy počítajú ako jedna chyba)
function dist(a, b) {
  const n = a.length, m = b.length, d = Array.from({ length: n + 1 }, (_, i) => [i]);
  for (let j = 1; j <= m; j++) d[0][j] = j;
  for (let i = 1; i <= n; i++) for (let j = 1; j <= m; j++) {
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
  }
  return d[n][m];
}
// Vráti oficiálny názov mesta ("vranov", "Vranov n. T.", "zliina", "kosise", "BA" ...) alebo '' keď nič nesedí.
// loose=true: pre text vytrhnutý z komentára (bez 2-3 písmenových skratiek)
function canonCity(input, loose) {
  const q = tok(input); if (!q) return '';
  if (!(loose && q.length < 4) && AL.has(q)) return AL.get(q);
  const qt = q.split(' ');
  // skratky slov: "vranov n t" = Vranov nad Topľou
  for (let i = 0; i < CKT.length; i++) if (CKT[i].length === qt.length && qt.every((w, k) => w === CKT[i][k] || (w.length === 1 && w === CKT[i][k][0])) && qt.some(w => w.length > 1)) return CITIES[i];
  const L = q.replace(/ /g, '').length;
  if (L < 4) return '';
  const pre = CK.findIndex(c => c.startsWith(q)); if (pre >= 0) return CITIES[pre];
  const tol = L <= 4 ? 0 : L <= 7 ? 1 : 2; let best = -1, bs = 99;
  CK.forEach((c, i) => {
    let s = dist(q, c);
    if (q.length >= 5) s = Math.min(s, dist(q, c.slice(0, q.length)) + .5); // nedopísané + preklep
    if (s < bs) { bs = s; best = i; }
  });
  return bs <= tol ? CITIES[best] : '';
}
// neznáma obec: aspoň zjednotíme veľkosť písmen ("BYTČA", "bytča" -> "Bytča")
const SMALL = new Set(['nad', 'pod', 'pri', 'na', 'v', 'u', 'a']);
const titleCase = s => s.toLowerCase().replace(/[^\s-]+/g, (w, i) => i && SMALL.has(w) ? w : w[0].toUpperCase() + w.slice(1));
const cityOf = s => { s = String(s || '').trim(); return s ? canonCity(s) || titleCase(s) : ''; };
// poradie je dôležité: najprv pokrývky hlavy, aby "pirátsky klobúk" nebol trieda pirát
const HATS = [[0,/\bbez (pokryvky|klobuka|ciapky)\b/],[1,/\bspicat\w*( klobuk\w*)?/],[3,/\brohat\w*( prilb\w*| helm\w*)?/],[8,/\bkozmick\w*( prilb\w*| helm\w*)?/],[5,/\bkovboj\w*( klobuk\w*)?/],[6,/\bpiratsk\w* klobuk\w*/],[7,/\bkucharsk\w*( ciapk\w*)?/],[10,/\bsyrov\w*( klobuk\w*)?/],[12,/\bcelenk\w*/],[13,/\b(zajac\w*( usi)?|usi)\b/],[14,/\bsvatoziar\w*/],[4,/\bkorun\w*/],[9,/\bcylind\w*/],[11,/\bananas\w*/],[2,/\b(prilb|helm)\w*( s chocholom)?/],[1,/\bklobuk\w*/]];
const CLS = [[0,/\brytier\w*/],[1,/\bmag(a|ovi)?\b/],[2,/\bbarbar\w*/],[3,/\bninj\w*/],[4,/\bpirat\w*/],[5,/\brobot\w*/],[6,/\bupir\w*/],[7,/\bkuchar(ka|a)?\b/],[8,/\b(astronaut|kozmonaut)\w*/]];
const WPN = [[0,/\bmotorov\w*|\bpil(a|u)\b/],[1,/\bmec(om)?\b/],[2,/\bluk(om)?\b/],[3,/\bseker\w*/],[4,/\bkladiv\w*/],[7,/\bpalacin\w*|\bpanvic\w*/],[5,/\bpalic(a|u|ou)\b/],[6,/\bgitar\w*/]];
const BAD = /(kokot|pica|picu|pice|jeb|kurv|chuj|curak|kunda|negr|cigan|zid[aou]|hitler|heil|fuck|nigg|porn|zabi sa)/;
function cleanText(s, max) {
  s = String(s || '').replace(/[\u0000-\u001f\u007f<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, max);
  if (/https?:|www\.|\.(sk|cz|com|net)\b/i.test(s)) return '';
  const n = norm(s).replace(/0/g,'o').replace(/1/g,'i').replace(/3/g,'e').replace(/@/g,'a');
  return BAD.test(n) || BAD.test(n.replace(/\b(\w)[ .*_-]+(?=\w\b)/g, '$1')) ? '' : s;
}
function parseCommand(text) {
  const raw = String(text || '');
  const q = raw.match(/["„“”»«]([^"„“”»«]{1,60})["“”»«]/);
  let t = norm(q ? raw.replace(q[0], ' ') : raw);
  const take = list => { for (const [i, re] of list) { const m = t.match(re); if (m) { t = t.replace(m[0], ' '); return i; } } return null; };
  const chochol = /chochol/.test(t);
  let hi = take(HATS); const ci = take(CLS), wi = take(WPN);
  if (hi === 2 && ci === 8 && !chochol) hi = 8; // astronaut + "prilba" = kozmická helma
  // mesto: skúšame zvyšné slová komentára (aj s preklepmi / bez diakritiky), od najdlhších skupín slov
  const rest = tok(t).split(' ').filter(Boolean); let city = '';
  for (let n = Math.min(4, rest.length); n >= 1 && !city; n--) for (let i = 0; i + n <= rest.length && !city; i++) city = canonCity(rest.slice(i, i + n).join(' '), true);
  const keyword = /\b(boj|bojujem|idem bojovat)\b/.test(t);
  // bežný komentár ("super meč") nemá spustiť nič: treba slovo "boj" alebo aspoň dve veci
  const ok = keyword || [hi, ci, wi].filter(x => x !== null).length >= 2;
  return ok ? { ci, wi, hi, city, say: q ? cleanText(q[1], 32) : '' } : null;
}
// mená účtov: len znaky povolené na Instagrame (bodka v mene nie je odkaz)
const cleanNick = s => { const n = String(s || '').replace(/[^A-Za-z0-9._]/g, '').slice(0, 30); return BAD.test(norm(n)) ? '' : n; };
module.exports = { parseCommand, cleanText, cleanNick, CITIES, norm, canonCity, cityOf };
