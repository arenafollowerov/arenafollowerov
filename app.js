// Spoločná synchronizácia so serverom + rozhranie pre hráčov
const $=id=>document.getElementById(id);
const STUDIO=!!window.FORCE_STUDIO||location.pathname==="/reel"||location.hash==="#studio";
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
let DEMO=location.protocol==="file:"||!!window.FORCE_DEMO,all=[],ver=-1,meId=null,token="",lastEvent=null,cityTop=[],igHandle="",siteUrl="",ready=false;
const store={get(k){try{return localStorage.getItem(k)}catch(_){return null}},set(k,v){try{localStorage.setItem(k,v)}catch(_){}}};
// ---------- dáta ----------
function applyState(s){
 const bossChanged=bossN!==s.boss;bossN=s.boss;hp0=s.hp0;hp=s.hp;farms=s.farms;DAYDMG=s.daydmg||1000;siteUrl=s.url||"";count=s.count;DAY=s.day;elapsed=s.elapsed;running=s.running;igHandle=s.igHandle||"";SND.tension=hp0>0&&(hp/hp0<.25||LIMIT-elapsed/DAY<1.5);
 if(bossChanged)DC1.setHex(BOSSES[bossN%4][1]);
 const nw=s.over==="win"?1:s.over==="lose"?-1:0;if(nw&&!won)wonStart=performance.now();won=nw;
 const e=s.event;if(lastEvent!==null&&e&&e.id!==lastEvent){const w=e.type==="win";if(w)confetti();else{shake=1.5;roar=1;SND.sfx("roar")}SND.sfx(w?"win":"lose");
  banner={s:w?"VÍŤAZSTVO!":farms?"Príšera utiekla!":"VEĽKÝ HLAD!",s2:w?"Salaše sú v bezpečí.":farms?"Rozbila salaš. Zostávajú "+farms+".":"Všetky salaše ležia. Začíname odznova.",until:performance.now()+8000}}
 lastEvent=e?e.id:0}
const cityKey=s=>String(s).normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g," ").trim();
function applyList(list){const first=!ready;all=list;const by={};list.forEach(f=>{if(f.city&&!f.npc){const c=by[cityKey(f.city)]=by[cityKey(f.city)]||{name:f.city,n:0,d:0};c.n++;c.d+=f.dmg}});
 cityTop=Object.values(by).sort((a,b)=>b.d-a.d).slice(0,5).map(c=>[c.name,c]);
 const fresh=setFighters(list,meId);if(!first&&fresh.length&&fresh.length<=5){fresh.forEach(w=>say(w,w.name+" prišiel!"));SND.sfx("join")};ready=true}
async function api(path,opt){const r=await fetch(path,opt);if(!r.ok)throw new Error(r.status);return r.json()}
let tick=0;
async function sync(){try{const s=await api("/api/state");applyState(s);if(s.v!==ver||tick++%8===0){const l=await api("/api/fighters");ver=l.v;applyList(l.list)}$("off").hidden=true}catch(_){$("off").hidden=false}
 setTimeout(sync,4000)}
function demo(){const N=["skriatok","halusky","bryndza","zbojnik","kapusta","juraj","mia","tomi","laura"],S=["Za bryndzu!","Ta čo, drak?","Halušky sú moje!","Na panvicu s ňou!"];
 const list=[...Array(55)].map((_,i)=>({id:"b"+i,name:"@"+N[i%9]+(i*37%97),ci:i%9,wi:(i*3)%8,hi:(i*7)%15,col:(i*3)%10,city:CITIES[(i*5)%13],say:i%11===0?S[i/11%4]:"",dmg:200+(i*173)%2600,joinedAt:i}));
 applyState({boss:0,hp0:600000,hp:431000,farms:3,count:list.length,day:120,elapsed:200,running:true,over:null,event:null,igHandle:""});applyList(list);
 setInterval(()=>{if(won)return;hp=Math.max(0,hp-count*DAYDMG/DAY*.5);all.forEach(f=>f.dmg+=DAYDMG/DAY*.5);
  if(!hp||elapsed>=LIMIT*DAY){const win=!hp;won=win?1:-1;wonStart=performance.now();if(!win)farms--;else confetti();
   banner={s:win?"VÍŤAZSTVO!":farms?"Príšera utiekla!":"VEĽKÝ HLAD!",s2:win?"Salaše sú v bezpečí.":"Rozbila salaš.",until:performance.now()+8000};
   setTimeout(()=>{if(win)bossN++;if(!farms)farms=3;won=0;hp=hp0=1000000;elapsed=0;DC1.setHex(BOSSES[bossN%4][1])},9000)}},500)}
