// Reel zóna je chránená rovnakým heslom ako admin
async function gate(){if(DEMO)return;let pw="";try{pw=sessionStorage.getItem("bz-admin")||""}catch(_){}
 for(;;){if(pw){const r=await fetch("/api/admin",{headers:{Authorization:"Bearer "+pw}});if(r.ok){try{sessionStorage.setItem("bz-admin",pw)}catch(_){}return}if(r.status===401&&!confirm("Nesprávne heslo alebo príliš veľa pokusov. Skúsiť znova?")){location.href="/";return new Promise(()=>{})}}
  pw=prompt("Heslo do admin a reel zóny:");if(pw===null){location.href="/";return new Promise(()=>{})}}}
// Reel štúdio: filmové zábery + texty, nahrávka priamo v prehliadači (720p plynulé alebo 1080p ostré)
function startStudio(){
 document.body.classList.add("studio");$("stage").hidden=true;$("studio").hidden=false;
 const out=$("reel"),o=out.getContext("2d");document.body.append(glc);glc.style.display="none";
 sun.shadow.mapSize.set(1024,1024); // ľahšie tiene = plynulejšie nahrávanie
 let RW=720,RH=1280;
 const setRes=()=>{const hi=$("res").value==="1080";RW=hi?1080:720;RH=hi?1920:1280;out.width=RW;out.height=RH;rn.setPixelRatio(1);rn.setSize(RW,RH,false)};
 setRes();H=960;cam.aspect=9/16;cam.updateProjectionMatrix();
 const DEFCTA="Napíš do komentára: astronaut gitara prilba";
 // s = zábery (názov, podiel času). show = panáčik v strede (kind: čo sa ukazuje), txt = zobrazí sa text príbehu
 const T_UVOD="Toto je Aréna followerov.\nV aréne rastie príšera.\nZa 7 dní utečie a rozbije salaš.\nZabiť ju môžeme len spolu.\nPoskladaj si panáčika, bojuje aj keď spíš.";
 const TPL={
  denny:{n:"★ Denný prehľad: deň, počet, príšera",h:"Deň {den}: boj pokračuje!",c:"Panáčika si poskladáš na webe: odkaz v biografii",d:20,s:[["fly",.15],["boss",.2],["daily",.4],["show",.25,"comment"]]},
  uvod:{n:"1 · Úvod: o čo ide",h:"Aréna followerov: o čo ide?",c:"Odkaz v biografii: zabi ju s nami",d:30,t:T_UVOD,s:[["fly",.2],["boss",.2],["farms",.2],["village",.2],["show",.2]],kind:"rand",txt:1},
  prisposobenie:{n:"2 · Čo si môžeš prispôsobiť",h:"Každý panáčik je jedinečný!",c:"Poskladaj si svojho na webe",d:30,s:[["show",1]],kind:"custom"},
  postavicka:{n:"3 · Ako si spraviť panáčika",h:"Panáčika máš za 30 sekúnd",c:"Na webe alebo komentárom pod reel",d:30,s:[["show",1]],kind:"build"},
  pridaj:{n:"4 · Ako sa pridať (web + komentár)",h:"Pridaj sa dvoma spôsobmi!",c:"Odkaz v biografii alebo komentár pod reel",s:[["fly",.2],["show",.8]],kind:"rand"},
  pribeh:{n:"5 · Príbeh a pravidlá",h:"Prečo ju musíme zabiť?",c:"Pridaj sa a zabi ju s nami!",t:"V aréne sa liahnu príšery.\nHradby ich udržia len 7 dní.\nAk ju nezabijeme, utečie a rozbije salaš.\nPadnú všetky tri? Príde Veľký hlad.\nZabi ju spolu s nami!",s:[["fly",.25],["boss",.3],["farms",.25],["over",.2]],txt:1},
  triedy:{n:"6 · Triedy",h:"Ktorú triedu si vyberieš?",c:"Poskladaj si panáčika na webe",s:[["show",1]],kind:"ci"},
  zbrane:{n:"7 · Zbrane",h:"Čím budeš bojovať?",c:"Poskladaj si panáčika na webe",s:[["show",1]],kind:"wi"},
  ciapky:{n:"8 · Pokrývky hlavy",h:"Ktorá ti pristane?",c:"Poskladaj si panáčika na webe",s:[["show",1]],kind:"hi"},
  panacik:{n:"9 · Čo vie tvoj panáčik",h:"Bojuje, aj keď spíš!",c:"Na webe ho nechaj kedykoľvek zatancovať",s:[["show",1]],kind:"emote"},
  nove:{n:"10 · Noví bojovníci (denný)",h:"Noví hrdinovia v aréne!",s:[["fly",.15],["recruits",.6],["roster",.25]]},
  stav:{n:"11 · Stav boja (denný)",h:"Ako sa drží príšera?",s:[["boss",.3],["stats",.45],["farms",.25]]},
  rebricek:{n:"12 · Rebríčky (denný)",h:"Kto vedie?",s:[["fly",.2],["ranks",.8]]},
  vyzva:{n:"14 · Komentárová výzva: pridaj sa do boja",h:"Napíš komentár a si v aréne!",c:"Komentuj hneď: trieda zbraň čiapka mesto hláška",d:15,s:[["fly",.15],["show",.85,"comment"]]},
  odpocet:{n:"15 · Odpočet: koľko dní zostáva",h:"Čas beží!",c:"Pridaj sa a zabi ju s nami",d:15,s:[["boss",.3],["countdown",.5],["show",.2,"comment"]]},
  mesta:{n:"16 · Boj miest",h:"Ktoré mesto vedie?",c:"Napíš svoje mesto a bojuj za neho",d:15,s:[["fly",.2],["cities",.8]]},
  dedinka:{n:"17 · Koho bránime (dedinka a salaše)",h:"Toto bránime",c:"Pridaj sa do boja: odkaz v biografii",d:15,t:"Tu žijú ľudia, ktorých bránime.\nStudňa, ohrada, domčeky a salaše.\nAk príšera ujde, všetko rozbije.\nBráň ich s nami.",s:[["village",.5],["farms",.5]],txt:1},
  vlastny:{n:"★ Vlastné: poskladaj si reel zo záberov",h:"Deň {den} v aréne",c:"Pridaj sa do arény",s:null}};
  // údaje do textov: {den} {pocet} {novi} {hp} {percent} {dmg} {zostava} {chyba} {mesto} {nazov}
 const vals=()=>{const g=gameStatus(),pc=Math.round(hp/hp0*100),nw=all.filter(f=>!f.npc&&Date.now()-f.joinedAt<DAYMS).length;return{den:g.day,pocet:count,novi:nw,hp:num(hp),percent:pc,dmg:num(Math.max(0,hp0-hp)),zostava:Math.ceil(g.left),chyba:g.missing,mesto:cityTop[0]?cityTop[0][0]:"",nazov:bossName()}};
 const fill=s=>{const V=vals();return String(s||"").replace(/\{(\w+)\}/g,(m,k)=>k in V?V[k]:m)};
 // ---- vlastný reel: zoznam záberov, každý má typ, dĺžku, text a polohu textu ----
 const SHOTS=[["fly","Prelet arénou"],["boss","Príšera"],["farms","Salaše"],["village","Dedinka"],["over","Pohľad zhora"],["daily","Denný prehľad (čísla)"],["countdown","Odpočet dní"],["stats","Stav boja"],["cities","Boj miest"],["ranks","Rebríčky"],["recruits","Noví bojovníci po jednom"],["roster","Zoznam nováčikov"],["show:rand","Panáčik: náhodní bojovníci"],["show:comment","Panáčik: ako sa pridať komentárom"],["show:emote","Panáčik: gestá"],["show:ci","Panáčik: triedy"],["show:wi","Panáčik: zbrane"],["show:hi","Panáčik: pokrývky hlavy"]];
 const POS=[["dole","Text dole"],["stred","Text v strede"],["hore","Text hore"]];
 const PRESETS={"Denný prehľad":[{sc:"fly",sec:3,tx:"Deň {den} v aréne",pos:"dole"},{sc:"boss",sec:4,tx:"Príšera má {hp} zdravia",pos:"dole"},{sc:"daily",sec:8,tx:"",pos:"dole"},{sc:"show:comment",sec:5,tx:"Pridaj sa do boja!",pos:"hore"}],
  "Rýchly úvod":[{sc:"fly",sec:4,tx:"Vitaj v Aréne followerov",pos:"dole"},{sc:"village",sec:4,tx:"Tu žijú ľudia, ktorých bránime",pos:"dole"},{sc:"boss",sec:4,tx:"Ohrozuje ich príšera {nazov}",pos:"dole"},{sc:"show:rand",sec:4,tx:"Pridaj sa a bojuj s nami",pos:"hore"}],
  "Rebríčky a mestá":[{sc:"fly",sec:3,tx:"Kto vedie?",pos:"dole"},{sc:"cities",sec:6,tx:"",pos:"dole"},{sc:"ranks",sec:6,tx:"",pos:"dole"},{sc:"show:comment",sec:4,tx:"Napíš svoje mesto!",pos:"hore"}],
  "Čo si vieš prispôsobiť":[{sc:"show:ci",sec:6,tx:"Vyber si triedu",pos:"hore"},{sc:"show:wi",sec:5,tx:"Vyber si zbraň",pos:"hore"},{sc:"show:hi",sec:5,tx:"Vyber si pokrývku hlavy",pos:"hore"},{sc:"show:emote",sec:5,tx:"A ukáž, čo vie",pos:"hore"}],
  "Prázdny":[{sc:"fly",sec:5,tx:"",pos:"dole"}]};
 const clone=o=>JSON.parse(JSON.stringify(o));
 let segs=null;try{segs=JSON.parse(localStorage.getItem("bz-cust"))}catch(_){}
 if(!Array.isArray(segs)||!segs.length)segs=clone(PRESETS["Denný prehľad"]);
 const saveSegs=()=>{try{localStorage.setItem("bz-cust",JSON.stringify(segs))}catch(_){}};
 const custTotal=()=>segs.reduce((a,g)=>a+g.sec,0);
 const curDur=()=>$("tpl").value==="vlastny"?Math.max(3,custTotal()):+$("dur").value;
 const updSegs=(re)=>{$("cTot").textContent="Celková dĺžka: "+custTotal()+" s"+(custTotal()>60?" (Instagram reel môže mať najviac 90 s)":"");if(re)restart();setCap()};
 function renderSegs(){const R=$("cRows");R.innerHTML="";
  segs.forEach((g,i)=>{const d=document.createElement("div");d.className="seg";
   d.innerHTML='<b>'+(i+1)+'</b><select class="sc">'+SHOTS.map(([v,n])=>'<option value="'+v+'"'+(v===g.sc?' selected':'')+'>'+n+'</option>').join('')+'</select><input class="sec" type="number" min="2" max="30" value="'+g.sec+'" title="sekúnd"><select class="pos">'+POS.map(([v,n])=>'<option value="'+v+'"'+(v===g.pos?' selected':'')+'>'+n+'</option>').join('')+'</select><input class="tx" maxlength="120" placeholder="Text na obrazovke (môže mať {den}, {pocet}, {hp}…)"><span class="bt"><button type="button" class="up">↑</button><button type="button" class="dn">↓</button><button type="button" class="rm">✕</button></span>';
   d.querySelector(".tx").value=g.tx||"";
   d.querySelectorAll("select,input").forEach(e=>e.oninput=()=>{g.sc=d.querySelector(".sc").value;g.sec=Math.max(2,Math.min(30,+d.querySelector(".sec").value||5));g.pos=d.querySelector(".pos").value;g.tx=d.querySelector(".tx").value;saveSegs();updSegs(!e.classList.contains("tx"))});
   d.querySelector(".up").onclick=()=>{if(i>0){[segs[i-1],segs[i]]=[segs[i],segs[i-1]];saveSegs();renderSegs();updSegs(true)}};
   d.querySelector(".dn").onclick=()=>{if(i<segs.length-1){[segs[i+1],segs[i]]=[segs[i],segs[i+1]];saveSegs();renderSegs();updSegs(true)}};
   d.querySelector(".rm").onclick=()=>{if(segs.length>1){segs.splice(i,1);saveSegs();renderSegs();updSegs(true)}};
   R.appendChild(d)});updSegs(false)}
 $("cPre").innerHTML="<option value=''>Načítať predlohu…</option>"+Object.keys(PRESETS).map(k=>"<option>"+k+"</option>").join("");
 $("cPre").onchange=()=>{const v=$("cPre").value;if(PRESETS[v]){segs=clone(PRESETS[v]);saveSegs();renderSegs();updSegs(true)}$("cPre").value=""};
 $("cAdd").onclick=()=>{if(segs.length<12){segs.push({sc:"fly",sec:5,tx:"",pos:"dole"});saveSegs();renderSegs();updSegs(true)}};
 const scenesOf=()=>{const k=$("tpl").value;if(k!=="vlastny")return TPL[k].s;const tot=custTotal();return segs.map(g=>{const q=g.sc.split(":");return[q[0],g.sec/tot,q[1],g.tx,g.pos]})};
 // prirodzená zbraň a čiapka k triede (len pre ukážky)
 const NATW=[1,5,3,2,1,0,4,7,6],NATH=[2,1,3,12,6,0,9,7,8];
 const DAYMS=864e5,fresh=()=>{const a=all.filter(f=>!f.npc).sort((x,y)=>y.joinedAt-x.joinedAt),n=a.filter(f=>Date.now()-f.joinedAt<DAYMS);return n.length?n:a.slice(0,5)};
 const ranksF=()=>all.filter(f=>!f.npc&&f.hits>0).sort((a,b)=>b.hits-a.hits).slice(0,5);
 const story=()=>$("story").value.split("\n").map(x=>fill(x.trim())).filter(Boolean);
 const shortUrl=()=>siteUrl?siteUrl.replace(/^https?:\/\//,""):"odkaz v biografii";
 $("tpl").innerHTML=Object.entries(TPL).map(([k,v])=>"<option value='"+k+"'>"+v.n+"</option>").join("");
 const cap=()=>{const k=$("tpl").value,g=gameStatus(),u=siteUrl?"\n\nPridaj sa: "+siteUrl:"",tag="\n\n#arenafollowerov #arena #slovensko";
  if(k==="nove"){const n=fresh().slice(0,20);return (n.length?"Noví bojovníci v aréne: "+n.map(f=>f.name).join(" ")+"\nVitajte! ⚔️":"Dnes zatiaľ nikto nový. Buď prvý! ⚔️")+u+tag}
  if(k==="stav")return "Deň "+g.day+" z "+LIMIT+". Príšera má "+num(hp)+" zdravia, bojovníkov je "+count+", salaše "+farms+"/3. "+(g.missing?"Chýba nám "+g.missing+" bojovníkov!":"Stíhame!")+u+tag;
  if(k==="rebricek")return (ranksF().length?"Najviac interakcií: "+ranksF().map(f=>f.name).join(" "):"Zatiaľ nikto nemá interakcie. Ťukni na panáčika!")+(cityTop[0]?"\nVedie mesto "+cityTop[0][0]+".":"")+u+tag;
  if(k==="uvod"||k==="prisposobenie"||k==="postavicka")return (k==="uvod"?story().join(" "):k==="prisposobenie"?"Každý panáčik má vlastnú triedu, zbraň, pokrývku, mesto a hlášku.":"Panáčika si poskladáš za pár sekúnd: trieda, zbraň, pokrývka, mesto a hláška. Na webe alebo komentárom pod reel.")+u+tag;
  if(k==="pridaj")return "Do arény sa dá dvoma spôsobmi: poskladaj si panáčika na webe, alebo napíš komentár pod tento reel, napr. ninja luk koruna Nitra \"Ta čo, drak?\". Každý má vlastnú triedu, zbraň, pokrývku, mesto a hlášku."+u+tag;
  const V=vals(),join="\n\nPridaj sa do boja: napíš komentár, napr. ninja luk koruna Nitra \"Ta čo, drak?\", alebo si panáčika poskladaj na webe"+(siteUrl?": "+siteUrl:".");
  if(k==="denny")return "Deň "+V.den+" z "+LIMIT+" v Aréne followerov. Bojovníkov je "+V.pocet+(V.novi?" (+"+V.novi+" za 24 hodín)":"")+". Príšera "+V.nazov+" má "+V.hp+" zdravia ("+V.percent+" %), spoločne sme jej ubrali "+V.dmg+". "+(V.chyba?"Chýba nám "+V.chyba+" bojovníkov, pridaj sa!":"Stíhame, pokračujme!")+join+tag;
  if(k==="vyzva")return "Chceš byť v aréne? Napíš komentár: trieda, zbraň, pokrývka, mesto a hláška. Napríklad ninja luk koruna Nitra \"Ta čo, drak?\". Tvoj panáčik sa objaví a bojuje aj vtedy, keď spíš."+u+tag;
  if(k==="odpocet")return "Do úteku príšery zostáva "+V.zostava+" dní. "+(V.chyba?"Chýba nám ešte "+V.chyba+" bojovníkov!":"Zatiaľ ju stíhame.")+join+tag;
  if(k==="mesta")return (cityTop.length?"Boj miest: "+cityTop.map(([c,v],i)=>(i+1)+". "+c).join(", ")+".":"Zatiaľ žiadne mestá.")+" Napíš svoje mesto a bojuj za neho!"+u+tag;
  if(k==="dedinka")return story().join(" ")+u+tag;
  if(k==="vlastny")return segs.map(g=>fill(g.tx)).filter(Boolean).join(" ")+u+tag;
  if(k==="pribeh")return story().join(" ")+u+tag;
  if(k==="triedy")return "Triedy: "+CLS.map(lbl).join(", ")+". Ktorú si vyberieš?"+u+tag;
  if(k==="zbrane")return "Zbrane: "+WPN.map(w=>lbl(w[0])).join(", ")+". Čím budeš bojovať?"+u+tag;
  if(k==="ciapky")return "Pokrývky hlavy: "+HAT.join(", ")+"."+u+tag;
  return "Tvoj panáčik bojuje aj vtedy, keď spíš. Na webe ho kedykoľvek nechaj zatancovať, vyskočiť, zapózovať alebo zakričať hlášku."+u+tag};
 const setCap=()=>{const c=$("cap");if(document.activeElement!==c)c.value=cap()};setInterval(setCap,5000);
 const setTpl=()=>{const k=$("tpl").value,T=TPL[k];$("hook").value=T.h;$("cta").value=T.c||DEFCTA;$("dur").value=T.d||15;if(T.t)$("story").value=T.t;$("custL").hidden=k!=="vlastny";$("dur").disabled=k==="vlastny";$("storyL").hidden=!T.txt;if(k==="vlastny")renderSegs()};
 $("tpl").onchange=()=>{setTpl();restart();setCap()};setTimeout(setCap,1500);
 $("story").oninput=setCap;
 $("capB").onclick=async()=>{try{await navigator.clipboard.writeText($("cap").value);$("capB").textContent="✓ Skopírované"}catch(_){$("cap").select()}};
 let hasA=false,t=0,dur=30,rec=null,chunks=[],scene="fly",u=0,si=0,hero=null,lastScene="",lastSeg=-1,emoteSeg=0,showL=null,shown="",cust=0,bstep=0,bv=0,skind="rand";
 const restart=()=>{t=0;lastScene="";lastSeg=-1};$("play").onclick=restart;$("dur").onchange=restart;
 $("res").onchange=()=>{if(!rec)setRes()};
 setTpl();
 // panáčik v strede (trieda / zbraň / čiapka / gestá); staviame ho znova len keď sa zmení
 const setShow=c=>{const k=[c.ci,c.wi,c.hi,c.col].join();if(k===shown)return;shown=k;if(pv)sc.remove(pv.g);pv={g:build({ci:c.ci,wi:c.wi,hi:c.hi,col:COLS[c.col],hue:40,hc:c.hc||c.ci+1}),x:0,y:16,fs:1.4}};
 const bsel=k=>{const c=bCfg;return k==='ci'?c.ci:k==='wi'?c.wi:c.hi};
 let bCfg={ci:3,wi:0,hi:0};
 const clearShow=()=>{if(pv){sc.remove(pv.g);pv=null}shown=""};
 // stena arény sa nikdy nepriesvitná: ak by zavadzala, kamera sa zdvihne vyššie (pozerá zhora)
 const liftCam=()=>{const rin=20.5*Sc,rout=30.9*Sc;if(Math.hypot(Tc.x,Tc.z)>rout)return;for(let n=0;n<40;n++){const cx=Tc.x+dd*Math.sin(th)*Math.cos(ph0),cy=Tc.y+dd*Math.sin(ph0),cz=Tc.z+dd*Math.cos(th)*Math.cos(ph0);if(Math.hypot(cx,cz)<rout+1)return;let bad=false;for(let i=1;i<80;i++){const f=i/80,x=cx+(Tc.x-cx)*f,y=cy+(Tc.y-cy)*f,z=cz+(Tc.z-cz)*f,r=Math.hypot(x,z);if(r<rout&&r>rin*.98&&y<3.4+(r-rin)/(rout-rin)*12.6+.8){bad=true;break}}if(!bad)return;ph0+=.02;if(ph0>1.4)return}};
 let phS=null,bth=null;
 camStep=(rdt)=>{const k=$("tpl").value,T=TPL[k],S=scenesOf();let a=0,p=Math.min(.999,t/dur);si=0;for(;si<S.length-1&&p>=a+S[si][1];si++)a+=S[si][1];scene=S[si][0];u=(p-a)/S[si][1];
  const cut=scene!==lastScene;lastScene=scene;const e=u*u*(3-2*u),K=Math.sqrt(Sc);hero=null;hideFn=null;if(scene!=="show")clearShow();
  if(scene==="fly"){Tg.set(0,3,0);th=.2+t*.12;dd=(130-70*e)*K;ph0=.35+.45*e}
  else if(scene==="boss"){Tg.set(0,7.5,0);if(bth===null||cut)bth=boss.rotation.y;bth+=((((boss.rotation.y-bth+Math.PI)%6.2832)+6.2832)%6.2832-Math.PI)*.04;th=bth+.7-e*.9;dd=34-9*e;ph0=.22;if(cut){roar=1;shake=.8}}
  else if(scene==="recruits"){const ids=new Set(fresh().map(f=>f.id)),list=ws.filter(w=>ids.has(w.id)).sort((x,y)=>(y.joinedAt||0)-(x.joinedAt||0)).slice(0,5);if(list.length){const i=Math.min(list.length-1,u*list.length|0);hero=list[i];
     if(!hero.shot||t-hero.shot>3){hero.shot=t;hero.em={k:["jump","flex","spin"][i%3],t:bt}}
     Tg.set(hero.x,.8+1.8*hero.fs,hero.y);th=Math.atan2(-hero.x,-hero.y)+.35-(u*list.length%1)*.5;dd=7;ph0=.18;const hh=hero;hideFn=w=>w!==hh&&Math.hypot(w.x-hh.x,w.y-hh.y)<4.5}}
  else if(scene==="show"){const K=S[si][2]||T.kind||"rand",K2=K;skind=K;let c,lab=null;
   if(K==="ci"){const i=Math.min(8,u*9|0);c={ci:i,wi:NATW[i],hi:NATH[i],col:i};lab=["Trieda",lbl(CLS[i])]}
   else if(K==="wi"){const i=Math.min(7,u*8|0),ci=[2,0,3,2,2,1,8,7][i];c={ci,wi:i,hi:NATH[ci],col:i+1};lab=["Zbraň",lbl(WPN[i][0])]}
   else if(K==="hi"){const i=Math.min(14,u*15|0),h=(i+1)%15,ci=i%9;c={ci,wi:NATW[ci],hi:h,col:i%10};lab=["Pokrývka hlavy",HAT[h]]}
   else if(K==="emote"){c={ci:3,wi:2,hi:4,col:3}}
   else if(K2==="custom"){ // triedy -> zbrane -> pokrývky -> mesto a hláška
    if(u<.28){const i=Math.min(8,u/.28*9|0);c={ci:i,wi:NATW[i],hi:NATH[i],col:i};lab=["Trieda",lbl(CLS[i])]}
    else if(u<.52){const i=Math.min(7,(u-.28)/.24*8|0),ci=[2,0,3,2,2,1,8,7][i];c={ci,wi:i,hi:NATH[ci],col:i+1};lab=["Zbraň",lbl(WPN[i][0])]}
    else if(u<.8){const i=Math.min(14,(u-.52)/.28*15|0),h=(i+1)%15,ci=i%9;c={ci,wi:NATW[ci],hi:h,col:i%10};lab=["Pokrývka hlavy",HAT[h]]}
    else{c={ci:3,wi:2,hi:4,col:3};lab=["Mesto a hláška","Nitra · „Ta čo, drak?“"]}
    cust=u<.28?0:u<.52?1:u<.8?2:3}
   else if(K2==="build"){ // 5 krokov: trieda, zbraň, pokrývka, mesto a hláška, vstup
    const stp=Math.min(4,u*5|0),v=u*5-stp,pickI=(n,tg)=>v<.7?Math.floor(v/.7*n*1.0)%n:tg;
    c={ci:3,wi:0,hi:0,col:3};if(stp===0)c.ci=pickI(9,3);else if(stp===1)c.wi=pickI(8,2);else if(stp>=2){c.wi=2;if(stp===2)c.hi=pickI(15,4);else c.hi=4}
    if(stp>=1)c.ci=3;bstep=stp;bv=v;
    if(stp===0)c.wi=NATW[c.ci],c.hi=NATH[c.ci];
    if(stp===1)c.hi=NATH[3]}
   else{const i=Math.floor(t/1.1);c={ci:(i*5+3)%9,wi:(i*3+1)%8,hi:(i*7+2)%15,col:(i*3)%10,hc:i+1}}
   bCfg=c;setShow(c);showL=lab;hideFn=w=>w.y>-6&&w.y<22&&Math.abs(w.x)<14;
   if(K==="build"&&bstep===4&&lastSeg!==4){lastSeg=4;pv.em={k:"jump",t:bt};cry=1.2}
   if(K==="emote"){const seg=Math.min(3,u*4|0);if(seg!==lastSeg){lastSeg=seg;if(seg<3)pv.em={k:["spin","jump","flex"][seg],t:bt};else cry=1.2}emoteSeg=seg}
   Tg.set(0,2.5,16);th=Math.PI+.12*Math.sin(t*.7);dd=13;ph0=.25}
  else if(scene==="ranks"||scene==="stats"||scene==="roster"||scene==="over"||scene==="daily"||scene==="countdown"||scene==="cities"){Tg.set(0,2,0);th=2+t*.1;dd=(scene==="stats"||scene==="daily"?60:75)*K;ph0=.85}
  else if(scene==="village"){const[vx,vz]=at(VA,VR);Tg.set(vx*Sc,3*Math.sqrt(Sc),vz*Sc);th=VA+1.2-u*.7;dd=(36-6*e)*K;ph0=.32}
  else{const f=farmM[Math.max(0,Math.min(2,farms<3?farms:1))];Tg.set(f.x*Sc*.96,2,f.z*Sc*.96);th=SA[1]+Math.PI-.25+u*.5;dd=(40-8*e)*K;ph0=.6}
  if(cut||scene==="recruits"||scene==="show")Tc.copy(Tg);else Tc.lerp(Tg,.15);const want0=ph0;liftCam();if(phS===null||cut)phS=ph0;else{const dlt=ph0-phS;phS+=Math.max(-.02,Math.min(.02,dlt*.12));if(Math.abs(ph0-phS)>.5)phS=ph0}ph0=phS;placeCam(shake*.6)};
 viewShift=()=>{};
 function wrapL(s,f){o.font=f+' "Baloo 2",sans-serif';const lines=[];let l="";for(const w of s.split(/\s+/)){const n=l?l+" "+w:w;if(o.measureText(n).width>470&&l){lines.push(l);l=w}else l=n}if(l)lines.push(l);return lines}
 function wrap(s,y,f,c){o.font=f+' "Baloo 2",sans-serif';const lines=[];let l="";for(const w of s.split(/\s+/)){const n=l?l+" "+w:w;if(o.measureText(n).width>470&&l){lines.push(l);l=w}else l=n}if(l)lines.push(l);const h=parseInt(f.split(" ")[1])*1.1;lines.forEach((x,i)=>text(o,x,270,y+i*h,f,c,0,500));return lines.length*h}
 function overlay(){const s=gameStatus(),k=$("tpl").value,T=TPL[k];o.setTransform(1,0,0,1,0,0);o.drawImage(glc,0,0,RW,RH);o.setTransform(RW/540,0,0,RW/540,0,0);
  if($("fx").checked&&scene!=="show")worldFx(o);
  const hh=wrap(fill($("hook").value),120,"800 40px","#ffcf4a");
  if((scene==="boss"||scene==="fly")&&(k!=="vlastny"||$("cBar").checked))bar(o,140+hh);
  if(scene==="recruits"&&hero){text(o,hero.name,270,650,"800 38px","#fff",0,500);text(o,lbl(CLS[hero.cfg.ci])+" · "+lbl(WPN[hero.key.split(",")[1]][0])+(hero.city?" · "+hero.city:""),270,692,"700 22px","#ffd54a",0,500);if(hero.say)bubble(o,hero.say,270,610,false)}
  const panel=(h,y,hgt)=>{o.fillStyle="#201536dd";o.fillRect(40,y,460,hgt);text(o,h,270,y+34,"800 28px","#ffcf4a",0,430)};
  if(scene==="recruits"&&!hero)wrap("Dnes nikto nový. Buď prvý!",600,"800 34px","#fff");
  if(scene==="roster"){const n=fresh();panel("Vitajte v aréne!",300,360);n.slice(0,8).forEach((f,i)=>text(o,f.name,270,355+i*38,"700 24px","#fff",0,420));if(n.length>8)text(o,"…a ďalších "+(n.length-8),270,355+8*38,"700 20px","#ffd54a")}
  if(scene==="stats"){const pc=Math.round(hp/hp0*100),days=count?hp/(count*DAYDMG):Infinity,L=[["Deň",s.day+" z "+LIMIT],["Zdravie",num(hp)+" ("+pc+" %)"],["Bojovníkov",String(count)],["Denné poškodenie",num(count*DAYDMG)],["Salaše","🛖".repeat(farms)+"✖".repeat(3-farms)]];
   panel("Stav boja",290,400);L.forEach(([a,b],i)=>{text(o,a,70,350+i*46,"700 22px","#bcaed6","left",200);text(o,b,470,350+i*46,"800 24px","#fff","right",250)});
   wrap(s.missing?"Chýba "+s.missing+" bojovníkov!":"Stíhame! Pri tomto tempe ju zabijeme za "+(days<1?"menej než deň":Math.ceil(days)+" dní")+".",570,"800 28px",s.missing?"#ff9a6a":"#8ff0a8")}
  const nwN=()=>all.filter(f=>!f.npc&&Date.now()-f.joinedAt<DAYMS).length,cu=(v,p)=>num(Math.round(v*Math.max(0,Math.min(1,p))));
  if(scene==="daily"){const pc=Math.round(hp/hp0*100),dealt=Math.max(0,hp0-hp),rate=count*DAYDMG,days=rate?hp/rate:Infinity,p=Math.min(1,(u<.5?u:u-.5)*2.6);
   o.fillStyle="#201536ee";o.fillRect(30,255,480,430);
   if(u<.5){text(o,"DEŇ "+s.day+" z "+LIMIT,270,320,"800 54px","#ffcf4a",0,430);text(o,cu(count,p),270,425,"800 96px","#fff",0,430);text(o,"bojovníkov v aréne",270,482,"700 24px","#bcaed6",0,430);
    const nw=nwN();text(o,nw?"+"+nw+" nových za 24 hodín":"Buď dnes prvý nový!",270,545,"800 28px","#8ff0a8",0,430);text(o,"Salaše: "+"🛖".repeat(farms)+"✖".repeat(3-farms),270,610,"700 28px","#fff",0,430)}
   else{text(o,bossName().toUpperCase(),270,300,"800 34px","#ffcf4a",0,430);o.fillStyle="#00000088";o.fillRect(70,322,400,30);o.fillStyle=hp/hp0>.25?"#7bd88f":"#eb5757";o.fillRect(70,322,400*Math.max(0,hp/hp0)*p,30);text(o,num(hp)+" / "+num(hp0)+" ("+pc+" %)",270,337,"800 20px","#fff",0,380);
    [["Spoločne sme ubrali",cu(dealt,p)],["Denné poškodenie",cu(rate,p)],["Bojovníkov",String(count)]].forEach(([a,b],i)=>{text(o,a,70,400+i*48,"700 22px","#bcaed6","left",220);text(o,b,470,400+i*48,"800 28px","#fff","right",200)});
    wrap(s.missing?"Chýba nám "+s.missing+" bojovníkov. Pridaj sa!":"Stíhame! Pri tomto tempe ju zabijeme za "+(days<1?"menej než deň":Math.ceil(days)+" dní")+".",575,"800 26px",s.missing?"#ff9a6a":"#8ff0a8")}}
  if(scene==="countdown"){const dl=Math.max(0,Math.ceil(s.left)),hr=Math.max(0,Math.round(s.left*24));o.fillStyle="#201536ee";o.fillRect(30,265,480,400);
   text(o,"DO ÚTEKU PRÍŠERY ZOSTÁVA",270,310,"800 24px","#ffcf4a",0,430);text(o,String(dl),270,430,"800 "+(150+Math.round(Math.sin(t*4)*5))+"px",dl<=2?"#ff7a6a":"#fff",0,430);text(o,dl===1?"deň":dl>=2&&dl<=4?"dni":"dní",270,515,"800 34px","#fff",0,430);text(o,"čiže asi "+hr+" hodín",270,558,"700 22px","#bcaed6",0,430);
   wrap(s.missing?"Potrebujeme ešte "+s.missing+" bojovníkov!":"Zatiaľ ju stíhame. Každý bojovník pomáha!",600,"800 26px",s.missing?"#ff9a6a":"#8ff0a8")}
  if(scene==="cities"){const rows=cityTop,mx=Math.max(1,...rows.map(([c,v])=>v.d)),p=Math.min(1,u*2.5);o.fillStyle="#201536ee";o.fillRect(30,250,480,440);text(o,"BOJ MIEST",270,292,"800 36px","#ffcf4a",0,430);
   if(!rows.length)wrap("Zatiaľ žiadne mestá. Napíš svoje!",420,"800 28px","#fff");
   rows.forEach(([c,v],i)=>{const y=345+i*62;text(o,(i+1)+". "+c,70,y,"800 25px","#fff","left",250);text(o,num(v.d)+" · "+v.n+" 👤",470,y,"700 19px","#ffd54a","right",190);o.fillStyle="#00000088";o.fillRect(70,y+17,400,10);o.fillStyle=i?"#7aa7ff":"#ffcf4a";o.fillRect(70,y+17,400*(v.d/mx)*p,10)});
   text(o,"Napíš svoje mesto a bojuj za neho!",270,664,"700 20px","#bcaed6",0,430)}
  if(scene==="ranks"){const city=u<.5,rows=city?cityTop.map(([c,v])=>[c,num(v.d)]):ranksF().map(f=>[f.name,f.hits+" 💬"]);
   panel(city?"Najsilnejšie mestá":"Najviac interakcií",290,360);
   if(!rows.length)wrap(city?"Zatiaľ žiadne mestá.":"Zatiaľ nikto. Ťukni na panáčika na webe!",410,"800 28px","#fff");
   rows.forEach(([c,d],i)=>{text(o,(i+1)+". "+c,70,350+i*52,"700 24px","#fff","left",270);text(o,d,470,350+i*52,"700 24px","#ffd54a","right",160)})}
  const box=()=>{o.fillStyle="#201536dd";o.fillRect(40,585,460,125)};
  if(scene==="show"){
   if(skind==="comment"){box();const EX=[["ninja","luk","koruna","Nitra","Ta čo, drak?"],["tank","kladivo","prilba","Košice","Za salaš!"],["mág","palica","klobúk","Žilina","Ohňom naňho!"]],n=EX.length,i=Math.min(n-1,u*n|0),v=u*n-i,e0=EX[i],line=e0.slice(0,4).join(" ")+" „"+e0[4]+"“",k2=Math.min(line.length,Math.floor(Math.min(1,v/.75)*line.length+.5));
    text(o,"💬 Komentuj a pridaj sa do boja",270,611,"800 25px","#ffcf4a",0,440);text(o,line.slice(0,k2)+(k2<line.length?"|":""),270,652,"800 24px","#fff",0,440);text(o,"trieda · zbraň · pokrývka · mesto · hláška",270,689,"700 17px","#bcaed6",0,440);
    if(k2>=line.length){const q=project(0,7.4,16);bubble(o,e0[4],q.x,q.y,true)}}
   else  if(k==="pridaj"){box();const web=u<.5;text(o,web?"1 · Cez web":"2 · Cez komentár",270,612,"800 28px","#ffcf4a",0,430);
    text(o,web?shortUrl():"ninja luk koruna Nitra",270,653,"800 26px","#fff",0,430);text(o,web?"poskladaj panáčika a vstúp":"pod ľubovoľný náš reel",270,688,"700 20px","#bcaed6",0,430);
    text(o,"Každý má vlastnú triedu, zbraň, pokrývku, mesto a hlášku",270,560,"700 17px","#fff",0,500)}
   else if(skind==="emote"){box();text(o,["💃 Zatancuj","🦘 Vyskoč","💪 Zapózuj","📣 Pokrik"][emoteSeg],270,627,"800 38px","#fff",0,430);text(o,"Ninja · Luk · Koruna · Nitra",270,677,"700 22px","#ffd54a",0,430);
    text(o,"Na webe kedykoľvek, aj keď tam nie si",270,560,"700 17px","#fff",0,500);
    if(emoteSeg===3){const q=project(0,7.4,16);bubble(o,"Ta čo, drak?",q.x,q.y,true)}}
   else if(k==="prisposobenie"){box();text(o,showL[0],270,614,"700 22px","#bcaed6",0,430);text(o,showL[1],270,665,"800 36px","#fff",0,430);
    text(o,"Triedy · zbrane · pokrývky · mesto · hlášky",270,560,"700 17px","#fff",0,500);if(cust===3){const q=project(0,7.4,16);bubble(o,"Ta čo, drak?",q.x,q.y,true)}}
   else if(k==="postavicka"){box();const L=[["1 · Vyber triedu",lbl(CLS[pv?bsel("ci"):3])],["2 · Vyber zbraň",lbl(WPN[bsel("wi")][0])],["3 · Vyber pokrývku",HAT[bsel("hi")]],["4 · Mesto a hláška",""],["5 · Hotovo!",""]][bstep];
    text(o,L[0],270,614,"800 28px","#ffcf4a",0,430);
    if(bstep<3)text(o,L[1],270,665,"800 38px","#fff",0,430);
    else if(bstep===3){const ct="Nitra",ch="Ta čo, drak?",n1=Math.min(ct.length,Math.floor(bv*2*ct.length+.5)),n2=Math.max(0,Math.min(ch.length,Math.floor((bv-.5)*2*ch.length+.5)));text(o,"Mesto: "+ct.slice(0,n1)+(bv<.5?"|":""),270,652,"700 26px","#fff",0,430);text(o,"Hláška: "+ch.slice(0,n2)+(bv>=.5&&n2<ch.length?"|":""),270,688,"700 26px","#ffd54a",0,430);if(n2>=ch.length){const q=project(0,7.4,16);bubble(o,ch,q.x,q.y,true)}}
    else{o.fillStyle="#ffcf4a";o.beginPath();o.rect(80,640,380,52);o.fill();text(o,"⚔️ Vstúpiť do arény",270,666,"800 28px","#2a1c44",0,360);o.lineWidth=0}}
   else if(showL){box();text(o,showL[0],270,614,"700 22px","#bcaed6",0,430);text(o,showL[1],270,665,"800 40px","#fff",0,430)}}
  if(T.txt){const L=story();if(L.length){const i=Math.min(L.length-1,t/dur*L.length|0);const ln=wrapL(L[i],"800 30px"),lh=33,ph=ln.length*lh+36,py=630-ph/2;o.fillStyle="#201536dd";o.fillRect(30,py,480,ph);ln.forEach((x,j)=>text(o,x,270,py+18+lh/2+j*lh,"800 30px","#fff",0,470))}}
  if(k==="vlastny"){const g=scenesOf()[si];if(g&&g[3]){const fz=+$("cSize").value||30,F="800 "+fz+"px",ln=wrapL(fill(g[3]),F),lh=Math.round(fz*1.12),ph=ln.length*lh+30,cy=g[4]==="hore"?290:g[4]==="stred"?470:630,py=cy-ph/2;o.fillStyle="#201536dd";o.fillRect(30,py,480,ph);ln.forEach((x,j)=>text(o,x,270,py+15+lh/2+j*lh,F,"#fff",0,470))}}
  if(t>dur*.55&&(k!=="vlastny"||$("cCta").checked)){o.fillStyle="#ffcf4a";o.beginPath();o.rect(30,722,480,74);o.fill();o.font='800 24px "Baloo 2",sans-serif';o.fillStyle="#2a1c44";o.textAlign="center";o.textBaseline="middle";
   const w=fill($("cta").value).split(": ");if(w.length>1){o.fillText(w[0]+":",270,745,450);o.fillText(w.slice(1).join(": "),270,774,450)}else o.fillText(w[0],270,760,450)}
  if($("safe").checked&&!rec){o.fillStyle="#ff000033";o.fillRect(0,0,540,70);o.fillRect(0,800,540,160);o.fillRect(470,500,70,300)}}
 const stop=()=>{if(rec&&rec.state!=="inactive")rec.stop()};
 $("rec").onclick=()=>{if(rec){stop();return}
  const wantA=$("amus").checked||$("asfx").checked,mime=(wantA?["video/mp4;codecs=avc1.640028,mp4a.40.2","video/mp4;codecs=avc1.42E01E,mp4a.40.2","video/webm;codecs=vp9,opus","video/webm;codecs=vp8,opus"]:[]).concat(["video/mp4;codecs=avc1.640028","video/mp4;codecs=avc1.42E01E","video/mp4","video/webm;codecs=vp9","video/webm"]).find(m=>window.MediaRecorder&&MediaRecorder.isTypeSupported(m));
  if(!mime){$("recMsg").textContent="Tento prehliadač nevie nahrávať. Použi Chrome na počítači.";return}
  setRes();dur=curDur();restart();chunks=[];const st=out.captureStream(30),at=wantA?SND.recStart($("amus").checked,$("asfx").checked):null;if(at)st.addTrack(at);hasA=!!at;rec=new MediaRecorder(st,{mimeType:mime,videoBitsPerSecond:RW>720?10e6:6e6,audioBitsPerSecond:128000});
  rec.ondataavailable=e=>e.data.size&&chunks.push(e.data);
  rec.onstop=()=>{SND.recStop();const mp4=mime.includes("mp4"),url=URL.createObjectURL(new Blob(chunks,{type:mime.split(";")[0]})),a=$("dl");a.href=url;a.download="reel-"+$("tpl").value+(mp4?".mp4":".webm");a.hidden=false;a.textContent="⬇️ Stiahnuť video";
   $("recMsg").textContent=mp4?(hasA?"Hotovo, aj s hudbou.":"Hotovo (bez zvuku)."):"Hotovo vo formáte WebM. Instagram chce MP4: použi novší Chrome alebo video preveď.";rec=null;$("res").disabled=false;$("rec").textContent="⏺ Nahrať"};
  rec.start(500);$("res").disabled=true;$("rec").textContent="⏹ Zastaviť";$("dl").hidden=true;$("recMsg").textContent="Nahrávam… nechaj túto kartu otvorenú v popredí."};
 // slučka: max ~30 snímok/s (na 60/144 Hz monitoroch ušetrí polovicu práce), pri nahrávaní beží čas presne podľa hodín
 let last=performance.now(),lastDraw=0,fn=0,fpsAt=performance.now();
 function loop(ts){requestAnimationFrame(loop);if(ts-lastDraw<28)return;lastDraw=ts;
  const real=Math.max(0,(ts-last)/1000),rdt=Math.min(.05,real);last=ts;if(!rec)dur=curDur();t+=rec?real:rdt;if(t>=dur){if(rec){t=dur-.001;stop()}else restart()}
  animate(rdt);render(rdt);overlay();fn++;
  if(ts-fpsAt>1000){const fps=Math.round(fn*1000/(ts-fpsAt));fn=0;fpsAt=ts;if(rec)$("recMsg").textContent="Nahrávam… "+Math.round(t)+" / "+dur+" s, "+fps+" fps"+(fps<22?" (málo výkonu: skús 720p alebo zavri ostatné karty)":"")+". Nechaj kartu v popredí."}}
 window.__studioT=v=>{t=v};requestAnimationFrame(loop)}
