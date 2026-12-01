// 3D jadro hry (postavy, aréna, krajina, animácie)
let DAYDMG=1000,W=540,H=960;const LIMIT=7; // W a H sú virtuálne rozmery HUD plátna (na počítači je W širšie)
const TIERS=[{t:1,d:8},{t:3,d:25},{t:8,d:67},{t:20,d:167}];
const CLS=["🛡️ Rytier","🧙 Mág","🪓 Barbar","🥷 Ninja","🏴‍☠️ Pirát","🤖 Robot","🧛 Upír","🧑‍🍳 Kuchár","🧑‍🚀 Astronaut"];
const WPN=[["🪚 Motorovka",0],["🗡️ Meč",1],["🏹 Luk",2],["🪓 Sekera",3],["🔨 Kladivo",3],["🪄 Palica",0],["🎸 Gitara",2],["🥞 Palacinka",1]];
const HAT=["Bez pokrývky","Špicatý klobúk","Prilba s chocholom","Rohatá prilba","Koruna","Kovbojský klobúk","Pirátsky klobúk","Kuchárska čiapka","Kozmická helma","Cylinder","Syrový klobúk","Ananás","Čelenka ninju","Zajačie uši","Svätožiara"];
const COLS=["#e5484d","#3e63dd","#30a46c","#f5d90a","#8e4ec6","#f76b15","#e93d82","#2b2b33","#eeeeee","#18b8c9"];
const CITIES=["Bratislava","Košice","Prešov","Žilina","Nitra","Banská Bystrica","Trnava","Trenčín","Komárno","Brno","Praha","Ostrava","Plzeň"];
const CRIES=["HAJA!","Za bryndzu!","Na ňu!","BUM!","Hurá!","Šup!","Toto bolelo!","Pozor, drak!","Halušky!","Ešte raz!"];
const TITLES=[[0,"Nováčik"],[1500,"Škriatok"],[4000,"Bojovník"],[9000,"Veterán"],[20000,"Legenda"]];
const BOSSES=[["Žrút salašov",0x2f8f6e],["Halušková Hydra",0x4a6fd8],["Kapustnica",0x8e4ec6],["Žinčicový Zmok",0xd18a1e]];
const lbl=s=>s.replace(/^[^\p{L}]+/u,""); // názov bez úvodného emoji
const hs=s=>{let h=5381;for(const c of s)h=(h*33^c.charCodeAt(0))>>>0;return h};
const rp=a=>a[Math.random()*a.length|0],fmt=x=>x.toLocaleString("sk-SK",{maximumFractionDigits:1}),title=d=>TITLES.filter(x=>d>=x[0]).pop()[1];
// ---------- stavba postáv (jedno zlúčené 3D teleso) ----------
const G={b:(a,b,c)=>new THREE.BoxGeometry(a,b,c),c:(a,b,c,n)=>new THREE.CylinderGeometry(a,b,c,n||7),k:(a,b,n)=>new THREE.ConeGeometry(a,b,n||6),s:a=>new THREE.IcosahedronGeometry(a,1),i:a=>new THREE.IcosahedronGeometry(a,0),t:(a,b,c)=>new THREE.TorusGeometry(a,b,5,10,c||6.283)};
const EU=new THREE.Euler(),QU=new THREE.Quaternion(),M4=new THREE.Matrix4(),V3=new THREE.Vector3(),S3=new THREE.Vector3(),CL=new THREE.Color();
function merge(L){const P=[],Nn=[],C=[];for(const p of L){let g=G[p[0]](...p[1]);if(g.index)g=g.toNonIndexed();const r=p[4]||[0,0,0],s=p[5]||[1,1,1];
 g.applyMatrix4(M4.compose(V3.set(...p[3]),QU.setFromEuler(EU.set(r[0],r[1],r[2])),S3.set(...s)));CL.set(p[2]);
 const a=g.attributes.position.array,n=g.attributes.normal.array;for(let i=0;i<a.length;i++){P.push(a[i]);Nn.push(n[i])}for(let i=0;i<a.length/3;i++)C.push(CL.r,CL.g,CL.b)}
 const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute(P,3));g.setAttribute("normal",new THREE.Float32BufferAttribute(Nn,3));g.setAttribute("color",new THREE.Float32BufferAttribute(C,3));return g}
let INST=false;const TUN=0xfe0001,SKN=0xfe0002,FLG=0xfe0003,HAR=0xfe0004; // značky farieb pre zdieľané telesá (farbu dostane každý panáčik zvlášť)
function mergeI(L){const P=[],Nn=[],C=[],MT=[];for(const p of L){let g=G[p[0]](...p[1]);if(g.index)g=g.toNonIndexed();const r=p[4]||[0,0,0],s=p[5]||[1,1,1];
 g.applyMatrix4(M4.compose(V3.set(...p[3]),QU.setFromEuler(EU.set(r[0],r[1],r[2])),S3.set(...s)));
 const m=p[2]===TUN?1:p[2]===SKN?2:p[2]===FLG?3:p[2]===HAR?4:0;CL.set(m?0xffffff:p[2]);
 const a=g.attributes.position.array,n=g.attributes.normal.array;for(let i=0;i<a.length;i++){P.push(a[i]);Nn.push(n[i])}for(let i=0;i<a.length/3;i++){C.push(CL.r,CL.g,CL.b);MT.push(m)}}
 const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute(P,3));g.setAttribute("normal",new THREE.Float32BufferAttribute(Nn,3));g.setAttribute("color",new THREE.Float32BufferAttribute(C,3));g.setAttribute("mat",new THREE.Float32BufferAttribute(MT,1));return g}
