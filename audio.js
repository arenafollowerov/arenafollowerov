// Hudba a zvukové efekty, celé vytvorené priamo v prehliadači (žiadne súbory na stiahnutie ani licencie).
// Zvuk sa spustí až po prvom ťuknutí (pravidlo prehliadačov). Hudba a efekty sa dajú vypnúť zvlášť, voľba sa pamätá.
const SND=(()=>{
 const get=k=>{try{return localStorage.getItem(k)}catch(_){return null}},put=(k,v)=>{try{localStorage.setItem(k,v)}catch(_){}};
 let ctx=null,recD=null,ov={m:false,s:false},master,musicG,sfxG,noiseBuf,timer=null,step=0,next=0,lastHit=0,tension=false,hidden=false;
 const S={musicOn:get("bz-mus")!=="0",sfxOn:get("bz-sfx")!=="0"};
 const mf=n=>440*Math.pow(2,(n-69)/12);
 // D mol: Dm - B - F - C, jeden takt = 8 osmín
 const BASS=[38,34,41,36],ARP=[[62,65,69,74],[58,62,65,70],[65,69,72,77],[60,64,67,72]];
 const LEAD=[[74,0,72,0,69,0,72,74],[77,0,74,0,70,0,74,0],[77,0,76,0,72,0,69,72],[76,0,72,0,67,0,72,76]]; // 0 = pauza
 const DUR=60/100/2; // osmina pri 100 úderoch za minútu
 function setup(){
  ctx=new (window.AudioContext||window.webkitAudioContext)();
  const comp=ctx.createDynamicsCompressor();master=ctx.createGain();master.gain.value=.9;master.connect(comp);comp.connect(ctx.destination);
  musicG=ctx.createGain();sfxG=ctx.createGain();musicG.connect(master);sfxG.connect(master);applyVol();
  noiseBuf=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate);const d=noiseBuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  // jemný šum davu v pozadí
  const n=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain();n.buffer=noiseBuf;n.loop=true;f.type="bandpass";f.frequency.value=420;f.Q.value=.7;g.gain.value=.05;n.connect(f);f.connect(g);g.connect(sfxG);n.start();
  document.addEventListener("visibilitychange",()=>{hidden=document.hidden;if(!ctx)return;if(hidden)ctx.suspend();else ctx.resume()});
 }
 const applyVol=()=>{if(!ctx)return;const t=ctx.currentTime;musicG.gain.setTargetAtTime(S.musicOn||ov.m?.5:0,t,.05);sfxG.gain.setTargetAtTime(S.sfxOn||ov.s?1:0,t,.05)};
 function env(g,t,a,d,v){g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+d)}
 function tone(type,f0,f1,t,dur,vol,dest,att){const o=ctx.createOscillator(),g=ctx.createGain();o.type=type;o.frequency.setValueAtTime(f0,t);if(f1)o.frequency.exponentialRampToValueAtTime(f1,t+dur);env(g,t,att||.005,dur,vol);o.connect(g);g.connect(dest||sfxG);o.start(t);o.stop(t+dur+(att||.005)+.05)}
 function noise(t,dur,vol,f,q,type,dest,att,f1){const s=ctx.createBufferSource(),fl=ctx.createBiquadFilter(),g=ctx.createGain();s.buffer=noiseBuf;fl.type=type||"bandpass";fl.frequency.setValueAtTime(f,t);if(f1)fl.frequency.exponentialRampToValueAtTime(f1,t+dur);fl.Q.value=q||1;env(g,t,att||.005,dur,vol);s.connect(fl);fl.connect(g);g.connect(dest||sfxG);s.start(t,Math.random());s.stop(t+dur+(att||.005)+.05)}
 // ---- hudba ----
 function playStep(i,t){
  const bar=(i>>3)%4,k=i%8,m=musicG;
  if(k%4===0){tone("sine",130,45,t,.22,.9,m);tone("triangle",mf(BASS[bar]),0,t,DUR*3.5,.5,m)}
  else if(k===2||k===6){tone("triangle",mf(BASS[bar]+12),0,t,DUR*1.5,.18,m)}
  if(k===2||k===6)noise(t,.12,.28,1800,.8,"bandpass",m);
  noise(t,.03,k%2?.05:.09,7000,1,"highpass",m);
  if(tension){if(k%2===0)tone("sine",110,40,t,.15,.5,m);noise(t+DUR/2,.025,.06,7000,1,"highpass",m)}
  tone("triangle",mf(ARP[bar][k%4]),0,t,DUR*1.2,.16,m);
  const L=LEAD[bar][k];if(L){tone("square",mf(L),0,t,DUR*1.8,.07,m)}
 }
 function tick(){if(!ctx||hidden)return;while(next<ctx.currentTime+.25){if(next>=ctx.currentTime-.1)playStep(step,next);next+=DUR;step++}}
 function startMusic(){if(timer)return;next=ctx.currentTime+.1;timer=setInterval(tick,60)}
 // ---- efekty ----
 const FX={
  hit(){const t=ctx.currentTime,p=.8+Math.random()*.5;noise(t,.07,.5,900*p,.8,"lowpass");tone("sine",190*p,60,t,.09,.5)},
  crit(){const t=ctx.currentTime;noise(t,.16,.8,1400,.7,"lowpass");tone("square",320,70,t,.2,.35);tone("sine",150,40,t,.25,.7)},
  roar(){const t=ctx.currentTime,o=ctx.createOscillator(),f=ctx.createBiquadFilter(),g=ctx.createGain();o.type="sawtooth";o.frequency.setValueAtTime(95,t);o.frequency.linearRampToValueAtTime(48,t+1.3);f.type="lowpass";f.frequency.setValueAtTime(260,t);f.frequency.linearRampToValueAtTime(700,t+.35);f.frequency.linearRampToValueAtTime(180,t+1.3);env(g,t,.08,1.3,.7);o.connect(f);f.connect(g);g.connect(sfxG);o.start(t);o.stop(t+1.5);noise(t,1.2,.35,500,.8,"lowpass",null,.1)},
  win(){const t=ctx.currentTime;[60,64,67,72,76].forEach((n,i)=>tone("triangle",mf(n),0,t+i*.13,.5,.5));noise(t+.6,1.2,.4,5000,.6,"highpass",null,.02);tone("square",mf(79),0,t+.66,.9,.15)},
  lose(){const t=ctx.currentTime;[57,53,50,45].forEach((n,i)=>tone("sawtooth",mf(n),0,t+i*.28,.7,.25));noise(t,1.4,.25,200,.8,"lowpass",null,.1)},
  join(){const t=ctx.currentTime;tone("sine",880,0,t,.25,.35);tone("sine",1320,0,t+.09,.3,.3);tone("sine",1760,0,t+.18,.4,.2)},
  click(){const t=ctx.currentTime;tone("square",640,420,t,.05,.12)},
  jump(){const t=ctx.currentTime;tone("sine",180,620,t,.22,.5)},
  spin(){const t=ctx.currentTime;noise(t,.6,.5,300,2,"bandpass",null,.03,2600)},
  flex(){const t=ctx.currentTime;[48,55,60].forEach(n=>tone("sawtooth",mf(n),0,t,.5,.18));noise(t,.15,.4,200,1,"lowpass")},
  shout(){const t=ctx.currentTime;tone("sawtooth",220,330,t,.35,.25);noise(t,.3,.35,1100,3,"bandpass")},
  cheer(){const t=ctx.currentTime;noise(t,1.3,.5,1200,.9,"bandpass",null,.25);noise(t+.1,1.1,.3,2400,1,"bandpass",null,.3)}
 };
 return{
  get musicOn(){return S.musicOn},get sfxOn(){return S.sfxOn},
  set tension(v){tension=!!v},
  init(){try{if(!ctx)setup();if(ctx.state==="suspended")ctx.resume();if(S.musicOn)startMusic()}catch(_){}},
  sfx(n){if(!ctx||!(S.sfxOn||ov.s)||hidden||!FX[n])return;try{FX[n]()}catch(_){}},
  // údery sa môžu diať tisíckrát za sekundu, zvuk ich len ukáže (max ~8 za sekundu)
  hit(crit){if(!ctx||!(S.sfxOn||ov.s)||hidden)return;const n=performance.now();if(n-lastHit<(crit?200:120))return;lastHit=n;try{FX[crit?"crit":"hit"]()}catch(_){}},
  // nahrávanie do reelu: vráti zvukovú stopu (hudba od začiatku slučky a/alebo efekty), alebo null
  recStart(m,s){try{this.init();if(!ctx||(!m&&!s))return null;ov={m,s};applyVol();if(!recD){recD=ctx.createMediaStreamDestination();master.connect(recD)}
   if(m){startMusic();step=0;next=ctx.currentTime+.15}return recD.stream.getAudioTracks()[0]||null}catch(_){return null}},
  recStop(){ov={m:false,s:false};applyVol()},
  toggleMusic(){S.musicOn=!S.musicOn;put("bz-mus",S.musicOn?"1":"0");if(!ctx)this.init();else{applyVol();if(S.musicOn)startMusic()}return S.musicOn},
  toggleSfx(){S.sfxOn=!S.sfxOn;put("bz-sfx",S.sfxOn?"1":"0");if(!ctx)this.init();else applyVol();return S.sfxOn}
 }})();