// ---------- kamera ----------
let th=.6,ph0=.93,dd=60,dg=60,cur=null,idle=0,off=0,offx=0,W2=1,H2=1,tab="boj",hintUntil=0;
const Tc=new THREE.Vector3(0,2,0),Tg=new THREE.Vector3(0,2,0),ptr=new Map();let pd=0,moved=0,t0=0,multi=false;
const clean=()=>stg.classList.contains("clean"),zc=v=>Math.min(150*Sc,Math.max(5,v));
const wide=()=>{const a=W2/H2;return a<.7?Math.min(1.5,.7/a):1};
function placeCam(shk){cam.position.set(Tc.x+dd*Math.sin(th)*Math.cos(ph0)+(Math.random()-.5)*shk,Tc.y+dd*Math.sin(ph0)+(Math.random()-.5)*shk,Tc.z+dd*Math.cos(th)*Math.cos(ph0));cam.lookAt(Tc);cam.updateMatrixWorld()}
let camStep=(rdt,now)=>{if(!cur&&!ptr.size&&now-idle>3000)th+=rdt*.05;if(cur&&cur!==pv&&!ws.includes(cur))cur=ws.find(w=>w.id===cur.id)||null;
 if(cur)Tg.set(cur.x,1.6,cur.y);else Tg.set(0,2,0);Tc.lerp(Tg,.12);dd+=(dg-dd)*.12;placeCam(shake)};
const side=()=>W2>=700&&W2/H2>=1.1; // široká obrazovka: panel je vpravo, nie dole
let viewShift=()=>{const open=tab&&!clean()&&pv,wy=open&&!side()?H2*.27:0,wx=open&&side()?Math.min(430,W2*.42)/2:0;off+=(wy-off)*.12;offx+=(wx-offx)*.12;if(off>1||offx>1)cam.setViewOffset(W2,H2,offx,off,W2,H2);else cam.clearViewOffset()};
function card(w){return w.name+" · "+lbl(CLS[w.cfg.ci])+" · "+lbl(WPN[w.key.split(",")[1]][0])+(w.city?" · "+w.city:"")+" · "+(w.hits||0)+" interakcií"+(w.say?" · „"+w.say+"“":"")}
// interakcia = ťuknutie na panáčika alebo jeho gesto; server počíta max 1 za minútu od jednej osoby
const pokedAt={};
function poke(w){if(DEMO||!w||w.npc||!w.id||w===pv)return;const n=performance.now();if(pokedAt[w.id]&&n-pokedAt[w.id]<60000)return;pokedAt[w.id]=n;w.hits=(w.hits||0)+1;const f=all.find(x=>x.id===w.id);if(f)f.hits=w.hits;
 fetch("/api/poke",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({id:w.id})}).catch(()=>{})}