function body(ci,C,hc,fc){const L=[],p=(k,a,c,pos,rot,sc)=>L.push([k,a,c,pos,rot,sc]);
 let S=INST?SKN:[0xffe0bd,0xf1c27d,0xd9a066,0x8d5524][hc%4];if(ci==5)S=0x9aa3ad;if(ci==6)S=0xe8e0e0;
 const tc=ci==2?S:ci==5?0x8a8f98:ci==7?0xf2f2f2:ci==8?0xeef2f6:C;
 if(ci!=1){for(const x of[-.17,.17]){p("b",[.26,.7,.3],0x2b2b3a,[x,.55,0]);ci==4?p("c",[.17,.15,.6,6],0x4a2c14,[x,.5,0]):p("b",[.3,.22,.5],0x3a2a1a,[x,.11,.06])}}else p("c",[.46,.85,1.7,8],C,[0,.85,0]);
 p("c",[.42,.52,.95,7],ci==1?C:tc,[0,1.3,0]);ci!=1?p("c",[.54,.54,.12,7],0x5a3d2b,[0,.92,0]):p("c",[.5,.5,.14,8],0xffd54a,[0,.95,0]);
 p("b",[.22,.8,.24],tc,[-.66,1.38,0],[0,0,.08]);p("b",[.22,.8,.24],tc,[.66,1.45,.28],[-1.1,0,-.08]);p("i",[.14],S,[-.7,.95,0]);p("i",[.14],S,[.66,1.27,.66]);
 p("s",[.4],S,[0,2.15,0]);p("b",[.5,.07,.04],ci==5?0x3df5ff:0x1b1330,[0,2.2,.37]);p("b",[.18,.03,.03],0x7a3b2b,[0,2.02,.38]);
 switch(ci){
 case 0:p("b",[.95,.7,.55],0xc5ced8,[0,1.42,0]);for(const x of[-.62,.62])p("s",[.3],0xc5ced8,[x,1.75,0]);p("b",[1,1.5,.08],C,[0,1.3,-.38],[.12,0,0]);p("c",[.5,.5,.1,8],0xaab4c0,[-.85,1.25,.3],[1.5708,0,0]);p("i",[.15],0xf7c948,[-.85,1.25,.38]);break;
 case 1:p("i",[.12],0xffd54a,[0,1.35,.5]);p("k",[.3,.8,5],0xeeeeee,[0,1.8,.3],[3.14,0,0]);p("c",[.16,.3,.4,6],C,[-.68,1.1,0]);break;
 case 2:p("c",[.55,.62,.35,8],0x6b4a2a,[0,.75,0]);p("s",[.38],0x8a6a4a,[-.62,1.75,0]);p("k",[.34,.9,5],0x6b4a2a,[0,1.8,.3],[3.14,0,0]);for(const x of[-.7,.7])p("c",[.15,.15,.22,6],0x5a3d2b,[x,1.05,0]);break;
 case 3:p("b",[.62,.3,.5],0x1c1c24,[0,2.08,.02]);p("b",[.5,.1,.5],0xe5484d,[0,1.9,0]);p("b",[.15,.7,.08],0xe5484d,[.3,1.6,-.4],[.3,0,.2]);p("b",[.08,1,.06],0xccd3da,[.2,1.5,-.36],[0,0,.6]);break;
 case 4:p("b",[.18,.14,.05],0x111111,[.15,2.25,.38]);p("b",[.82,.04,.05],0x111111,[0,2.3,.34]);p("i",[.15],0xe54848,[-.55,2.0,0]);p("k",[.06,.18,4],0xffb02e,[-.55,1.97,.15],[1.5708,0,0]);p("b",[.1,.35,.08],0x2e7dd1,[-.55,1.75,-.12],[.3,0,0]);p("b",[.3,.12,.06],0xf7c948,[0,.92,.5]);break;
 case 5:p("c",[.03,.03,.5,4],0xaaaaaa,[0,2.75,0]);p("i",[.09],0xff3b30,[0,3.05,0]);p("b",[.5,.4,.05],C,[0,1.4,.31]);p("c",[.3,.3,.15,8],0x666666,[0,1.4,-.4],[1.5708,0,0]);break;
 case 6:p("b",[1.15,1.7,.08],0x2a1a2e,[0,1.25,-.38],[.1,0,0]);p("b",[1,1.5,.03],0xb3261e,[0,1.25,-.33],[.1,0,0]);p("b",[1.1,.7,.08],0x2a1a2e,[0,1.85,-.3],[-.2,0,0]);for(const x of[-.1,.1])p("k",[.05,.15,3],0xffffff,[x,1.97,.38],[3.14,0,0]);break;
 case 7:p("b",[.7,.8,.05],C,[0,1.1,.3]);p("b",[.5,.08,.08],0x3a2a1a,[0,2.04,.4]);p("b",[.25,.5,.06],0xffffff,[-.5,1.6,0]);break;
 case 8:p("b",[.7,.9,.35],0xcfd6dd,[0,1.4,-.4]);p("b",[.5,.4,.05],C,[0,1.4,.31]);p("c",[.05,.05,.5,5],0x888888,[.3,1.9,-.3],[0,0,.8]);break}
 p("c",[.03,.03,1.3,4],0x777777,[0,2.3,-.52]);p("b",[.6,.38,.04],fc,[.32,2.75,-.52]);return L}
const WP=[[["b",[.3,.3,.9],0xff8a00,[0,0,.3]],["b",[.12,.4,.12],0x222222,[0,-.3,.1]],["b",[.08,.22,1],0xc0c8d0,[0,0,1.1]],["b",[.1,.24,.9],0x333333,[0,0,1.1]]],
[["b",[.1,1.35,.04],0xe3e8f0,[0,.95,0]],["b",[.5,.1,.1],0xd4a017,[0,.25,0]],["c",[.05,.05,.35,5],0x5a3d2b,[0,0,0]],["i",[.09],0xd4a017,[0,-.2,0]]],
[["t",[.65,.045,3.14],0x8b5a2b,[0,.3,0],[0,-1.5708,-1.5708]],["b",[.02,1.3,.02],0xeeeeee,[0,.3,0]],["b",[.03,.03,.8],0xaaaaaa,[0,.3,.4]]],
[["c",[.05,.05,1.5,5],0x7a4a24,[0,.5,0]],["b",[.1,.5,.6],0xaab0b8,[0,1.05,.25]],["k",[.3,.5,3],0xd0d6dc,[0,1.05,.55],[1.5708,0,0]]],
[["c",[.06,.06,1.3,5],0x7a4a24,[0,.45,0]],["b",[.7,.45,.45],0x8a8f98,[0,1.15,0]],["b",[.74,.1,.5],0x555555,[0,1.15,0]]],
[["c",[.05,.05,2.2,5],0x7a4a24,[0,.7,0]],["i",[.22],0x66e0ff,[0,1.9,0]],["t",[.26,.03,6.283],0xffd54a,[0,1.9,0],[1.5708,0,0]]],
[["s",[.38],0xc0392b,[0,.1,0],[0,0,0],[1,1.2,.35]],["b",[.1,1,.06],0x5a3d2b,[0,.95,0]],["b",[.16,.25,.06],0x2a1a10,[0,1.5,0]]],
[["c",[.04,.04,.7,5],0x333333,[0,0,0]],["c",[.4,.4,.08,10],0x444444,[0,.5,.1],[.3,0,0]],["c",[.33,.33,.08,10],0xe8b04a,[0,.58,.1],[.3,0,0]]]];
function hat(hi,C,hr){const L=[],p=(k,a,c,pos,rot,sc)=>L.push([k,a,c,pos,rot,sc]),T=6.283;
 switch(hi){
 case 0:p("s",[.43],hr,[0,2.2,-.03],[0,0,0],[1,.85,1]);break;
 case 1:p("c",[.8,.8,.05,10],C,[0,2.42,0]);p("k",[.45,1.1,6],C,[0,3,0]);p("b",[.9,.08,.9],0xf7c948,[0,2.5,0],[0,.4,0]);p("k",[.2,.5,5],C,[.12,3.7,0],[0,0,-.5]);break;
 case 2:p("s",[.47],0xc5ced8,[0,2.22,0],[0,0,0],[1,.95,1]);p("b",[.08,.4,.06],0xaab4c0,[0,2.15,.44]);p("b",[.1,.45,.75],0xd33333,[0,2.85,-.05]);break;
 case 3:p("s",[.47],0x9aa0a8,[0,2.22,0],[0,0,0],[1,.95,1]);for(const x of[-1,1])p("k",[.13,.8,5],0xf2ead3,[x*.5,2.75,0],[0,0,-x*.6]);break;
 case 4:p("c",[.38,.34,.28,8],0xf7c948,[0,2.65,0]);for(let i=0;i<5;i++){const a=i/5*T;p("k",[.07,.28,4],0xf7c948,[Math.sin(a)*.34,2.92,Math.cos(a)*.34])}p("i",[.07],0xe5484d,[0,2.65,.38]);break;
 case 5:p("c",[.85,.85,.05,10],0x8a5a2b,[0,2.45,0]);p("c",[.4,.45,.35,8],0x8a5a2b,[0,2.65,0]);p("c",[.46,.46,.08,8],0x3a2a1a,[0,2.55,0]);break;
 case 6:for(let i=0;i<3;i++)p("b",[1.1,.1,.5],0x1a1a1a,[0,2.5,0],[0,i*1.047,0]);p("c",[.45,.5,.3,6],0x1a1a1a,[0,2.65,0]);p("i",[.09],0xffffff,[0,2.7,.5]);break;
 case 7:p("c",[.36,.42,.7,8],0xffffff,[0,2.9,0]);p("s",[.46],0xffffff,[0,3.35,0]);break;
 case 8:p("c",[.5,.55,.12,10],0xdddddd,[0,1.95,0]);p("s",[.62],0xe8f4ff,[0,2.2,0]);p("b",[.62,.32,.2],0x1b3a5a,[0,2.2,.5]);break;
 case 9:p("c",[.7,.7,.06,10],0x1a1a1a,[0,2.5,0]);p("c",[.4,.4,.75,10],0x1a1a1a,[0,2.9,0]);p("c",[.41,.41,.14,10],C,[0,2.62,0]);break;
 case 10:p("k",[.6,.9,3],0xffd23f,[0,2.95,0]);for(const q of[[.2,2.8,.3],[-.25,3,.2],[0,2.6,.45]])p("i",[.09],0xe0a800,q);break;
 case 11:p("s",[.4],0xf5b82e,[0,2.85,0],[0,0,0],[1,1.3,1]);for(let i=0;i<5;i++){const a=i/5*T;p("k",[.1,.6,4],0x2e9e4f,[Math.sin(a)*.12,3.5,Math.cos(a)*.12],[Math.cos(a)*.5,0,-Math.sin(a)*.5])}break;
 case 12:p("c",[.43,.43,.14,10],0xe5484d,[0,2.4,0]);p("b",[.3,.16,.04],0xcfd6dd,[0,2.4,.42]);for(const x of[-.1,.1])p("b",[.1,.5,.06],0xe5484d,[x,2.3,-.45],[.4,0,x*3]);break;
 case 13:for(const x of[-1,1]){p("b",[.14,.9,.06],0xf2f2f2,[x*.18,3,0],[0,0,-x*.15]);p("b",[.07,.7,.07],0xf4a6c0,[x*.18,3,.01],[0,0,-x*.15])}break;
 case 14:p("t",[.4,.05,6.283],0xffe14d,[0,3,0],[1.5708,0,0])}
 return L}
