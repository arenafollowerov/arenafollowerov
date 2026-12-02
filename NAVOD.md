# Aréna followerov: návod od nuly po denný chod

Názov hry sa mení jednou premennou `GAME_NAME` (predvolene „Aréna followerov"). Prvá príšera sa volá „Žrút salašov".

## 1. Ako hra funguje
- Aréna beží na tvojom serveri. Deň v hre trvá **celých 24 hodín**, kolo má **7 dní**.
- Na začiatku v nej stojí **5 miestnych chlapov (NPC)**: Fero, Dežo, Miško, Jano, Paľo. Bijú príšeru ako každý iný.
- Hráč si na webe napíše meno, vyberie triedu, zbraň, pokrývku, mesto a hlášku (farba sa pridelí náhodne) a stlačí **Vstúpiť do arény**. Žiadny Instagram netreba.
- Pod **ľubovoľný reel** môže napísať komentár, napr. `ninja luk koruna Nitra "Ta čo, drak?"`. Panáčik sa pridá pod jeho Instagram menom. Treba aspoň dve z troch vecí (trieda, zbraň, pokrývka) alebo slovo `boj`. Chýbajúce sa vyberie náhodne.
- **Mesto** sa rozpozná aj s preklepom, bez diakritiky alebo skratkou: „vranov“, „Vranov n. T.“, „zliina“, „KE“ všetko skončí pri správnom meste. Neznáme obce sa uložia tak, ako ich hráč napíše (len s veľkým začiatočným písmenom).
- **Rebríčky**: mestá sa radia podľa spoločného poškodenia, bojovníci podľa **interakcií** (ťuknutie ľudí na panáčika a jeho gestá: tanec, skok, póza, pokrik). Jedna osoba sa počíta jednému panáčikovi najviac raz za minútu a 50× denne. Miestni chlapi (NPC) v rebríčkoch nie sú. Interakcie sa nulujú s novou sezónou.
- Ak príšeru do 7 dní nezabijete, utečie a rozbije jeden z troch salašov. Po treťom nastane Veľký hlad a sezóna sa začne odznova. Keď ju zabijete, dostanete silnejšiu ďalšiu.

### Balans (základné zdravie 1 000 000, 1 000 poškodenia na bojovníka za deň)
| Bojovníkov | Zabijete prvú príšeru za |
|---|---|
| 5 (len NPC) | 200 dní, utečie |
| 50 | 20 dní, utečie |
| 143 | presne 7 dní |
| 300 | 3,3 dňa |
| 2 000 | 12 hodín |

Reálne sa z followerov stane hráčom len časť, takže pri 2 000 followeroch čakaj skôr stovky než tisíce bojovníkov. Prvý týždeň bude ťažký a príšera pravdepodobne prvýkrát utečie, kým sa nenazbiera ~150 ľudí. Ak je to príliš tvrdé alebo mäkké, v `/admin` zmeň „základné zdravie" (ďalšie príšery majú o 20 % viac) alebo nastav premennú `DAY_DAMAGE`.

### Veľká aréna a zvuk
- Každý bojovník je v aréne fyzicky. Panáčikovia si držia veľkosť a **aréna sa zväčšuje s počtom bojovníkov** (až pre 5 000). Vykresľuje sa hromadne, takže 3 000 panáčikov zvládne aj bežný počítač. Na slabšom mobile môže pri tisíckach sekať.
- **Hudba a zvukové efekty** sú vytvorené priamo v prehliadači, bez súborov. Spustia sa po prvom ťuknutí, vľavo hore sa dajú vypnúť zvlášť (🎵 hudba, 🔊 efekty). Voľba sa pamätá.
- **Krajina okolo arény** má na jednej strane salaše a na opačnej dedinku: domčeky, studňu, ohradu so zvieratkami, seno, záhradku, veterný mlyn a pár obyvateľov, ktorých hráči bránia.

## 2. Čo je v priečinku
`server.js`, `game-state.js`, `instagram.js`, `parse.js` (server, Node 22+, bez knižníc) a `public/` (hra, zvuk `audio.js`, admin, reel štúdio, súkromie).
Adresy: `/` hra, `/admin` správa, `/reel` reel štúdio, `/sukromie`, `/webhook` pre Instagram.

## 3. Nasadenie na internet (Railway, od 5 USD mesačne)
1. Vytvor účet na github.com a **súkromný** repozitár. Nahraj do neho obsah priečinka (priečinok `data/` nie, `.gitignore` to rieši).
2. Na railway.com: New Project → Deploy from GitHub repo → vyber repozitár.
3. V službe pridaj **Volume** s cestou `/data`. Bez neho sa pri každom nasadení stratia hráči.
4. V záložke Variables pridaj:
   - `ADMIN_PASSWORD` = dlhé heslo (aspoň 16 znakov)
   - `DATA_DIR` = `/data`
   - `BASE_URL` = verejná adresa hry (https://…)
   - `GAME_NAME` = názov hry (nepovinné)
5. Settings → Networking → Generate Domain (alebo pripoj vlastnú doménu). Adresu daj do `BASE_URL`.
6. Nechaj **jednu** inštanciu služby (stav je v jednom súbore). Súbor `state.json` v `/data` občas zálohuj.

Skúška na počítači: `ADMIN_PASSWORD=heslo node server.js`, potom http://localhost:3000. Na rýchle testovanie pridaj `DAY_SECONDS=60`. V ostrej verzii túto premennú **nenastavuj**.

## 4. Prihlásenie do admin a reel zóny
- Admin: `https://tvoja-adresa/admin`, zadaj `ADMIN_PASSWORD`. Heslo sa pamätá, kým nezavrieš kartu.
- Reel štúdio: `https://tvoja-adresa/reel`. Vyskočí okno s heslom (to isté). Otváraj v **Chrome na počítači**.
- Po 10 zlých pokusoch sa prihlasovanie na 10 minút zamkne.

## 5. Pred spustením
1. V `public/sukromie.html` doplň prevádzkovateľa a e-mail (na dvoch miestach označených `[DOPLŇ]`).
2. V `/admin` → Instagram nastav adresu hry a Instagram účet, stlač Uložiť.
3. Vyskúšaj „+25 testovacích", pozri si arénu, potom „Zmazať testovacích".
4. Vyskúšaj vstup z webu s vlastným menom a potom ho v admine zmaž.
5. Hra je pred spustením **pozastavená**, ale ľudia sa už môžu pridávať. Využi to: daj odkaz do biografie a na reely pred štartom.
6. V deň štartu stlač **Spustiť**. Od tej chvíle beží prvý deň z 7.

## 6. Denná rutina (asi 20 minút)
1. `/admin`: pozri udalosti, v zozname bojovníkov skontroluj hlášky (Stíšiť, Zmazať, Ban).
2. Ak nemáš Instagram automatizáciu, prepíš nové komentáre do „Pridať ručne": jeden riadok na hráča, napr. `@nick astronaut gitara prilba "hláška" Nitra`.
3. `/reel`: vyber si z 18 šablón (dĺžka sa nastaví podľa šablóny, dá sa zmeniť). Na prvé reely sú hore:
   1. **Úvod: o čo ide**: prelet arénou, príšera, salaš v ohrození, dedinka,  panáčikovia a zhrnutie myšlienky po vetách (text si upravíš).
   2. **Čo si môžeš prispôsobiť**: panáčik ukáže všetky triedy, zbrane, pokrývky, potom mesto a hlášku.
   3. **Ako si spraviť panáčika**: päť krokov (trieda, zbraň, pokrývka, mesto a hláška, vstup) s panáčikom, ktorý sa skladá pred očami.
   4. **Ako sa pridať**: cez web aj cez komentár.
   5. **Príbeh a pravidlá**, 6. **Triedy**, 7. **Zbrane**, 8. **Pokrývky hlavy**, 9. **Čo vie tvoj panáčik** (tancuje, skáče, pózuje, kričí hlášku).
   10. **Noví bojovníci**, 11. **Stav boja**, 12. **Rebríčky**: denné reely z bodu 6.3 nižšie.
   13. **Vlastné**: poskladáš si reel sám z viacerých záberov (pozri nižšie).
   14. **Komentárová výzva**: ukáže, ako sa pridať komentárom (trieda, zbraň, pokrývka, mesto, hláška).
   15. **Odpočet**: koľko dní zostáva do úteku príšery a koľko bojovníkov ešte chýba.
   16. **Boj miest**: rebríček miest s lištami.
   17. **Koho bránime**: dedinka a salaše s krátkym textom.
   ★ **Denný prehľad** (úplne hore): deň, počet bojovníkov a nováčikov za 24 hodín, zdravie príšery, spoločne spôsobené poškodenie a výzva „Komentuj a pridaj sa do boja“. Čísla sa berú zo živej hry, stačí otvoriť a nahrať. Popis pre Instagram sa vyplní sám.

   **Vlastné: poskladaj si reel.** V šablóne „Vlastné“ pridávaš záber za záberom (prelet, príšera, salaše, dedinka, denný prehľad, odpočet, boj miest, rebríčky, nováčikovia, panáčik v rôznych podobách). Pri každom nastavíš dĺžku v sekundách, text a či je hore, v strede alebo dole. Záber môžeš posúvať šípkami alebo zmazať. Hotové rozloženie sa v prehliadači pamätá. K dispozícii sú predlohy, z ktorých začneš. V texte fungujú živé údaje: `{den}` `{pocet}` `{novi}` `{hp}` `{percent}` `{dmg}` `{zostava}` `{chyba}` `{mesto}` `{nazov}`, napríklad „Deň {den}: je nás už {pocet}“.
   Stena arény a diváci pred kamerou sa v štúdiu skrývajú, takže nezavadzajú vo výhľade.
4. V štúdiu: vyber šablónu a kvalitu (**720p je plynulé a odporúčané**, 1080p je ostrejšie, ale môže sekať), uprav texty, stlač **Nahrať**, počkaj, **Stiahnuť video**. Počas nahrávania neprepínaj kartu. Počas nahrávania sa ukazuje, koľko snímok za sekundu sa stíha (cieľ je 30). Pod pole „Popis pre Instagram" nájdeš hotový text s označeniami, tlačidlom ho skopíruješ.
5. Hudba a zvuky sa nahrajú priamo do videa (dve zaškrtávacie políčka v štúdiu, predvolene zapnuté). V Instagrame nahraj video a vlož popis. Označenia v popise sa pošlú hráčom ako upozornenie.

## 7. Instagram automatizácia (komentár = bojovník)
Funguje to takto: niekto napíše komentár pod hociktorý tvoj reel → Instagram pošle na server webhook → server rozpozná príkaz → panáčik je v aréne. Bez správ, bez kontroly followu. Voliteľne server odpovie pod komentár „@nick je v aréne!" (v admine zapni „odpovedať pod komentár"; vypnuté je bezpečnejšie proti spamovým filtrom).

Ak nechceš čakať na schválenie od Mety, **celé to ide aj ručne** (bod 6.2). Web vstup funguje nezávisle.

Nastavenie:
1. Instagram účet prepni na profesionálny (Business alebo Creator) a nechaj verejný.
2. developers.facebook.com → Create app → pridaj produkt Instagram → „API setup with Instagram login".
3. Pridaj svoj účet a vygeneruj access token.
4. V Railway doplň premenné:
   - `IG_ACCESS_TOKEN`: token
   - `IG_USER_ID`: ID tvojho Instagram účtu
   - `IG_APP_SECRET`: Instagram app secret
   - `IG_VERIFY_TOKEN`: ľubovoľný reťazec, ktorý si vymyslíš
5. Webhooks: Callback URL `https://tvoja-adresa/webhook`, Verify token = `IG_VERIFY_TOKEN`, zapni pole `comments`.
6. V `/admin` klikni **Zapnúť webhooky**.
7. Oprávnenia: `instagram_business_basic`, `instagram_business_manage_comments`. Správy už netreba, takže schvaľovanie je jednoduchšie než pri starej verzii.
8. Kým je aplikácia v režime Development, webhooky chodia len od účtov s rolou v aplikácii (tester). Otestuj teda z druhého účtu, ktorému dáš rolu testera.
9. Pre cudzích ľudí počítaj s **App Review** (Advanced Access) a prepnutím aplikácie do Live. Meta môže chcieť overenie firmy, video ukážku a adresu `/sukromie`. Trvanie neviem odhadnúť.

Token server raz týždenne obnovuje. Ak admin v udalostiach ukáže chybu tokenu, vygeneruj nový, zmaž v `state.json` položku `token` a nastav premennú.

## 8. Moderovanie a bezpečnosť
- Filter nadávok a odkazov je len základný. Prvé dni kontroluj hlášky.
- Meno zadané na webe nie je overené (niekto môže zadať cudzie). Ak potom skutočný majiteľ účtu napíše komentár, jeho verzia prebije web verziu a pôvodný odkaz na úpravu prestane fungovať. Hráčovi, ktorý stratil odkaz na úpravu, ho pošleš z admina tlačidlom **Odkaz**.
- Z jednej adresy sa dá vytvoriť max 5 bojovníkov za hodinu.
- Hráč si môže bojovníka sám zmazať (odkaz na úpravu → „Zmazať môjho bojovníka"). Súkromie to popisuje.

## 9. Ako nahrať zmeny na GitHub (Railway sa aktualizuje sám)
1. Rozbaľ zip na počítači.
2. Na github.com otvor svoj repozitár → **Add file → Upload files**.
3. Presuň do okna všetko z priečinka `arena` (súbory, ktoré máš v repozitári pri sebe v koreni, bez priečinka `public`). Súbory s rovnakým názvom sa prepíšu.
4. Dole stlač **Commit changes**. Railway za 1–2 minúty hru sám znova nasadí. Hráči a nastavenia ostanú, lebo sú vo Volume `/data`.
5. Premenné v Railway sa nemenia.

## 10. Keď niečo nejde
- Hráči zmizli po nasadení: chýba Volume na `/data` alebo `DATA_DIR`.
- Admin hlási nesprávne heslo: skontroluj `ADMIN_PASSWORD` v Railway a že sa služba po zmene znovu nasadila.
- Webhook neprichádza: Callback URL musí byť https, Verify token sa musí zhodovať, v admine stlač „Zapnúť webhooky", a skontroluj, či komentuje účet s rolou v aplikácii.
- Reel sa nenahráva: použi Chrome na počítači a nechaj kartu v popredí.