function focus(w){cur=w||null;$("sel").hidden=!w||w===pv;if(w){dg=11;ph0=.5;if(w!==pv)$("sel").textContent=card(w)}else{dg=Math.min(100,60*wide())*Sc;ph0=.8}}
const mine=()=>ws.find(w=>w.you);
scaleHook=r=>{if(!cur){dg*=r;dd*=r}}; // keď aréna rastie, oddiali sa aj kamera
// ---------- panely ----------
const pick={ci:8,wi:6,hi:8,col:Math.random()*COLS.length|0}; // farba sa už nevyberá, každý dostane náhodnú
const WORD={ci:["rytier","mag","barbar","ninja","pirat","robot","upir","kuchar","astronaut"],wi:["motorovka","mec","luk","sekera","kladivo","palica","gitara","palacinka"],hi:["bez pokryvky","spicaty klobuk","prilba s chocholom","rohata prilba","koruna","kovbojsky klobuk","piratsky klobuk","kucharska ciapka","kozmicka helma","cylinder","syrovy klobuk","ananas","celenka","zajacie usi","svatoziara"]};
function command(){const city=$("city").value.trim(),s=$("cr").value.trim().replace(/["„“”]/g,"");return[WORD.ci[pick.ci],WORD.wi[pick.wi],WORD.hi[pick.hi],city,s&&'"'+s+'"'].filter(Boolean).join(" ")}
const showCmd=()=>$("cmd").textContent=command();
function preview(){if(pv)sc.remove(pv.g);const c={ci:pick.ci,wi:pick.wi,hi:pick.hi,col:COLS[pick.col],hue:40,hc:hs($("nm").value||"x")};pv={g:build(c),x:0,y:16,fs:1.3};hideFn=w=>Math.hypot(w.x,w.y-16)<9;focus(pv)} // okolo ukážky sa dav odsunie, aby bola vidno
function dropPv(){hideFn=null;if(pv){sc.remove(pv.g);pv=null;if(cur&&!ws.includes(cur))focus(null)}}
function openTab(n){tab=n;stg.classList.remove("clean");stg.classList.toggle("open",!!n);$("sheet").hidden=!n;$("sel").hidden=true;
 document.querySelectorAll("#nav button").forEach(b=>b.classList.toggle("on",b.dataset.t===n));document.querySelectorAll(".tab").forEach(s=>s.hidden=s.id!=="t-"+n);
 dropPv();if(n==="boj"&&!mine())preview();else if(n)focus(null);if(n)$("sheet").scrollTop=0;if(n==="reb")boards()}
function hideUI(){openTab(null);stg.classList.add("clean");hintUntil=performance.now()+3500}
function hitW(e){const r=stg.getBoundingClientRect(),px=e.clientX-r.left,py=e.clientY-r.top;let b=null,d2=26;ws.forEach(w=>{V3.set(w.x,.8+1.4*w.fs,w.y).project(cam);const d=Math.hypot((V3.x*.5+.5)*r.width-px,(-V3.y*.5+.5)*r.height-py);if(d<d2){d2=d;b=w}});return b}
function tap(e){if(!clean()){hideUI();return}const w=hitW(e);if(w){focus(w);poke(w);return}if(cur)focus(null);stg.classList.remove("clean")}
function boards(){$("stat").textContent="V aréne bojuje "+count+" bojovníkov.";
 $("lb").innerHTML=cityTop.map(([c,v],i)=>"<tr><td>"+(i+1)+". "+esc(c)+"<td>"+num(v.d)+" dmg<td>"+v.n+" 👤</tr>").join("")||"<tr><td class='mut'>Zatiaľ nikto.</tr>";
 const s=all.filter(f=>!f.npc&&f.hits>0).sort((a,b)=>b.hits-a.hits),top=s.slice(0,10),y=s.find(f=>f.id===meId);if(y&&!top.includes(y))top.push(y);
 $("lp").innerHTML=top.map(f=>"<tr"+(f.id===meId?" class='you'":"")+"><td>"+(s.indexOf(f)+1)+". "+esc(f.name)+"<td>"+esc(f.city||"")+"<td>"+f.hits+" 💬</tr>").join("")||"<tr><td class='mut'>Zatiaľ žiadne interakcie. Ťukni na panáčika alebo ho nechaj zatancovať!</tr>"}
function setMe(id){meId=id;ws.forEach(w=>w.you=w.id===id);$("gest").hidden=!id;if(id&&!mine()){applyList(all)}}
function chips(id,arr,key){const el=$(id);arr.forEach((a,i)=>{const b=document.createElement("button");b.type="button";if(key==="col"){b.className="sw";b.style.background=a;b.setAttribute("aria-label","Farba "+(i+1))}else b.textContent=a;
 b.onclick=()=>{pick[key]=i;mark();preview();showCmd()};el.append(b)})}
function mark(){[["cc","ci"],["cw","wi"],["ch","hi"]].forEach(([id,k])=>[...$(id).children].forEach((x,j)=>x.classList.toggle("on",j===pick[k])))}
// vlastník (cez odkaz zo správy) môže panáčika upravovať
async function loadMe(){const m=location.hash.match(/^#me=([a-f0-9]{32})$/);if(m){store.set("bz-token",m[1]);history.replaceState(null,"",location.pathname)}
 token=store.get("bz-token")||"";if(!token||DEMO){const n=store.get("bz-nick");if(n)find(n,true);return}
 try{const f=await api("/api/me",{headers:{"x-token":token}});Object.assign(pick,{ci:f.ci,wi:f.wi,hi:f.hi,col:f.col});$("nm").value=f.name;$("nm").readOnly=true;$("city").value=f.city;$("cr").value=f.say;mark();showCmd();
  dropPv();setMe(f.id);$("how").hidden=true;$("save").hidden=false;$("del").hidden=false;$("bojT").textContent="Tvoj bojovník je v boji"}catch(_){token="";store.set("bz-token","")}}
function find(name,quiet){const q="@"+name.trim().replace(/^@+/,"").toLowerCase(),f=all.find(x=>x.name.toLowerCase()===q);
 if(!f){if(!quiet)$("msg").textContent="Panáčika "+q+" v aréne nevidím. Skontroluj meno alebo napíš komentár.";return}
 setMe(f.id);store.set("bz-nick",f.name);$("msg").textContent="Našiel som ťa: "+f.name;const w=mine();if(w&&!quiet){hideUI();focus(w)}}
function initPlayer(){
 // zvuk: spustí sa po prvom ťuknutí, hudbu a efekty možno vypnúť zvlášť
 const snd=()=>{$("sM").classList.toggle("off",!SND.musicOn);$("sF").classList.toggle("off",!SND.sfxOn);$("sM").setAttribute("aria-pressed",SND.musicOn);$("sF").setAttribute("aria-pressed",SND.sfxOn)};
 snd();["pointerdown","keydown"].forEach(ev=>addEventListener(ev,()=>SND.init(),{once:true,capture:true}));
 $("sM").onclick=()=>{SND.toggleMusic();snd()};$("sF").onclick=()=>{SND.toggleSfx();snd();SND.sfx("click")};
 document.addEventListener("click",e=>{const b=e.target.closest("button");if(b&&!b.closest("#snd"))SND.sfx("click")});
 chips("cc",CLS,"ci");chips("cw",WPN.map(a=>a[0]),"wi");chips("ch",HAT,"hi");mark();
 $("cl").innerHTML=CITIES.map(c=>"<option>"+c).join("");if(!DEMO)api("/api/cities").then(l=>$("cl").innerHTML=l.map(c=>"<option>"+esc(c)).join("")).catch(()=>{});
 let ct;const hint=()=>{clearTimeout(ct);const v=$("city").value.trim();if(!v||DEMO){$("cityHint").textContent="";return}
  ct=setTimeout(async()=>{try{const r=await api("/api/city?q="+encodeURIComponent(v));$("cityHint").textContent=r.city&&r.city!==v?"→ priradím k mestu "+r.city:""}catch(_){}},250)};
 $("city").oninput=()=>{showCmd();hint()};$("cr").oninput=showCmd;showCmd();
 $("copy").onclick=async()=>{try{await navigator.clipboard.writeText(command());$("copy").textContent="✓ Skopírované"}catch(_){getSelection().selectAllChildren($("cmd"))}};
 $("findB").onclick=()=>find($("findN").value);
 $("joinB").onclick=async()=>{const b=$("joinB");b.disabled=true;$("msg").textContent="";
  try{const r=await fetch("/api/join",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({...pick,name:$("nm").value,city:$("city").value,say:$("cr").value,website:""})}),j=await r.json();if(!r.ok)throw new Error(j.error||"Chyba");
   store.set("bz-token",j.token);SND.sfx("join");const l=await api("/api/fighters");ver=l.v;applyList(l.list);await loadMe();hideUI();const w=mine();if(w)focus(w)}
  catch(e){$("msg").textContent=e.message}b.disabled=false};
 $("del").onclick=async()=>{if(!confirm("Naozaj zmazať tvojho bojovníka? Body sa stratia."))return;try{await api("/api/me",{method:"POST",headers:{"x-token":token,"Content-Type":"application/json"},body:JSON.stringify({delete:true})});store.set("bz-token","");store.set("bz-nick","");location.reload()}catch(_){alert("Nepodarilo sa, skús znova.")}};
 $("save").onclick=async()=>{try{await api("/api/me",{method:"POST",headers:{"x-token":token,"Content-Type":"application/json"},body:JSON.stringify({...pick,city:$("city").value,say:$("cr").value})});ver=-1;$("save").textContent="✓ Uložené"}catch(_){$("save").textContent="Nepodarilo sa, skús znova"}};
 if(DEMO){$("joinB").hidden=true;$("demoB").hidden=false;$("demoB").onclick=()=>{const f={id:"me",name:"@"+($("nm").value.trim().replace(/^@+/,"")||"ty"),...pick,city:$("city").value.trim(),say:$("cr").value.trim(),dmg:0};dropPv();meId="me";applyList(all.filter(x=>x.id!=="me").concat(f));count=all.length;setMe("me");const w=mine();hideUI();focus(w);w.sayAt=performance.now()+2000}}
 document.querySelectorAll("#nav button").forEach(b=>b.onclick=()=>openTab(tab===b.dataset.t&&!clean()?null:b.dataset.t));
 const act=fn=>{const w=mine();if(!w)return;poke(w);hideUI();focus(w);fn(w)};
 ["spin","jump","flex"].forEach((k,i)=>$("e"+(i+1)).onclick=()=>act(w=>{w.em={k,t:bt};SND.sfx(k)}));
 $("e4").onclick=()=>{const n=performance.now();if(n<cryCd||!ws.length)return;cryCd=n+8000;SND.sfx("cheer");poke(mine());hideUI();focus(null);cry=1.6;for(let i=0;i<4;i++)say(rp(ws),"HURÁÁ!")};
 $("e5").onclick=()=>act(w=>{say(w,w.say||rp(CRIES));SND.sfx("shout")});
 $("zi").onclick=()=>dg=zc(dg*.7);$("zo").onclick=()=>dg=zc(dg*1.4);$("zr").onclick=()=>focus(null);$("zy").onclick=()=>{if(mine()){hideUI();focus(mine())}else openTab("boj")};
 const inUI=e=>e.target.closest("button,#sheet,#nav");
 stg.addEventListener("pointerdown",e=>{if(inUI(e))return;ptr.set(e.pointerId,[e.clientX,e.clientY]);if(ptr.size===1){moved=0;multi=false;t0=performance.now()}idle=performance.now();if(ptr.size===2){multi=true;const[a,b]=[...ptr.values()];pd=Math.hypot(a[0]-b[0],a[1]-b[1])}});
 addEventListener("pointermove",e=>{const o=ptr.get(e.pointerId);if(!o)return;idle=performance.now();const dx=e.clientX-o[0],dy=e.clientY-o[1];o[0]=e.clientX;o[1]=e.clientY;moved+=Math.abs(dx)+Math.abs(dy);
  if(ptr.size===2){const[a,b]=[...ptr.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(d>0){dg=zc(dg*pd/d);pd=d}}else if(moved>=10){th-=dx*.01;ph0=Math.min(1.45,Math.max(.2,ph0+dy*.006))}});
 addEventListener("pointerup",e=>{if(!ptr.has(e.pointerId))return;ptr.delete(e.pointerId);if(!multi&&moved<10&&performance.now()-t0<400&&ptr.size===0)tap(e)});
 addEventListener("pointercancel",e=>ptr.delete(e.pointerId));
 stg.addEventListener("wheel",e=>{if(inUI(e))return;e.preventDefault();idle=performance.now();dg=zc(dg*(1+e.deltaY*.001))},{passive:false});
}
function fit(){W2=stg.clientWidth;H2=stg.clientHeight;rn.setSize(W2,H2,false);const q=W2/H2;W=q<.8?540:Math.round(900*q);H=Math.round(W/q);cv.width=W;cv.height=H;cam.aspect=q;cam.updateProjectionMatrix()}
function hud(){g2.clearRect(0,0,W,H);worldFx(g2);bar(g2,28);const s=gameStatus();
 text(g2,"Deň "+s.day+" z "+LIMIT,24,94,"700 20px","#fff","left");text(g2,"Salaše "+"🛖".repeat(farms)+"✖".repeat(3-farms),W-24,94,"700 20px","#fff","right");
 if(!running)text(g2,"Brána je zatvorená. Čoskoro začíname!",W/2,124,"800 22px","#ffd54a",0,510);
 else if(!won)text(g2,s.missing?"Utečie nám! Chýba bojovníkov: "+s.missing:"Stíhame! Bojovníkov: "+count,W/2,124,"800 22px",s.missing?"#ff9a6a":"#8ff0a8",0,510);
 if(banner&&performance.now()<banner.until){text(g2,banner.s,W/2,H*.27,"800 44px","#ff9a6a",0,510);text(g2,banner.s2,W/2,H*.27+42,"700 22px","#fff",0,510)}
 if(clean()&&performance.now()<hintUntil)text(g2,"ťukni na plochu pre menu",W/2,H-30,"700 20px","#fff")}
let last=performance.now();
function frame(ts){const rdt=Math.max(0,Math.min(.05,(ts-last)/1000));last=ts;if(W2!==stg.clientWidth||H2!==stg.clientHeight){fit();if(!cur)focus(null)}
 animate(rdt);render(rdt);hud();if(tab==="reb"&&!clean()&&(ts%1000)<20)boards();requestAnimationFrame(frame)}
async function startPlayer(){initPlayer();fit();if(DEMO){demo()}else{await sync()}openTab("boj");await loadMe();requestAnimationFrame(frame)}