// ---------- scéna ----------
const stg=document.getElementById("stage"),glc=document.getElementById("gl"),cv=document.getElementById("c"),g2=cv.getContext("2d");
const rn=new THREE.WebGLRenderer({canvas:glc,antialias:true});rn.setPixelRatio(Math.min(2,devicePixelRatio||1));rn.shadowMap.enabled=true;rn.shadowMap.type=THREE.PCFSoftShadowMap;
const sc=new THREE.Scene();sc.background=new THREE.Color(0xf6b873);sc.fog=new THREE.Fog(0xf6b873,150,430);
const cam=new THREE.PerspectiveCamera(60,9/16,.5,900);
let Sc=1,St=1,ScA=0; // veľkosť arény: aktuálna, cieľová, naposledy použitá (rastie s počtom bojovníkov)
const arenaG=new THREE.Group(),landG=new THREE.Group(),RAD=[];sc.add(arenaG,landG);let AT=sc;
sc.add(new THREE.HemisphereLight(0xfff0d8,0x8a6a4a,.85));const sun=new THREE.DirectionalLight(0xffe2b0,.95);sun.position.set(28,45,14);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-26,right:26,top:26,bottom:-26,near:1,far:120});sun.shadow.bias=-.0005;sc.add(sun);
const FM=(c,o)=>new THREE.MeshPhongMaterial(Object.assign({color:c,flatShading:true,shininess:4,specular:0x222222},o)),MV=FM(0xffffff,{vertexColors:true}),DS={side:THREE.DoubleSide},WALLS=[];
const MI=FM(0xffffff,{vertexColors:true});MI.onBeforeCompile=sh=>{sh.vertexShader="attribute float mat;attribute vec3 iT;attribute vec3 iS;attribute vec3 iF;attribute vec3 iH;\n"+sh.vertexShader.replace("#include <color_vertex>","#include <color_vertex>\n vColor.xyz*=mat<.5?vec3(1.):mat<1.5?iT:mat<2.5?iS:mat<3.5?iF:iH;")};
const add3=(g,c,x,y,z,o)=>{const m=new THREE.Mesh(g,c.isMaterial?c:FM(c,o));m.position.set(x,y,z);m.receiveShadow=true;AT.add(m);return m};
// obloha
let skyM=null;
{const g=new THREE.SphereGeometry(450,16,10),a=g.attributes.position,c=[],hz=new THREE.Color(0xf6b873),tp=new THREE.Color(0x5a4a9a),gd=new THREE.Color(0x7fa05a),q=new THREE.Color();
 for(let i=0;i<a.count;i++){const y=a.getY(i)/450;q.copy(y>0?hz.clone().lerp(tp,Math.pow(y,.6)):gd);c.push(q.r,q.g,q.b)}g.setAttribute("color",new THREE.Float32BufferAttribute(c,3));
 skyM=new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.BackSide,fog:false}));sc.add(skyM)}
AT=arenaG;
add3(new THREE.CylinderGeometry(20,20.5,1.2,40),0xe6c88e,0,.2,0);
add3(new THREE.RingGeometry(13.6,14.2,40).rotateX(-1.5708),0xd2b176,0,.83,0);add3(new THREE.RingGeometry(5,5.4,40).rotateX(-1.5708),0xd2b176,0,.83,0);
WALLS.push(add3(new THREE.CylinderGeometry(20.5,20.5,3.4,40,1,true),0xb59468,0,2.3,0,DS));
const TC=[0xc9ab7a,0xb8966a];let rj=20.5;
for(let j=0;j<4;j++){const hj=3.4+j*2.2;WALLS.push(add3(new THREE.CylinderGeometry(rj,rj,2.2,40,1,true),TC[j%2],0,hj-1.1,0,DS));add3(new THREE.RingGeometry(rj,rj+2.6,40).rotateX(-1.5708),0xd8bf90,0,hj,0,DS);rj+=2.6}
WALLS.push(add3(new THREE.CylinderGeometry(rj,rj,6,40,1,true),0xa8845a,0,13,0,DS));AT=landG;add3(new THREE.CircleGeometry(440,40).rotateX(-1.5708),0x7fa05a,0,-.5,0);AT=sc;
for(let i=0;i<20;i++){const a=i/20*6.2832,x=30.6*Math.sin(a),z=30.6*Math.cos(a);const c=add3(new THREE.BoxGeometry(1.2,8,1.2),0xe8dcc0,x,13.5,z);c.rotation.y=a;RAD.push({m:c,x,z,hide:1});const b=add3(new THREE.BoxGeometry(1.6,4,.15),i%2?0xb3261e:0xd9a521,29.6*Math.sin(a),12,29.6*Math.cos(a));b.rotation.y=a;RAD.push({m:b,x:29.6*Math.sin(a),z:29.6*Math.cos(a),hide:1})}
const flames=[];for(let i=0;i<12;i++){const a=i/12*6.2832+.26,x=19.6*Math.sin(a),z=19.6*Math.cos(a);RAD.push({m:add3(new THREE.CylinderGeometry(.12,.16,2.4,5),0x5a3d2b,x,1.9,z),x,z});const f=new THREE.Mesh(new THREE.ConeGeometry(.45,1.2,5),new THREE.MeshBasicMaterial({color:0xff9a2e}));f.position.set(x,3.6,z);sc.add(f);flames.push(f);RAD.push({m:f,x,z})}
// diváci
// diváci: jedno teleso pre tela a jedno pre hlavy; ich počet a polomer rastú s veľkosťou arény
const CAP=1500,cwB=new THREE.InstancedMesh(new THREE.CylinderGeometry(.4,.5,.9,5).translate(0,.45,0),FM(0xffffff),CAP),cwH=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.34,1).translate(0,1.15,0),FM(0xffffff),CAP);
cwB.frustumCulled=cwH.frustumCulled=false;sc.add(cwB,cwH);
const cr={x:new Float32Array(CAP),z:new Float32Array(CAP),y:new Float32Array(CAP),a:new Float32Array(CAP)};let crN=0;
{let sd=11;const rr=()=>(sd=(sd*16807)%2147483647)/2147483647,cB=new THREE.Color(),cH=new THREE.Color();for(let k=0;k<CAP;k++){cwB.setColorAt(k,cB.setHSL(rr(),.6,.5));cwH.setColorAt(k,cH.setHSL(.08,.5,.4+rr()*.4))}}
function crowdLayout(){let k=0;for(let j=0;j<4;j++){const r=(20.5+2.6*j+1.3)*Sc,n=Math.floor(6.283*r/1.5);for(let i=0;i<n&&k<CAP;i++,k++){const a=i/n*6.2832;cr.x[k]=r*Math.sin(a);cr.z[k]=r*Math.cos(a);cr.y[k]=3.4+j*2.2+.5;cr.a[k]=a}}crN=k;cwB.count=cwH.count=k}
const CQ=new THREE.Quaternion(),CP=new THREE.Vector3(),CS=new THREE.Vector3(1,1,1),ZS=new THREE.Vector3(.0001,.0001,.0001),CM=new THREE.Matrix4(),AY=new THREE.Vector3(0,1,0);
// clearNear (reel štúdio): diváci a stĺpy medzi kamerou a arénou sa skryjú, aby nezavadzali vo výhľade
function crowdTick(amp){const cx=cam.position.x,cz=cam.position.z,rc=Math.hypot(cx,cz)||1;
 for(let k=0;k<crN;k++){const x=cr.x[k],z=cr.z[k],rk=Math.hypot(x,z)||1,hide=clearNear&&rc>rk*.9&&(x*cx+z*cz)/(rk*rc)>.5;
  CP.set(x,cr.y[k]+amp*Math.max(0,Math.sin(cr.a[k]*4-bt*2.4)),z);CQ.setFromAxisAngle(AY,cr.a[k]+3.14);CM.compose(CP,CQ,hide?ZS:CS);cwB.setMatrixAt(k,CM);cwH.setMatrixAt(k,CM)}
 cwB.instanceMatrix.needsUpdate=cwH.instanceMatrix.needsUpdate=true;
 for(const q of RAD)if(q.hide){const x=q.x*Sc,z=q.z*Sc,rk=Math.hypot(x,z)||1;q.m.visible=!(clearNear&&rc>rk*.9&&(x*cx+z*cz)/(rk*rc)>.5)}}
