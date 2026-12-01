// Rozpoznanie postavy z komentára, napr.: astronaut gitara prilba "Ta čo, drak?" Košice
const norm = s => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const CITIES = ['Bratislava','Košice','Prešov','Žilina','Nitra','Banská Bystrica','Trnava','Trenčín','Martin','Poprad','Prievidza','Zvolen','Považská Bystrica','Nové Zámky','Michalovce','Spišská Nová Ves','Komárno','Levice','Humenné','Bardejov','Liptovský Mikuláš','Ružomberok','Piešťany','Brno','Praha','Ostrava','Plzeň','Olomouc','Zlín'];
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
  const city = CITIES.find(c => t.includes(norm(c))) || '';
  const keyword = /\b(boj|bojujem|idem bojovat)\b/.test(t);
  // bežný komentár ("super meč") nemá spustiť nič: treba slovo "boj" alebo aspoň dve veci
  const ok = keyword || [hi, ci, wi].filter(x => x !== null).length >= 2;
  return ok ? { ci, wi, hi, city, say: q ? cleanText(q[1], 32) : '' } : null;
}
// mená účtov: len znaky povolené na Instagrame (bodka v mene nie je odkaz)
const cleanNick = s => { const n = String(s || '').replace(/[^A-Za-z0-9._]/g, '').slice(0, 30); return BAD.test(norm(n)) ? '' : n; };
module.exports = { parseCommand, cleanText, cleanNick, CITIES, norm };
