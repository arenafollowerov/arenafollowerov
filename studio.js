// Reel zóna je chránená rovnakým heslom ako admin
async function gate(){if(DEMO)return;let pw="";try{pw=sessionStorage.getItem("bz-admin")||""}catch(_){}
 for(;;){if(pw){const r=await fetch("/api/admin",{headers:{Authorization:"Bearer "+pw}});if(r.ok){try{sessionStorage.setItem("bz-admin",pw)}catch(_){}return}if(r.status===401&&!confirm("Nesprávne heslo alebo príliš veľa pokusov. Skúsiť znova?")){location.href="/";return new Promise(()=>{})}}
  pw=prompt("Heslo do admin a reel zóny:");if(pw===null){location.href="/";return new Promise(()=>{})}}}
// Reel štúdio: filmové zábery + texty, nahrávka 1080x1920 priamo v prehliadači
function startStudio(){
 document.body.classList.add("studio");$("stage").hidden=true;$("studio").hidden=false;
 const out=$("reel"),o=out.getContext("2d");document.body.append(glc);glc.style.display="none";
 rn.setPixelRatio(1);rn.setSize(1080,1920,false);H=960;cam.aspect=9/16;cam.updateProjectionMatrix();
 const TPL={nove:{n:"1 · Noví bojovníci",h:"Noví hrdinovia v aréne!",s:[["fly",.15],["recruits",.6],["roster",.25]]},
  stav:{n:"2 · Stav boja",h:"Ako sa drží príšera?",s:[["boss",.3],["stats",.45],["farms",.25]]},
  rebricek:{n:"3 · Rebríček",h:"Kto bije najviac?",s:[["fly",.2],["ranks",.8]]},
  pridaj:{n:"4 · Pridaj sa",h:"Aréna potrebuje ďalších!",s:[["fly",.3],["boss",.25],["how",.45]]}};
 const DAYMS=864e5,fresh=()=>{const a=all.filter(f=>!f.npc).sort((x,y)=>y.joinedAt-x.joinedAt),n=a.filter(f=>Date.now()-f.joinedAt<DAYMS);return n.length?n:a.slice(0,5)};
 const ranksF=()=>[...all].sort((a,b)=>b.dmg-a.dmg).slice(0,5);
 $("tpl").innerHTML=Object.entries(TPL).map(([k,v])=>"<option value='"+k+"'>"+v.n+"</option>").join("");
 const cap=()=>{const k=$("tpl").value,g=gameStatus(),u=siteUrl?"\n\nPridaj sa: "+siteUrl:"",tag="\n\n#salas #arena #slovensko";
  if(k==="nove"){const n=fresh().slice(0,20);return (n.length?"Noví bojovníci v aréne: "+n.map(f=>f.name).join(" ")+"\nVitajte! ⚔️":"Dnes zatiaľ nikto nový. Buď prvý! ⚔️")+u+tag}
  if(k==="stav")return "Deň "+g.day+" z "+LIMIT+". Príšera má "+num(hp)+" zdravia, bojovníkov je "+count+", salaše "+farms+"/3. "+(g.missing?"Chýba nám "+g.missing+" bojovníkov!":"Stíhame!")+u+tag;
  if(k==="rebricek")return "Najsilnejší bojovníci: "+ranksF().map(f=>f.name).join(" ")+(cityTop[0]?"\nVedie mesto "+cityTop[0][0]+".":"")+u+tag;
  return "Napíš komentár pod tento reel, napr. ninja luk koruna Nitra, alebo si panáčika poskladaj na webe."+u+tag};
 const setCap=()=>{const c=$("cap");if(document.activeElement!==c)c.value=cap()};setInterval(setCap,5000);
 const setTpl=()=>$("hook").value=TPL[$("tpl").value].h;$("tpl").onchange=()=>{setTpl();restart();setCap()};setTpl();setTimeout(setCap,1500);
 $("cta").value="Napíš do komentára: astronaut gitara prilba";$("capB").onclick=async()=>{try{await navigator.clipboard.writeText($("cap").value);$("capB").textContent="✓ Skopírované"}catch(_){$("cap").select()}};
 let t=0,dur=15,rec=null,chunks=[],scene="fly",u=0,si=0,hero=null,lastScene="";
 const restart=()=>{t=0;lastScene=""};$("play").onclick=restart;$("dur").onchange=restart;
 camStep=(rdt)=>{const T=TPL[$("tpl").value];let a=0,p=Math.min(.999,t/dur);si=0;for(;si<T.s.length-1&&p>=a+T.s[si][1];si++)a+=T.s[si][1];scene=T.s[si][0];u=(p-a)/T.s[si][1];
  const cut=scene!==lastScene;lastScene=scene;const e=u*u*(3-2*u);hero=null;
  if(scene==="fly"){Tg.set(0,3,0);th=.2+t*.12;dd=130-70*e;ph0=.35+.45*e}
  else if(scene==="boss"){Tg.set(0,7.5,0);th=boss.rotation.y+.7-e*.9;dd=34-9*e;ph0=.22;if(cut){roar=1;shake=.8}}
  else if(scene==="recruits"){const ids=new Set(fresh().map(f=>f.id)),list=ws.filter(w=>ids.has(w.id)).sort((x,y)=>(y.joinedAt||0)-(x.joinedAt||0)).slice(0,5);if(list.length){const i=Math.min(list.length-1,u*list.length|0);hero=list[i];
     if(!hero.shot||t-hero.shot>3){hero.shot=t;hero.em={k:["jump","flex","spin"][i%3],t:bt}}
     Tg.set(hero.x,.8+1.8*hero.fs,hero.y);th=Math.atan2(-hero.x,-hero.y)+.35-(u*list.length%1)*.5;dd=7;ph0=.18}}
  else if(scene==="ranks"||scene==="stats"||scene==="how"||scene==="roster"){Tg.set(0,2,0);th=2+t*.1;dd=scene==="stats"?60:75;ph0=.85}
  else{const f=farmM[Math.max(0,Math.min(2,farms<3?farms:1))];Tg.set(f.x*.96,2,f.z*.96);th=SA[1]+Math.PI-.25+u*.5;dd=40-8*e;ph0=.6}
  if(cut||scene==="recruits")Tc.copy(Tg);else Tc.lerp(Tg,.15);placeCam(shake*.6)};
 viewShift=()=>{};
 function wrap(s,y,f,c){o.font=f+' "Baloo 2",sans-serif';const lines=[];let l="";for(const w of s.split(/\s+/)){const n=l?l+" "+w:w;if(o.measureText(n).width>470&&l){lines.push(l);l=w}else l=n}if(l)lines.push(l);const h=parseInt(f.split(" ")[1])*1.1;lines.forEach((x,i)=>text(o,x,270,y+i*h,f,c,0,500));return lines.length*h}
 function overlay(){const s=gameStatus();o.setTransform(1,0,0,1,0,0);o.drawImage(glc,0,0,1080,1920);o.setTransform(2,0,0,2,0,0);
  if($("fx").checked)worldFx(o);
  const hh=wrap($("hook").value,120,"800 40px","#ffcf4a");
  if(scene==="boss"||scene==="fly")bar(o,140+hh);
  if(scene==="recruits"&&hero){text(o,hero.name,270,650,"800 38px","#fff",0,500);text(o,CLS[hero.cfg.ci].slice(3)+" · "+WPN[hero.key.split(",")[1]][0].slice(3)+(hero.city?" · "+hero.city:""),270,692,"700 22px","#ffd54a",0,500);if(hero.say)bubble(o,hero.say,270,610,false)}
  const panel=(h,y,hgt)=>{o.fillStyle="#201536dd";o.fillRect(40,y,460,hgt);text(o,h,270,y+34,"800 28px","#ffcf4a",0,430)};
  if(scene==="recruits"&&!hero)wrap("Dnes nikto nový. Buď prvý!",600,"800 34px","#fff");
  if(scene==="roster"){const n=fresh();panel("Vitajte v aréne!",300,360);n.slice(0,8).forEach((f,i)=>text(o,f.name,270,355+i*38,"700 24px","#fff",0,420));if(n.length>8)text(o,"…a ďalších "+(n.length-8),270,355+8*38,"700 20px","#ffd54a")}
  if(scene==="stats"){const pc=Math.round(hp/hp0*100),days=count?hp/(count*DAYDMG):Infinity,L=[["Deň",s.day+" z "+LIMIT],["Zdravie",num(hp)+" ("+pc+" %)"],["Bojovníkov",String(count)],["Denné poškodenie",num(count*DAYDMG)],["Salaše","🛖".repeat(farms)+"✖".repeat(3-farms)]];
   panel("Stav boja",290,400);L.forEach(([a,b],i)=>{text(o,a,70,350+i*46,"700 22px","#bcaed6","left",200);text(o,b,470,350+i*46,"800 24px","#fff","right",250)});
   wrap(s.missing?"Chýba "+s.missing+" bojovníkov!":"Stíhame! Pri tomto tempe ju zabijeme za "+(days<1?"menej než deň":Math.ceil(days)+" dní")+".",570,"800 28px",s.missing?"#ff9a6a":"#8ff0a8")}
  if(scene==="ranks"){const city=u<.5;panel(city?"Najsilnejšie mestá":"Najsilnejší bojovníci",290,360);
   (city?cityTop.map(([c,v])=>[c,v.d]):ranksF().map(f=>[f.name,f.dmg])).forEach(([c,d],i)=>{text(o,(i+1)+". "+c,70,350+i*52,"700 24px","#fff","left",270);text(o,num(d),470,350+i*52,"700 24px","#ffd54a","right",160)})}
  if(scene==="how"){panel("Ako vstúpiť",290,330);["Komentár pod tento reel:","astronaut gitara prilba","alebo si ho poskladaj na webe","Bojuje za teba aj keď spíš."].forEach((l,i)=>text(o,l,270,350+i*58+ (i?10:0),i===1?"800 26px":"700 22px",i===1?"#ffd54a":"#fff",0,420))}
  if(t>dur*.55){o.fillStyle="#ffcf4a";o.beginPath();o.rect(30,722,480,74);o.fill();o.font='800 24px "Baloo 2",sans-serif';o.fillStyle="#2a1c44";o.textAlign="center";o.textBaseline="middle";
   const w=$("cta").value.split(": ");if(w.length>1){o.fillText(w[0]+":",270,745,450);o.fillText(w.slice(1).join(": "),270,774,450)}else o.fillText(w[0],270,760,450)}
  if($("safe").checked&&!rec){o.fillStyle="#ff000033";o.fillRect(0,0,540,70);o.fillRect(0,800,540,160);o.fillRect(470,500,70,300)}}
 const stop=()=>{if(rec&&rec.state!=="inactive")rec.stop()};
 $("rec").onclick=()=>{if(rec){stop();return}
  const mime=["video/mp4;codecs=avc1.640028","video/mp4;codecs=avc1.42E01E","video/mp4","video/webm;codecs=vp9","video/webm"].find(m=>window.MediaRecorder&&MediaRecorder.isTypeSupported(m));
  if(!mime){$("recMsg").textContent="Tento prehliadač nevie nahrávať. Použi Chrome na počítači.";return}
  dur=+$("dur").value;restart();chunks=[];rec=new MediaRecorder(out.captureStream(30),{mimeType:mime,videoBitsPerSecond:10e6});
  rec.ondataavailable=e=>e.data.size&&chunks.push(e.data);
  rec.onstop=()=>{const mp4=mime.includes("mp4"),url=URL.createObjectURL(new Blob(chunks,{type:mime.split(";")[0]})),a=$("dl");a.href=url;a.download="reel-"+$("tpl").value+(mp4?".mp4":".webm");a.hidden=false;a.textContent="⬇️ Stiahnuť video";
   $("recMsg").textContent=mp4?"Hotovo. Hudbu pridaj v Instagrame.":"Hotovo vo formáte WebM. Instagram chce MP4: použi novší Chrome alebo video preveď.";rec=null;$("rec").textContent="⏺ Nahrať"};
  rec.start(500);$("rec").textContent="⏹ Zastaviť";$("dl").hidden=true;$("recMsg").textContent="Nahrávam… nechaj túto kartu otvorenú v popredí."};
 let last=performance.now();
 function loop(ts){const rdt=Math.max(0,Math.min(.05,(ts-last)/1000));last=ts;if(!rec)dur=+$("dur").value;t+=rdt;if(t>=dur){if(rec){t=dur-.001;stop()}else restart()}
  animate(rdt);render(rdt);overlay();requestAnimationFrame(loop)}
 requestAnimationFrame(loop)}