// drak
const dm=FM(0x2f8f6e),bm2=FM(0xe8c07a),bone=FM(0xf2ead3),EY=new THREE.MeshBasicMaterial({color:0xffe14d}),boss=new THREE.Group();boss.scale.setScalar(.75);sc.add(boss);
const dp=(g,x,y,z,par,mt)=>{const m=new THREE.Mesh(g,mt||dm);m.position.set(x,y,z);m.castShadow=true;(par||boss).add(m);return m};
const bd=dp(new THREE.IcosahedronGeometry(4.2,1),0,5.2,0);bd.scale.set(1,.85,1.5);dp(new THREE.IcosahedronGeometry(3.6,1),0,4.3,.4,boss,bm2).scale.set(.9,.7,1.4);
const nk=[[7.2,5.2,1.9],[9,6.6,1.6],[10.6,7.6,1.35]].map(a=>dp(new THREE.IcosahedronGeometry(a[2],0),0,a[0],a[1]));
const hg=new THREE.Group();hg.position.set(0,11.4,8.6);boss.add(hg);dp(new THREE.BoxGeometry(2.4,1.9,3),0,0,0,hg);dp(new THREE.BoxGeometry(1.7,1.2,2.4),0,-.25,2.4,hg);
const jaw=new THREE.Group();jaw.position.set(0,-.9,1.2);hg.add(jaw);dp(new THREE.BoxGeometry(1.5,.45,2.8),0,0,1.2,jaw,bm2);
for(const q of[-1,1]){dp(new THREE.ConeGeometry(.4,2.6,5),q*1.1,1.4,-1,hg,bone).rotation.x=-.9;dp(new THREE.IcosahedronGeometry(.4,0),q*1.25,.5,.9,hg,EY);for(let z=0;z<3;z++)dp(new THREE.ConeGeometry(.14,.5,4),q*.6,.4,.5+z*.8,jaw,bone)}
const fire=new THREE.Mesh(new THREE.ConeGeometry(.9,4.5,6).rotateX(1.5708).translate(0,0,2),new THREE.MeshBasicMaterial({color:0xff8a1e,transparent:true,opacity:.85}));fire.position.set(0,-.4,3.6);hg.add(fire);
const spk=[0,1,2,3,4,5,6].map(i=>{const z=-5+i*1.6;return dp(new THREE.ConeGeometry(.55,1.5,4),0,8.9-.05*z*z,z,boss,bone)});
const lg=[];for(const x of[-1,1])for(const z of[-1,1]){const l=dp(new THREE.CylinderGeometry(.9,1.2,3.2,6),x*2.8,1.8,z*3);dp(new THREE.BoxGeometry(1.8,.5,2.2),0,-1.45,.4,l,bone);lg.push(l)}
const tail=[0,1,2,3,4].map(i=>dp(new THREE.IcosahedronGeometry(1.8-.3*i,0),0,4.2-.2*i,-6-i*1.7));
const WGm=new THREE.BufferGeometry(),WPt=[[0,0,0],[8,6,-1],[11,2,-3],[7,-3,-3],[1,-3,-2]],wa=[];[[0,1,2],[0,2,3],[0,3,4]].forEach(t=>t.forEach(i=>wa.push(...WPt[i])));WGm.setAttribute("position",new THREE.Float32BufferAttribute(wa,3));WGm.computeVertexNormals();
const wm=FM(0xa83232,DS),wing=[1,-1].map(q=>{const g=new THREE.Group();g.position.set(q*2.8,8.2,.5);g.scale.x=q;const m=new THREE.Mesh(WGm,wm);m.castShadow=true;g.add(m);boss.add(g);return g});
const DC1=new THREE.Color(0x2f8f6e),DC2=new THREE.Color(0xc23b2a);
// žeravé iskry
const EN=140,ep=new Float32Array(EN*3);for(let i=0;i<EN;i++){ep[i*3]=(Math.random()-.5)*50;ep[i*3+1]=Math.random()*25;ep[i*3+2]=(Math.random()-.5)*50}
const eg=new THREE.BufferGeometry();eg.setAttribute("position",new THREE.BufferAttribute(ep,3));sc.add(new THREE.Points(eg,new THREE.PointsMaterial({size:.4,color:0xffb347,transparent:true,opacity:.8,depthWrite:false})));
const pods=add3(new THREE.CylinderGeometry(1.7,1.9,.3,12),0xf7c948,0,.95,16);pods.visible=false;
const shots=[];for(let i=0;i<40;i++){const m=new THREE.Mesh(new THREE.IcosahedronGeometry(.3,0),new THREE.MeshBasicMaterial({color:0xfff3a0}));m.visible=false;sc.add(m);shots.push(m)}
const ring=new THREE.Mesh(new THREE.TorusGeometry(1.3,.1,6,20).rotateX(1.5708),new THREE.MeshBasicMaterial({color:0xffcf4a}));ring.visible=false;sc.add(ring);
// ---------- krajina okolo arény ----------
AT=landG;
const LAND=-.5;let seed=7;const sr=()=>(seed=(seed*16807)%2147483647)/2147483647;
const at=(a,r)=>[r*Math.sin(a),r*Math.cos(a)];
const SA=[3.34,3.74,4.14],SR=62,VA=.6,VR=68; // dedinka je na opačnej strane ako salaše
 // tri salaše oproti úvodnému pohľadu kamery
function solid(L,shadow){const m=new THREE.Mesh(merge(L),MV);m.receiveShadow=true;m.castShadow=!!shadow;AT.add(m);return m}
{const L=[];
 // hory so snehom a kopce
 for(let i=0;i<34;i++){const a=i/34*6.2832+sr()*.12,r=185+sr()*55,h=42+sr()*48,w=30+sr()*22,[x,z]=at(a,r),ry=sr()*6;
  L.push(["k",[w,h,6],i%2?0x6f7396:0x62678a,[x,h/2-2,z],[0,ry,0]]);L.push(["k",[w*.3,h*.3,6],0xf4f1ee,[x,h*.85-2+.15,z],[0,ry,0]])}
 for(let i=0;i<40;i++){const a=sr()*6.2832,r=105+sr()*60,[x,z]=at(a,r),s=9+sr()*14;L.push(["i",[s],i%3?0x6b9150:0x5c8448,[x,LAND-s*.15,z],[0,sr()*6,0],[1.5,.45,1.5]])}
 // chodník od brány k salašom
 for(const a of SA)for(let r=36;r<SR-7;r+=3){const[x,z]=at(a+Math.sin(r*.4)*.015,r);L.push(["b",[2,.08,3.3],0xc7a877,[x,LAND+.08,z],[0,a,0]])}
 for(let r=36;r<VR-12;r+=3){const[x,z]=at(VA,r);L.push(["b",[2.2,.08,3.3],0xc7a877,[x,LAND+.08,z],[0,VA,0]])}
 // lesy (okolo salašov necháme čistinku)
 for(let i=0;i<520;i++){const a=sr()*6.2832,r=40+Math.pow(sr(),.7)*100,[x,z]=at(a,r);
  const[vx,vz]=at(VA,VR);if(Math.hypot(vx-x,vz-z)<27)continue;
  if(SA.some(s=>{const[px,pz]=at(s,SR);return Math.hypot(px-x,pz-z)<13||(r<SR&&Math.abs(Math.atan2(Math.sin(a-s),Math.cos(a-s)))*r<3.5)}))continue;
  const s=.7+sr()*.8,g=[0x2f5d3a,0x3a6e41,0x28503a][i%3];
  L.push(["c",[.25*s,.35*s,1.4*s,5],0x6a4a2c,[x,LAND+.7*s,z]]);L.push(["k",[1.7*s,3*s,6],g,[x,LAND+2.6*s,z]]);L.push(["k",[1.25*s,2.4*s,6],g,[x,LAND+4*s,z]])}
 for(let i=0;i<60;i++){const a=sr()*6.2832,r=37+sr()*45,[x,z]=at(a,r);L.push(["i",[.4+sr()*1.1],0x9a948a,[x,LAND+.2,z],[sr(),sr()*6,0]])}
 solid(L)}
add3(new THREE.CircleGeometry(11,24).rotateX(-1.5708),0x5aa6c9,at(1.6,58)[0],LAND+.12,at(1.6,58)[1]);
const farmM=SA.map((a,n)=>{const[x,z]=at(a,SR),ok=[],bad=[],base=[];
 const P=(L,k,args,col,p,rot,sca)=>{const ca=Math.cos(a),sa=Math.sin(a),r=rot||[0,0,0];L.push([k,args,col,[x+p[0]*ca+p[2]*sa,LAND+p[1],z-p[0]*sa+p[2]*ca],[r[0],r[1]+a,r[2]],sca])};
 for(let i=0;i<18;i++){const q=i/18*6.2832;if(Math.cos(q)>.9)continue;P(base,"b",[.3,1.4,.3],0x8a6a44,[Math.sin(q)*8.5,.7,Math.cos(q)*8.5])}
 P(ok,"b",[6.5,3.2,4.6],0x9c6b3f,[0,1.6,-1]);P(ok,"k",[5,3.4,4],0xa8382c,[0,4.9,-1],[0,.7854,0]);P(ok,"b",[1.2,2,.2],0x4a2c16,[0,1,1.35]);
 for(const q of[-2,2])P(ok,"b",[1,1,.15],0xffe38a,[q,1.8,1.35]);P(ok,"b",[.7,2,.7],0x77716a,[2,5.6,-1.5]);
 for(let i=0;i<6;i++){const sx=-5+i*2,sz=3.5+(i%3)*1.2;P(ok,"s",[.7],0xf4efe4,[sx,.9,sz],[0,0,0],[1.3,1,1]);P(ok,"i",[.35],0x33291f,[sx+.95,1.2,sz]);for(const l of[-.4,.4])P(ok,"b",[.18,.6,.18],0x33291f,[sx+l,.3,sz])}
 for(let i=0;i<14;i++)P(bad,"b",[.35,2+((i*7)%5)*.6,.35],i%2?0x2b2220:0x453530,[-3+((i*5)%13)*.5,.5+(i%3)*.25,-3+((i*3)%7)*.7],[((i%4)-1.5)*.7,i,((i%5)-2)*.5]);
 for(let i=0;i<7;i++)P(bad,"i",[.7+(i%3)*.35],0x3a3434,[-3+i,.35,((i%3)-1)*1.8]);
 solid(base);const g={ok:solid(ok,1),bad:solid(bad),x,z};g.bad.visible=false;return g});
AT=sc;

// dedinka: domčeky, studňa, ohrada so zvieratkami, kopa sena, záhradka, veterný mlyn a obyvatelia
const VIL=[],ANI=[];let mill=null,mkVil=null;
{const[vx,vz]=at(VA,VR),ca=Math.cos(VA),sa=Math.sin(VA),L=[];AT=landG;
 const P=(k,args,col,p,rot,sca)=>{const r=rot||[0,0,0];L.push([k,args,col,[vx+p[0]*ca+p[2]*sa,LAND+p[1],vz-p[0]*sa+p[2]*ca],[r[0],r[1]+VA,r[2]],sca])};
 const house=(x,z,w,d,wall,roof)=>{P("b",[w,2.6,d],wall,[x,1.3,z]);P("k",[Math.max(w,d)*.75,2.4,4],roof,[x,3.8,z],[0,.7854,0]);P("b",[.9,1.6,.15],0x4a2c16,[x,.8,z+d/2+.05]);P("b",[.8,.8,.15],0xffe38a,[x+w*.3,1.7,z+d/2+.05]);P("b",[.6,1.6,.6],0x77716a,[x-w*.25,4.7,z-d*.15])};
 house(-9,-4,4.6,3.8,0xe8d8b4,0xb5532a);house(-3,-9,4,3.4,0xd9c39a,0x8a4a2a);house(-13,3,3.8,3.4,0xefe3c6,0xa8382c);
 // studňa
 P("c",[1.3,1.4,1.1,10],0x9a948a,[2,.55,-3]);P("c",[.9,.9,.2,10],0x3a78a8,[2,1.05,-3]);for(const q of[-1,1])P("b",[.2,2.2,.2],0x6a4a2c,[2+q*1.1,1.8,-3]);P("b",[2.8,.2,.5],0x6a4a2c,[2,2.9,-3]);P("k",[1.9,.9,4],0xa8382c,[2,3.5,-3],[0,.7854,0]);
 // ohrada so zvieratkami
 const px=9,pz=-2,fw=11,fd=8;for(let i=0;i<=fw;i++)for(const sd of[-1,1])P("b",[.22,1.3,.22],0x8a6a44,[px-fw/2+i,.65,pz+sd*fd/2]);for(let i=1;i<fd;i++)for(const sd of[-1,1])P("b",[.22,1.3,.22],0x8a6a44,[px+sd*fw/2,.65,pz-fd/2+i]);
 for(const sd of[-1,1])for(const h of[.5,1])P("b",[fw,.12,.12],0x6a4a2c,[px,h,pz+sd*fd/2]);for(const sd of[-1,1])for(const h of[.5,1])P("b",[.12,.12,fd],0x6a4a2c,[px+sd*fw/2,h,pz]);
 P("b",[2.4,1.6,1.4],0x9c6b3f,[px+3.6,.8,pz-2.6]);P("b",[2.7,.15,1.8],0xa8382c,[px+3.6,1.7,pz-2.6],[0,0,.15]);
 // seno, záhradka
 P("s",[1.5],0xe0c060,[-2,.9,5],[0,0,0],[1,1.1,1]);P("s",[1.2],0xe0c060,[0,.7,6.5],[0,0,0],[1,1,1]);
 for(let r=0;r<4;r++)for(let i=0;i<7;i++)P("i",[.28],(i+r)%3?0x4a9a3a:0xd0532a,[-8+i*.9,.3,7+r*1.1]);
 // mlyn
 P("k",[2.2,8,6],0xd9c39a,[-16,4,-8]);P("b",[1.4,1,1.4],0x4a2c16,[-16,8.5,-8]);
 solid(L,1);
 {const hub=new THREE.Group();hub.add(new THREE.Mesh(merge([0,1,2,3].map(i=>["b",[.4,7.2,.15],0xf4efe4,[0,0,0],[0,0,i*1.5708]])),MV));sc.add(hub);mill=hub;mill.userData={x:vx+(-16)*ca+(-8)*sa,z:vz-(-16)*sa+(-8)*ca}}
 // zvieratká v ohrade
 for(let i=0;i<7;i++){const g=new THREE.Group(),cow=i>4,col=cow?0x6a5a4a:0xf4efe4,bd=new THREE.Mesh(merge([["s",[cow?.8:.55],col,[0,.75,0],[0,0,0],[1.3,1,1]],["s",[.3],cow?0x4a3a2a:0x33291f,[cow?.95:.7,1.1,0]],["b",[.15,.5,.15],0x33291f,[.35,.25,.2]],["b",[.15,.5,.15],0x33291f,[.35,.25,-.2]],["b",[.15,.5,.15],0x33291f,[-.35,.25,.2]],["b",[.15,.5,.15],0x33291f,[-.35,.25,-.2]]]),MV);bd.castShadow=true;g.add(bd);
  const bx=px+((i*1.37)%(fw-3)-(fw-3)/2),bz=pz+((i*2.3)%(fd-2.4)-(fd-2.4)/2);g.userData={bx:vx+bx*ca+bz*sa,bz:vz-bx*sa+bz*ca,ph:i*1.9,sp:.3+(i%3)*.12};sc.add(g);ANI.push(g)}
 // obyvatelia dedinky
 const spots=[[-6,-3],[0,-4],[3,0],[-4,4],[6,3],[-10,0]],look=[[3,0,2,4],[6,2,1,12],[2,0,3,7],[7,1,0,3],[0,3,5,10],[4,4,4,0]];
 mkVil=()=>spots.forEach((sp,i)=>{const[ci,wi,hi,col]=look[i],g=build({ci,wi,hi,col,hue:(i*57)%360,hc:i+3});g.scale.setScalar(.85);const q=[sp[0],sp[1]];g.userData={ox:vx+q[0]*ca+q[1]*sa,oz:vz-q[0]*sa+q[1]*ca,r:1.5+i%3*.7,ph:i*1.3,sp:.18+i*.03};VIL.push(g)});
 AT=sc}
function villTick(time){const k=Sc,sk=Math.sqrt(Sc);if(mkVil){const f=mkVil;mkVil=null;f()}
 if(mill){const d=mill.userData;mill.scale.setScalar(sk);mill.position.set(d.x*k+Math.sin(VA)*.9*sk,LAND+8.5*sk,d.z*k+Math.cos(VA)*.9*sk);mill.rotation.y=VA;mill.children[0].rotation.z=time*.5}
 for(const g of VIL){const d=g.userData,a=time*d.sp+d.ph;g.position.set((d.ox+Math.cos(a)*d.r)*k,LAND+1.25+Math.abs(Math.sin(time*5+d.ph))*.12,(d.oz+Math.sin(a)*d.r)*k);g.rotation.y=-a;g.scale.setScalar(.85)}
 for(const g of ANI){const d=g.userData,a=time*d.sp+d.ph;g.position.set((d.bx+Math.cos(a)*.7)*k,LAND+.35+Math.abs(Math.sin(time*3+d.ph))*.05,(d.bz+Math.sin(a*1.3)*.5)*k);g.rotation.y=-VA+Math.sin(a)*1.2;g.scale.setScalar(sk>1.2?1.4:1)}}
const smoke=[];{const m=new THREE.MeshBasicMaterial({color:0x555058,transparent:true,opacity:.55,depthWrite:false});for(let i=0;i<15;i++){const p=new THREE.Mesh(new THREE.IcosahedronGeometry(1,0),m);p.visible=false;sc.add(p);smoke.push(p)}}
const clouds=[];for(let i=0;i<9;i++){const L=[];for(let j=0;j<4;j++)L.push(["i",[4+((i+j)%3)*1.5],0xfff4e6,[j*5-8,(j%2)*1.5,0],[0,j,0],[1.3,.6,1]]);const m=new THREE.Mesh(merge(L),MV);const[x,z]=at(i/9*6.2832,120+(i%3)*25);m.position.set(x,52+(i%4)*7,z);sc.add(m);clouds.push(m)}
// počet stojacich salašov: padnuté horia
function farmsShow(n){farmM.forEach((f,i)=>{f.ok.visible=i<n;f.bad.visible=i>=n})}
function landTick(time,dt,n){smoke.forEach((p,i)=>{const f=farmM[Math.min(2,n+i%Math.max(1,3-n))];p.visible=n<3;const q=(time*.18+i/15*1.7)%1;p.position.set(f.x*Sc+Math.sin(i*3+q*4)*1.5,1+q*16,f.z*Sc+Math.cos(i*2)*1.5);p.scale.setScalar(.6+q*2.2)});
 villTick(time);clouds.forEach((m,i)=>{m.position.x+=dt*(1+i%3*.4);if(m.position.x>190)m.position.x=-190})}
// ---------- stav hry (príde zo servera) ----------
let fS=0,aim=0,aimT=0;
let ws=[],hp0=300000,hp=hp0,farms=3,bossN=0,won=0,wonStart=0,running=true,elapsed=0,DAY=86400,count=0,flash=0,shake=0,roar=0,cry=0,cryCd=0,phase=0,bt=0,pv=null,banner=null;
let roarC=null,hideFn=null,clearNear=false,scaleHook=null,sInit=false; // reel štúdio: hideFn(w) skryje panáčikov, ktorí zavadzajú v zábere; clearNear skryje divákov pred kamerou
let eye={x:0,y:0},fxs=[],nums=[],bub=[],conf=[],flames_=0,clock=0;
const bg={},wg={};
const num=x=>Math.round(x).toLocaleString("sk-SK");
function build(cfg){const key=cfg.ci+"|"+cfg.hi+"|"+cfg.col+"|"+cfg.hue+"|"+cfg.hc;
 bg[key]=bg[key]||merge(body(cfg.ci,cfg.col,cfg.hc,"hsl("+cfg.hue+",75%,55%)").concat(hat(cfg.hi,cfg.col,[0x2b1b10,0x6b4a2a,0xd9b26a,0x1a1a1a,0xb5532a][cfg.hc%5])));
 wg[cfg.wi]=wg[cfg.wi]||merge(WP[cfg.wi]);
 const gr=new THREE.Group(),b=new THREE.Mesh(bg[key],MV),w=new THREE.Mesh(wg[cfg.wi],MV);b.castShadow=w.castShadow=true;w.position.set(.66,1.27,.66);gr.add(b,w);gr.userData.w=w;sc.add(gr);return gr}
const rgb=c=>{CL.set(c);return[CL.r,CL.g,CL.b]};
function mkW(d){const cfg={ci:d.ci,wi:d.wi,hi:d.hi,col:COLS[d.col],hue:hs(d.city||"")%360,hc:hs(d.name+d.city)};
 const w={id:d.id,key:[d.ci,d.wi,d.hi,d.col,d.city].join(),cfg,name:d.name,city:d.city,say:d.say||"",dmg:d.dmg||0,hits:d.hits||0,joinedAt:d.joinedAt,npc:d.npc,you:false,tier:WPN[d.wi][1],x:0,y:0,tx:0,ty:0,next:clock+Math.random()*8,hit:0,sc:0,fs:1,em:null,ph:Math.random()*6,sayAt:performance.now()+3000+Math.random()*30000};
 w.cl={t:rgb(cfg.col),s:rgb([0xffe0bd,0xf1c27d,0xd9a066,0x8d5524][cfg.hc%4]),f:rgb("hsl("+cfg.hue+",75%,55%)"),h:rgb([0x2b1b10,0x6b4a2a,0xd9b26a,0x1a1a1a,0xb5532a][cfg.hc%5])};w.py=.8;w.pr=0;w.ps=1;return w}
// rozloženie: špirála okolo draka. Panáčik si drží veľkosť, s počtom rastie aréna (Sc), nie zmenšovanie
function layout(){const n=ws.length,fs=Math.max(.75,1.1-n/4000),sp=1.9*fs,c2=1.155*sp*sp/Math.PI;
 ws.forEach((w,i)=>{const a=i*2.39996,r=Math.sqrt(81+c2*i);w.tx=r*Math.cos(a);w.ty=r*Math.sin(a);w.fs=fs});
 St=Math.min(3.2,Math.max(1,Math.sqrt(81+c2*n)/19))}
// vykreslenie: všetci panáčikovia sa kreslia hromadne (jedno teleso na kombináciu triedy a pokrývky), zbrane zvlášť
const IG=new Map(),WGI=new Map(),iGeo=new Map();
function instGeo(ci,hi){const k=ci+"|"+hi;let g=iGeo.get(k);if(!g){INST=true;g=mergeI(body(ci,TUN,0,FLG).concat(hat(hi,TUN,HAR)));INST=false;iGeo.set(k,g)}return g}
function grow(map,key,n,mk){let g=map.get(key);if(!g||g.cap<n){if(g){sc.remove(g.m);g.m.dispose()}const cap=Math.max(16,Math.ceil(n*1.5));g=mk(cap);g.cap=cap;g.m.frustumCulled=false;sc.add(g.m);map.set(key,g)}return g}
function rebuildInst(){const gb=new Map(),gw=new Map(),shadow=ws.length<=800;
 for(const w of ws){const k=w.cfg.ci+"|"+w.cfg.hi;if(!gb.has(k))gb.set(k,[]);gb.get(k).push(w);if(!gw.has(w.cfg.wi))gw.set(w.cfg.wi,[]);gw.get(w.cfg.wi).push(w)}
 for(const g of IG.values()){g.list=[];g.m.count=0}for(const g of WGI.values()){g.list=[];g.m.count=0}
 for(const [k,list] of gb){const [ci,hi]=k.split("|").map(Number),
   g=grow(IG,k,list.length,cap=>{const geo=instGeo(ci,hi);["iT","iS","iF","iH"].forEach(n=>geo.setAttribute(n,new THREE.InstancedBufferAttribute(new Float32Array(cap*3),3)));return{m:new THREE.InstancedMesh(geo,MI,cap)}});
  g.list=list;g.m.count=list.length;g.m.castShadow=shadow;const A=g.m.geometry.attributes;
  list.forEach((w,i)=>{A.iT.setXYZ(i,...w.cl.t);A.iS.setXYZ(i,...w.cl.s);A.iF.setXYZ(i,...w.cl.f);A.iH.setXYZ(i,...w.cl.h)});["iT","iS","iF","iH"].forEach(n=>A[n].needsUpdate=true)}
 for(const [wi,list] of gw){wg[wi]=wg[wi]||merge(WP[wi]);const g=grow(WGI,wi,list.length,cap=>({m:new THREE.InstancedMesh(wg[wi],MV,cap)}));g.list=list;g.m.count=list.length;g.m.castShadow=shadow}}
const T1=new THREE.Matrix4(),T2=new THREE.Matrix4(),TV=new THREE.Vector3(),TQ=new THREE.Quaternion(),TQ2=new THREE.Quaternion(),TS=new THREE.Vector3(),AXY=new THREE.Vector3(0,1,0),AXX=new THREE.Vector3(1,0,0);
function drawInst(){
 for(const g of IG.values()){let i=0;for(const w of g.list){TV.set(w.x,w.py,w.y);TQ.setFromAxisAngle(AXY,w.pr);TS.setScalar(w.ps);T1.compose(TV,TQ,TS);g.m.setMatrixAt(i++,T1)}g.m.instanceMatrix.needsUpdate=true}
 for(const g of WGI.values()){let i=0;for(const w of g.list){TV.set(w.x,w.py,w.y);TQ.setFromAxisAngle(AXY,w.pr);TS.setScalar(w.ps);T1.compose(TV,TQ,TS);TV.set(.66,1.27,.66);TQ2.setFromAxisAngle(AXX,-w.hit*1.3);TS.set(1,1,1);T2.compose(TV,TQ2,TS);T1.multiply(T2);g.m.setMatrixAt(i++,T1)}g.m.instanceMatrix.needsUpdate=true}}
// aréna a krajina rastú s počtom bojovníkov (steny a rady divákov do šírky, výška ostáva)
function applyScale(){const r=Sc/(ScA||1);ScA=Sc;arenaG.scale.set(Sc,1,Sc);landG.scale.set(Sc,Math.sqrt(Sc),Sc);if(skyM)skyM.scale.setScalar(Sc);sc.fog.near=150*Sc;sc.fog.far=430*Sc;cam.far=900*Sc;cam.updateProjectionMatrix();
 const s=sun.shadow.camera;s.left=s.bottom=-26*Sc;s.right=s.top=26*Sc;s.far=120+60*Sc;s.updateProjectionMatrix();
 for(const q of RAD){q.m.position.x=q.x*Sc;q.m.position.z=q.z*Sc}crowdLayout();if(scaleHook&&r!==1)scaleHook(r)}
// v aréne je fyzicky každý bojovník
function setFighters(list,meId){const show=list;
 const old=new Map(ws.map(w=>[w.id,w])),fresh=[];
 ws=show.map(d=>{let w=old.get(d.id);const key=[d.ci,d.wi,d.hi,d.col,d.city].join();
  if(w&&w.key===key){old.delete(d.id);w.say=d.say;w.dmg=d.dmg;w.hits=d.hits||0}else{const n=mkW(d);if(w){n.x=w.x;n.y=w.y;n.sc=1}else{fresh.push(n);n.isNew=true}w=n}
  w.you=d.id===meId;return w});
 layout();rebuildInst();if(!sInit){sInit=true;Sc=St;applyScale()}fresh.forEach(w=>{if(!w.x){w.x=w.tx*1.4;w.y=w.ty*1.4}});return fresh}
function say(w,s){bub=bub.filter(b=>b.w!==w);bub.push({w,s,t:0})}
function confetti(){for(let i=0;i<150;i++)conf.push({x:Math.random()*W,y:-20-Math.random()*300,vx:(Math.random()-.5)*2,vy:2+Math.random()*3,c:rp(COLS),r:Math.random()*6.28})}
// viditeľné údery; skutočné zdravie počíta server
function hits(rdt){clock+=rdt;if(won||!running)return;
 for(const w of ws)if(clock>=w.next){const T=TIERS[w.tier],cr=Math.random()<.1,d=T.d*(cr?3:.78);w.next=clock+T.t*(.8+.4*Math.random());w.hit=1;flash=.5;eye.x=w.x;eye.y=w.y;if(typeof SND!=="undefined")SND.hit(cr);
  if(fxs.length<40)fxs.push({x:w.x,y:w.y,t:0});if(nums.length<18&&(cr||Math.random()<.1))nums.push({x:(Math.random()-.5)*150,v:Math.round(d),t:0,c:cr});
  if(cr)shake=Math.max(shake,.2);if(bub.length<3&&Math.random()<.004)say(w,rp(CRIES))}}
function animate(rdt){hits(rdt);flash=Math.max(0,flash-.02);const now=performance.now();
 for(const w of ws){w.x+=(w.tx-w.x)*.1;w.y+=(w.ty-w.y)*.1;w.hit=Math.max(0,w.hit-.08);w.sc+=(1-w.sc)*.1;
  if(w.say&&now>w.sayAt){w.sayAt=now+(w.you?12000:25000)+Math.random()*15000;if(w.you||bub.length<4)say(w,w.say)}}
 fxs.forEach(a=>a.t+=rdt);fxs=fxs.filter(a=>a.t<.35);nums.forEach(a=>a.t+=rdt*.7);nums=nums.filter(a=>a.t<1);bub.forEach(b=>b.t+=rdt);bub=bub.filter(b=>b.t<2.4);
 if(running&&!won)elapsed+=rdt}
function render(rdt){
 const now=performance.now(),p=hp/hp0;bt+=rdt*(1+(1-p)*.8);Sc+=(St-Sc)*Math.min(1,rdt*1.5);if(Math.abs(Sc-ScA)>.004)applyScale();const k=bt;cry=Math.max(0,cry-rdt);shake=Math.max(0,shake-rdt*.8);
 camStep(rdt,now);
 fS+=(flash-fS)*.15;dm.color.copy(DC1).lerp(DC2,1-p);dm.emissive.setRGB(Math.min(.35,fS*.5)+(p<.3?.1:0),Math.min(.2,fS*.3),Math.min(.2,fS*.3));
 // útek: príšera vzlietne a mieri k salašu, ktorý práve zničila
 const esc=won<0?Math.min(1,(now-wonStart)/5000):0,fm=farmM[Math.min(2,farms)];
 boss.visible=won<=0&&!(won<0&&esc>=1);boss.position.set(fm.x*Sc*esc,.8+.25*Math.sin(k*1.6)+Math.sin(esc*3.14)*28,fm.z*Sc*esc);if(esc)aim=Math.atan2(fm.x,fm.z);
 const standing=won<0&&esc<.9?Math.min(3,farms+1):farms;farmsShow(standing);landTick(bt,rdt,standing);boss.rotation.z=.03*Math.sin(k*.8);bd.scale.y=.85+.025*Math.sin(k*2);
 if(now>aimT){aimT=now+1500;aim=Math.atan2(eye.x,eye.y)}boss.rotation.y+=((((aim-boss.rotation.y+Math.PI)%6.2832)+6.2832)%6.2832-Math.PI)*.03;
 nk.forEach((m,i)=>{m.position.x=Math.sin(k*1.2+i*.5)*.5;m.position.y=[7.2,9,10.6][i]+.15*Math.sin(k*1.5+i)});
 const rcy=Math.floor(k/14);if(roarC===null)roarC=rcy;else if(rcy!==roarC){roarC=rcy;if(!won&&running&&typeof SND!=="undefined")SND.sfx("roar")}
 let ro=(k%7)/7<.25?Math.sin((k%7)/7*12.566):0;if(roar>0){ro=Math.max(ro,Math.sin(Math.min(1,roar)*3.14));roar-=rdt*.7}
 hg.rotation.y=.35*Math.sin(k*.7);hg.rotation.x=.1*Math.sin(k*1.1)-ro*.5;jaw.rotation.x=.1+.08*Math.sin(k*4)+ro*.8;fire.scale.set(1,1,ro>.3?ro*(1+.3*Math.sin(k*40)):.001);
 wing[0].rotation.z=.2+.55*Math.sin(k*2.2);wing[1].rotation.z=-wing[0].rotation.z;wing[0].rotation.y=wing[1].rotation.y=.15*Math.sin(k*2.2+1);
 tail.forEach((m,i)=>{m.position.x=Math.sin(k*1.8-i*.8)*(.3+i*.35);m.position.y=4.2-.2*i+.15*Math.sin(k*1.8-i*.8)});
 lg.forEach((m,i)=>m.position.y=1.8+Math.max(0,Math.sin(k*2+(i%3?0:3.14)))*.4);spk.forEach((m,i)=>m.scale.y=1+.25*Math.sin(k*3-i*.6));
 const amp=.3+(cry>0?.9:0)+shake*.5;crowdTick(amp);
 flames.forEach((f,i)=>f.scale.set(1,.8+.3*Math.sin(bt*9+i*2),1));
 for(let i=0;i<EN;i++){ep[i*3+1]+=rdt*(1.5+(i%5)*.3);if(ep[i*3+1]>25)ep[i*3+1]=0}eg.attributes.position.needsUpdate=true;
 sc.background.setHex(won<0||(running&&LIMIT-elapsed/DAY<1.5)?0x8a5a72:0xf6b873);sc.fog.color.copy(sc.background);
 let you=null;
 for(const w of ws){const f=w.fs*w.sc;let y=.8+w.hit*.5,sp=0,sf=1;
  if(w.em){const q=bt-w.em.t;if(q>2)w.em=null;else if(w.em.k=="spin")sp=q*9;else if(w.em.k=="jump")y+=Math.abs(Math.sin(q*6))*1.6;else sf=1+.25*Math.abs(Math.sin(q*5))}
  if(cry>0)y+=Math.abs(Math.sin(bt*8+w.ph))*.8;y+=Math.abs(Math.sin(bt*2+w.ph))*.04;
  w.py=y;w.pr=Math.atan2(-w.x,-w.y)+sp;w.ps=(hideFn&&hideFn(w))?.0001:f*sf;if(w.you)you=w}
 drawInst();
 if(pv){let y=1.25,sp=0,sf=1;const e=pv.em;if(e){const q=bt-e.t;if(q>2)pv.em=null;else if(e.k=="spin")sp=q*9;else if(e.k=="jump")y+=Math.abs(Math.sin(q*6))*1.6;else sf=1+.25*Math.abs(Math.sin(q*5))}
  pv.g.position.set(0,y,16);pv.g.rotation.y=bt*.8+sp;pv.g.scale.setScalar(pv.fs*sf);pods.visible=true}else pods.visible=false;
 ring.visible=!!you;if(you){ring.position.set(you.x,.9,you.y);ring.scale.setScalar(you.fs*1.1)}
 shots.forEach((m,i)=>{const a=fxs[i];m.visible=!!a;if(a){const q=a.t/.35;m.position.set(a.x*(1-q),2+3*q+2*Math.sin(q*3.14),a.y*(1-q))}});
 viewShift();
 rn.render(sc,cam)}
function bubble(g,s,x,y,you){g.font="700 21px 'Baloo 2',sans-serif";const w=g.measureText(s).width+18,l=Math.max(6,Math.min(W-w-6,x-w/2));
 g.fillStyle=you?"#ffcf4a":"#fff";g.beginPath();g.rect(l,y-32,w,28);g.moveTo(x-6,y-4);g.lineTo(x,y+4);g.lineTo(x+6,y-4);g.fill();g.fillStyle="#1b1330";g.textAlign="center";g.textBaseline="middle";g.fillText(s,l+w/2,y-17)}
function text(g,s,x,y,f,c,a,m){g.textAlign=a||"center";g.textBaseline="middle";g.lineJoin="round";g.font=f+' "Baloo 2",sans-serif';g.lineWidth=6;g.strokeStyle="#1b1330";g.strokeText(s,x,y,m);g.fillStyle=c;g.fillText(s,x,y,m)}
function project(x,y,z){V3.set(x,y,z).project(cam);return{x:(V3.x*.5+.5)*W,y:(-V3.y*.5+.5)*H,ok:V3.z<1}}
function worldFx(g){const b0=project(0,10,0);
 for(const a of nums){g.globalAlpha=Math.max(0,1-a.t);text(g,(a.c?"KRIT -":"-")+a.v,b0.x+a.x,b0.y-a.t*60,a.c?"800 32px":"800 22px",a.c?"#ffd54a":"#fff")}g.globalAlpha=1;
 for(const b of bub){if(hideFn&&hideFn(b.w))continue;const q=project(b.w.x,.8+3.6*b.w.fs,b.w.y);if(q.ok)bubble(g,b.s,q.x,q.y,b.w.you)}
 for(const c of conf){c.x+=c.vx;c.y+=c.vy;c.r+=.1;g.fillStyle=c.c;g.fillRect(c.x,c.y,7,4)}conf=conf.filter(c=>c.y<H+20)}
function gameStatus(){const left=Math.max(.001,LIMIT-elapsed/DAY),need=Math.ceil(hp/(left*DAYDMG));return{left,day:Math.min(LIMIT,Math.floor(elapsed/DAY)+1),missing:Math.max(0,need-count)}}
const bossName=()=>BOSSES[bossN%BOSSES.length][0];
function bar(g,y){const p=Math.max(0,hp/hp0),bw=Math.min(492,W-48),bx=(W-bw)/2;text(g,bossName().toUpperCase(),W/2,y,"800 34px","#ffcf4a");g.fillStyle="#00000088";g.fillRect(bx,y+24,bw,22);g.fillStyle=p>.25?"#7bd88f":"#eb5757";g.fillRect(bx,y+24,bw*p,22);text(g,num(hp)+" / "+num(hp0),W/2,y+36,"700 16px","#fff")}
applyScale();
