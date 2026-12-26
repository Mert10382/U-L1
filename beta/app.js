const ROOT="../"; /* data.js and videos/ belong to the main site */
if(typeof MAPS==="undefined"||typeof TYPES==="undefined"){
  document.body.innerHTML=`<div style="max-width:560px;margin:14vh auto;padding:28px;border-radius:26px;background:#14171c;font-size:16px;line-height:1.55"><h2 style="margin:0 0 8px">data.js has an error</h2><p style="margin:0 0 8px;color:#ffb58f">${window.__dataErr||"data.js is missing or broken."}</p><p style="margin:0;color:#c3cad4">Usual causes: a decimal comma (write 7.5, not 7,5), a missing comma between lineups, or a missing quote or bracket.</p></div>`;
  throw new Error("data.js failed to load");
}
const $=(s,r=document)=>r.querySelector(s);
const L=v=>v==null?"":typeof v==="string"?v:(v.en||v.tr||"");
const esc=v=>String(v).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[c]);
const el=(tag,cls,html)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(html!=null)e.innerHTML=html;return e};
const btn=(cls,html,fn,label)=>{const b=el("button",cls,html);b.type="button";b.onclick=fn;if(label){b.setAttribute("aria-label",label);b.title=label}return b};
const IC={
  search:'<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/>',back:'<path d="M15 5l-7 7 7 7"/>',
  gear:'<circle cx="12" cy="12" r="3.2"/><path d="M12 2.8v2.6M12 18.6v2.6M2.8 12h2.6M18.6 12h2.6M5.5 5.5l1.8 1.8M16.7 16.7l1.8 1.8M5.5 18.5l1.8-1.8M16.7 7.3l1.8-1.8"/>',
  check:'<path d="m5 12.5 4.5 4.5L19 7.5"/>',x:'<path d="M6 6l12 12M18 6 6 18"/>',full:'<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
  plus:'<path d="M12 5v14M5 12h14"/>',minus:'<path d="M5 12h14"/>',replay:'<path d="M4.5 12a7.5 7.5 0 1 0 2.6-5.7M4.5 4v4.5H9"/>'
},ICF={
  star:'<path d="m12 2.8 2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4L2.8 9.5l6.4-.8z"/>',play:'<path d="M7.5 4.2v15.6a.8.8 0 0 0 1.2.7l12-7.8a.8.8 0 0 0 0-1.4l-12-7.8a.8.8 0 0 0-1.2.7z"/>',pause:'<path d="M7 4.5h3.4v15H7zM13.6 4.5H17v15h-3.4z"/>',
  smoke:'<path d="M7.5 18.5a4.2 4.2 0 0 1-.7-8.3A5.6 5.6 0 0 1 17.6 9.4a4.6 4.6 0 0 1-.6 9.1z"/>',molly:'<path d="M12 2.5c.7 3.2 4.7 5.2 4.7 10.1a4.7 4.7 0 0 1-9.4 0c0-2 .9-3.4 1.8-4.4.3 1.4 1 2.2 1.9 2.5C10.8 8.2 11 5.2 12 2.5z"/>',
  flash:'<path d="M13.5 2 5.5 13.2h5.2L9.8 22l8.7-11.6h-5.4z"/>',he:'<path d="m12 1.5 2 5.7 5.4-2.6-2.6 5.4 5.7 2-5.7 2 2.6 5.4-5.4-2.6-2 5.7-2-5.7-5.4 2.6L7.2 14l-5.7-2 5.7-2-2.6-5.4L10 7.2z"/>'
};
const ic=n=>IC[n]?`<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[n]}</svg>`:`<svg class="i" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${ICF[n]}</svg>`;

/* ---------- saved in this browser, same keys as the main site ---------- */
const read=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}};
const write=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const K={set:"nadeDefteri",fav:"cs2ul_favorites_v1",learn:"cs2ul_learn_v1",best:"cs2ul_quiz_best_v1",streak:"cs2ul_quiz_streak_v1",daily:"cs2ul_daily_v1"};
let S=Object.assign({autoplay:true},read(K.set,{}));const save=()=>write(K.set,S);
let FAV=read(K.fav,[]);if(!Array.isArray(FAV))FAV=[];
let LEARN=read(K.learn,{})||{};
const sideOf=l=>String((l&&l.side)||"T").toUpperCase()==="CT"?"CT":"T";
const favKey=(m,l)=>`${m.id}:${m.lineups.indexOf(l)}`,isFav=(m,l)=>FAV.includes(favKey(m,l));
const toggleFav=(m,l)=>{const k=favKey(m,l);FAV=isFav(m,l)?FAV.filter(x=>x!==k):[...FAV,k];write(K.fav,FAV)};
const favs=()=>MAPS.flatMap(m=>m.lineups.filter(l=>isFav(m,l)).map(l=>({m,l})));
const learnKey=(m,l)=>`${m.id}|${l.video||L(l.title)+"@"+l.x+","+l.y}`;
const isLearned=(m,l)=>!!(LEARN[learnKey(m,l)]||{}).ok,noteOf=(m,l)=>(LEARN[learnKey(m,l)]||{}).note||"";
function setLearn(m,l,patch){
  const k=learnKey(m,l),e=Object.assign({},LEARN[k],patch);
  if(e.ok){if(!e.d)e.d=new Date().toLocaleDateString("sv")}else{delete e.ok;delete e.d}
  if(!e.note)delete e.note;
  if(Object.keys(e).length)LEARN[k]=e;else delete LEARN[k];write(K.learn,LEARN);
}
const learnedN=m=>m.lineups.filter(l=>isLearned(m,l)).length;
const combosOf=m=>(typeof COMBOS!=="undefined"?COMBOS:[]).filter(c=>c.map===m.id&&c.points&&c.points.length);
const num=v=>v!==""&&v!=null&&Number.isFinite(Number(v)),hasThrow=l=>num(l.throwX)&&num(l.throwY);
const typeName=k=>L(TYPES[k].name),plural=k=>({smoke:"Smokes",molly:"Molotovs",flash:"Flashes",he:"HE"})[k]||typeName(k);
const DIFF=["Easy","Medium","Hard","Very hard","Expert"],lvl=l=>clamp(Math.round(Number(l.difficulty)||1),1,5);
const stars=l=>`<span class="stars" aria-label="Difficulty ${lvl(l)} of 5">${[1,2,3,4,5].map(i=>`<span class="${i<=lvl(l)?"":"o"}">${ic("star")}</span>`).join("")}</span>`;
const keys=l=>l.throw?L(l.throw).split("+").map(x=>`<kbd>${esc(x.trim())}</kbd>`).join("+"):"";

/* landings of the same type closer than this (percent) share one pin */
const GROUP=2.5;
function groups(list){
  const out=[];
  list.forEach(l=>{
    const g=out.find(g=>g.type===l.type&&g.side===sideOf(l)&&Math.hypot(g.x-l.x,g.y-l.y)<=GROUP);
    if(g){g.m.push(l);g.x=g.m.reduce((a,o)=>a+ +o.x,0)/g.m.length;g.y=g.m.reduce((a,o)=>a+ +o.y,0)/g.m.length}
    else out.push({type:l.type,side:sideOf(l),x:+l.x,y:+l.y,m:[l]});
  });
  return out;
}
/* ---------- search: 3 exact, 2 every word starts a word of the title, 1 small typos ---------- */
const norm=s=>String(s).toLowerCase().replace(/ı/g,"i").normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]+/g," ").trim();
function lev(a,b){const p=Array.from({length:b.length+1},(_,j)=>j);
  for(let i=1;i<=a.length;i++){let d=p[0];p[0]=i;for(let j=1;j<=b.length;j++){const t=p[j];p[j]=Math.min(p[j]+1,p[j-1]+1,d+(a[i-1]===b[j-1]?0:1));d=t}}return p[b.length]}
function score(title,q){
  const T=norm(title),Q=norm(q);if(!Q)return 0;if(T===Q)return 3;
  const tw=T.split(" "),qw=Q.split(" ");
  if(qw.every(w=>tw.some(h=>h.startsWith(w)))||T.replace(/ /g,"").includes(Q.replace(/ /g,"")))return 2;
  return qw.every(w=>{const tol=w.length<=3?0:w.length<=6?1:2;return tw.some(h=>lev(w,h)<=tol||(h.length>w.length&&lev(w,h.slice(0,w.length))<=tol))})?1:0;
}

/* ================= state + routing ================= */
const st={view:"",hero:MAPS[0],map:null,side:"all",level:"",type:"smoke",sel:null,grp:null,toLearn:false};
const homeStage=new Stage($("#homeStage"),"hero"),mapStage=new Stage($("#mapStage"),"top");
const narrow=()=>innerWidth<=900;
homeStage.frame=S3=>{
  const W=innerWidth,H=innerHeight,r=S3.w/S3.h;
  if(narrow()){const w=Math.max(W*1.75,560);return {w,left:(W-w)/2-w*.03,top:H*.5-w/r*.56}}
  /* 1440x900 -> 1500 wide at 90,14, as in the design */
  const k=Math.max(W/1440,H/900*.92),w=1500*k;return {w,left:W-w+150*k,top:14*k-(k-1)*60};
};
mapStage.frame=S3=>{
  const wrap=$("#mapStage").getBoundingClientRect(),W=wrap.width,H=wrap.height,b=S3.box,bw=b[2]-b[0],bh=(b[3]-b[1])*S3.h/S3.w;
  const nr=narrow(),pw=innerWidth<=1240?436:504,x0=nr?6:14,y0=nr?66:78,x1=nr?W-6:W-pw,y1=nr?H-62:H-6;
  const w=Math.min((x1-x0)/bw,(y1-y0)/bh)*1,cx=(x0+x1)/2,cy=(y0+y1)/2;
  return {w,left:cx-(b[0]+b[2])/2*w,top:cy-(b[1]+b[3])/2*w*S3.h/S3.w,cx,cy};
};
addEventListener("stage-resize",()=>{homeStage.layout();mapStage.layout()});
document.addEventListener("visibilitychange",()=>{if(!document.hidden){homeStage.kick();mapStage.kick()}});

function go(h){if(location.hash===h)route();else location.hash=h}
function route(){
  const [a,b]=location.hash.replace(/^#\/?/,"").split("/");closeSearch();
  if(a==="quiz")return openQuiz();
  const m=MAPS.find(m=>m.id===a);
  if(m)return openMap(m,b);
  openHome();
}
addEventListener("hashchange",route);
function show(v){
  st.view=v;quizTimerStop();$("#panel").innerHTML="";
  $("#home").classList.toggle("hide",v!=="home");$("#map").classList.toggle("hide",v==="home");
  document.body.classList.remove("aim");
  if(v==="home"){mapStage.stop();homeStage.start()}else{homeStage.stop();mapStage.start()}
  scrollTo(0,0);drawNav();
}

/* ================= top bar ================= */
/* back to the classic 2D site, on the same map when one is open */
function classicLink(cls){const a=el("a","classic "+cls,`${ic("back")}Classic site`);a.href=`../index.html${st.view==="map"?"#/"+st.map.id:""}`;a.title="Go to the classic 2D site";return a}
function drawNav(){
  const n=$("#nav");n.innerHTML="";n.classList.toggle("map-view",st.view!=="home");
  if(st.view==="home")n.append(el("div","brand",`CS2 Utility Library <em>Beta</em>`));
  else{
    n.append(btn("backb",`${ic("back")}<span>${st.view==="quiz"?"Mini Quiz":esc(st.map.name)}</span>`,()=>go("#/"),"Back to maps"));
    if(st.view==="map"){
      const t=el("div","tog glass");t.setAttribute("role","group");t.setAttribute("aria-label","Side");
      [["T","T"],["CT","CT"],["all","All"]].forEach(([v,x])=>{const b=btn("",x,()=>{st.side=v;pickFirst();drawMap(true)});b.setAttribute("aria-pressed",st.side===v);t.append(b)});
      n.append(t);
    }
  }
  n.append(classicLink("glass"));
  const r=el("div","right"),s=el("div","search");
  s.innerHTML=`<label class="glass">${ic("search")}<input id="q" type="search" placeholder="Search lineups" aria-label="Search lineups" autocomplete="off"></label><div class="res glass hide" id="res"></div>`;
  r.append(s,btn("nbtn tx",`Favorites${FAV.length?`<b>${FAV.length}</b>`:""}`,favDialog));
  if(st.view!=="quiz")r.append(btn("nbtn w","Mini Quiz",()=>go("#/quiz")));
  r.append(btn("nbtn ic",ic("gear"),setDialog,"Settings"));n.append(r);
  const q=$("#q");q.oninput=doSearch;q.onfocus=doSearch;
  q.onkeydown=e=>{if(e.key==="Enter"){const f=$("#res .it");if(f)f.click()}else if(e.key==="Escape"){q.blur();closeSearch()}else if(e.key==="ArrowDown"){const f=$("#res .it");if(f){e.preventDefault();f.focus()}}};
}
function closeSearch(){const r=$("#res");if(r)r.classList.add("hide")}
document.addEventListener("pointerdown",e=>{if(!e.target.closest(".search"))closeSearch()});
function doSearch(){
  const q=$("#q").value.trim(),r=$("#res");if(!q){closeSearch();return}
  const all=[];MAPS.forEach(m=>{m.lineups.forEach(l=>all.push({m,l,s:score(L(l.title),q)}));combosOf(m).forEach(l=>all.push({m,l,s:score(L(l.title),q)}))});
  const best=Math.max(0,...all.map(o=>o.s)),hit=best?all.filter(o=>o.s===best):[];
  if(st.map)hit.sort((a,b)=>(b.m===st.map)-(a.m===st.map));
  r.innerHTML="";r.classList.remove("hide");
  if(!hit.length)r.innerHTML=`<div class="empty">No lineup called "${esc(q)}".</div>`;
  hit.slice(0,30).forEach(({m,l})=>r.append(item(m,l,`${m.name}, ${sideOf(l)}`,()=>{$("#q").value="";closeSearch();openLineup(m,l)})));
}
function openLineup(m,l){
  st.side=st.side==="all"?"all":sideOf(l);st.want=l;st.toLearn=false;
  if(st.view==="map"&&st.map===m){select(l);return}
  const h=`#/${m.id}/${l.points?"c"+combosOf(m).indexOf(l):m.lineups.indexOf(l)}`;go(h);
}

/* ================= list row ================= */
const thumb=l=>l.video?`thumbs/${l.video.split("/").pop().replace(/\.\w+$/,"")}.webp`:"";
function item(m,l,subt,fn){
  const b=btn("it",`<span class="th">${ic(l.points?"smoke":l.type)}</span><span class="tx">${esc(L(l.title))}<span>${esc(subt)}</span></span>${!l.points&&isLearned(m,l)?`<span class="ck" title="Learned">${ic("check")}</span>`:""}${stars(l)}`,fn);
  if(l.video){
    const i=new Image();i.alt="";i.loading="lazy";i.src=thumb(l);b.firstChild.append(i);
    /* a new video without a thumbnail yet: show a frame of the video itself */
    i.onerror=()=>{const v=document.createElement("video");v.muted=true;v.preload="metadata";v.src=ROOT+l.video+"#t=2";v.onerror=()=>v.remove();i.replaceWith(v)};
  }
  return b;
}
const subline=l=>l.points?l.points.map(p=>L(p.label)||typeName(p.type)).join(", "):[L(l.variant),L(l.throw)].filter(Boolean).join(", ");

/* ================= home ================= */
/* three throws that show the map best; the rest of the maps pick spread-out T smokes by themselves */
const HERO={mirage:[[0,1.9],[3,1.6],[4,2.2]]};
function heroThrows(m){
  let ls=(HERO[m.id]||[]).map(([i,h])=>[m.lineups[i],h]).filter(([l])=>l&&l.type==="smoke");
  if(!ls.length){const c=m.lineups.filter(l=>l.type==="smoke"&&hasThrow(l)&&homeStage.at(+l.x,+l.y)[0]>(narrow()?22:34)).sort((a,b)=>(sideOf(a)==="CT")-(sideOf(b)==="CT")),o=[];
    c.forEach(l=>{if(o.length<3&&o.every(x=>Math.hypot(x.x-l.x,x.y-l.y)>13))o.push(l)});ls=o.map(l=>[l])}
  return ls.map(([l,h],i)=>({from:hasThrow(l)?[+l.throwX,+l.throwY]:null,to:[+l.x,+l.y],type:"smoke",hgt:h,r:.52,delay:.35+i*.28,color:[1,.60,.36]}));
}
function openHome(){show("home");document.title="CS2 Utility Library Beta";drawDock();drawHero(st.hero)}
function drawDock(){
  const d=$("#dock");d.innerHTML="";
  MAPS.forEach(m=>{const n=m.lineups.length;
    const b=btn(n?"":"no",`<span class="pic"><img src="assets/${m.id}-dock.webp?v=${window.V}" alt="" onerror="this.remove()"></span><span class="n"><span>${esc(m.name)}</span><span>${n||(m.new?"New":"")}</span></span>`,()=>{if(st.hero===m)go("#/"+m.id);else drawHero(m)});
    b.setAttribute("aria-pressed",st.hero===m);b._m=m;d.append(b)});
}
async function drawHero(m){
  st.hero=m;document.querySelectorAll("#dock button").forEach(b=>{const on=b._m===m;b.setAttribute("aria-pressed",on);if(on&&innerWidth<=1240)b.scrollIntoView({block:"nearest",inline:"center"})});
  const n=m.lineups.length,c=combosOf(m),k=learnedN(m),h=$("#hero");
  h.innerHTML=`<h1 class="${m.name.length>8?"long":""}">${esc(m.name)}</h1><p>${n?`${n} lineup${n>1?"s":""}${c.length?`, ${c.length} combo${c.length>1?"s":""}`:""}`:"No lineups yet"}</p>`;
  const a=el("div","cta");a.append(btn("pill","Open map",()=>go("#/"+m.id)));
  if(c.length)a.append(btn("pill g glass","View combos",()=>{st.wantType="combo";go("#/"+m.id)}));h.append(a);
  if(n){
    h.append(el("div","stats",Object.keys(TYPES).map(t=>[t,m.lineups.filter(l=>l.type===t).length]).filter(x=>x[1]).map(([t,v])=>`<div><b>${v}</b>${plural(t)}</div>`).join("")));
    if(k)h.append(el("div","lp",`<i><b style="width:${k/n*100}%"></b></i>${k} of ${n} learned`));
  }
  const ok=await homeStage.load(m.id);if(ok&&st.hero===m&&st.view==="home")homeStage.play(heroThrows(m));
}

/* ================= map ================= */
async function openMap(m,idx){
  const same=st.map===m&&st.view==="map";st.map=m;document.title=`${m.name}, CS2 Utility Library Beta`;
  st.sel=null;st.grp=null;st.toLearn=false;
  if(!same){mapStage.zoom=1;st.side="all";st.roof=false}st.level="";
  let l=st.want;st.want=null;
  if(!l&&idx)l=idx[0]==="c"?combosOf(m)[+idx.slice(1)]:m.lineups[+idx];
  if(l){st.sel=l;st.type=l.points?"combo":l.type;if(st.side!=="all")st.side=sideOf(l)}
  else{
    st.type=st.wantType||(Object.keys(TYPES).find(t=>m.lineups.some(l=>l.type===t))||"smoke");pickFirst();
  }
  st.wantType=null;show("map");drawPanel();mtools();
  if(await mapStage.load(m.id,"",st.roof)&&st.map===m&&st.view==="map"){drawPins();fly()}
}
/* ---------- the level under the map: a model of its own, with only the lineups thrown from there or landing there ---------- */
const LOW=["mirage","nuke"];
/* Radar coordinates carry no height, and other floors lie above the lower rooms. So a lineup is underground when data.js says so
   (low:true, or lowFrom / lowTo for one end only), and on Mirage also when an end lies in the tunnel and is called Under or Underpass. */
function inLow(m,x,y){
  const g=SCENES[m.id]&&SCENES[m.id].low;if(!g||x==null)return false;
  const s=g.mask||(g.mask=atob(g.mk)),i=Math.floor(y/100*128)*128+Math.floor(x/100*128);return !!(s.charCodeAt(i>>3)>>(7-i%8)&1);
}
const underName=(m,t)=>m.id==="mirage"&&/\bunder(pass)?\b/i.test(t);
const lowTo=(m,l)=>l.lowTo??l.low??(underName(m,L(l.title).split(" from ")[0])&&inLow(m,+l.x,+l.y));
const lowFrom=(m,l)=>l.lowFrom??l.low??(hasThrow(l)&&underName(m,L(l.variant))&&inLow(m,+l.throwX,+l.throwY));
const isLow=(m,l)=>!l.points&&!!(lowTo(m,l)||lowFrom(m,l));
/* on the lower level: height of an end that lies on the main level, else undefined */
const above=(low,x,y)=>st.level&&!low&&x!=null?mapStage.floor(+x,+y,true):undefined;
const levelOk=l=>!st.level||isLow(st.map,l);
async function setLevel(v,keep){
  if(st.level===v)return;const m=st.map;st.level=v;st.grp=null;if(v)st.roof=false; /* same place, size and zoom: only the picture changes */
  if(!keep&&v&&!(st.sel&&isLow(m,st.sel))){ /* nothing underground picked yet: show the first lineup from there */
    const f=m.lineups.find(l=>l.type===st.type&&sideOk(l)&&isLow(m,l))||m.lineups.find(l=>sideOk(l)&&isLow(m,l))||m.lineups.find(l=>isLow(m,l));
    st.toLearn=false;st.sel=f||null;if(f){st.type=f.type;if(!sideOk(f))st.side="all"}else if(st.type==="combo")st.type="smoke";
  }
  drawNav();drawPanel();mtools();if(await mapStage.load(m.id,v,st.roof)&&st.map===m&&st.view==="map"){drawPins();fly()}
}
/* ---------- roofs on: the whole map from above as in the game, over the same scene, so pins and throws stay where they are ---------- */
const ROOFS=["mirage","dust2","nuke"];
async function setRoof(v){
  const m=st.map;st.roof=v;if(v&&st.level){await setLevel("",true);return}
  mtools();if(await mapStage.load(m.id,st.level,v)&&st.map===m&&st.view==="map"){drawPins();fly()}
}
const sideOk=l=>st.side==="all"||sideOf(l)===st.side;
const items=()=>st.type==="combo"?combosOf(st.map).filter(sideOk):st.map.lineups.filter(l=>l.type===st.type&&sideOk(l)&&levelOk(l)&&(!st.toLearn||!isLearned(st.map,l)));
function pickFirst(){st.grp=null;st.sel=items()[0]||null}
function drawMap(refly){drawNav();drawPanel();drawPins();if(refly)fly()}
function select(l){
  if(!l){st.sel=null;st.grp=null;drawPanel();drawPins();fly();return}
  st.type=l.points?"combo":l.type;if(!sideOk(l))st.side=sideOf(l);st.sel=l;st.grp=null;
  if(!levelOk(l))setLevel("",true);else drawMap(true); /* a lineup of the main level leaves the lower one */
  const cur=$("#panel .it[aria-pressed=true]");if(cur&&!narrow())cur.scrollIntoView({block:"nearest"});
  if(narrow())scrollTo({top:0,behavior:"smooth"});
}
function groupOf(l){return l&&!l.points?groups(items()).find(g=>g.m.includes(l)):null}
/* throws, throw points and pins share the side colour: T orange, CT blue */
const sideCol=l=>sideOf(l)==="CT"?[.30,.58,1]:[1,.52,.24];
function fly(){
  const l=st.sel;
  if(l&&l.points)return mapStage.play(l.points.map((p,i)=>({from:hasThrow(l)?[+l.throwX,+l.throwY]:null,to:[+p.x,+p.y],type:p.type,delay:i*.35,color:sideCol(l)})));
  if(l){const g=groupOf(l);return mapStage.play([{from:hasThrow(l)?[+l.throwX,+l.throwY]:null,to:[+l.x,+l.y],type:l.type,color:sideCol(l),za:above(lowFrom(st.map,l),l.throwX,l.throwY),zb:above(lowTo(st.map,l),l.x,l.y)},
    ...(g?g.m.filter(o=>o!==l&&hasThrow(o)).map(o=>({from:[+o.throwX,+o.throwY],to:[+l.x,+l.y],type:o.type,dim:true,color:sideCol(o),za:above(lowFrom(st.map,o),o.throwX,o.throwY),zb:above(lowTo(st.map,o),o.x,o.y)})):[])])}
  if(st.grp)return mapStage.play([{from:null,to:[st.grp.x,st.grp.y],type:st.grp.type},...st.grp.m.filter(hasThrow).map(o=>({from:[+o.throwX,+o.throwY],to:[st.grp.x,st.grp.y],type:o.type,dim:true,color:sideCol(o),za:above(lowFrom(st.map,o),o.throwX,o.throwY),zb:above(lowTo(st.map,o),o.x,o.y)}))]);
  mapStage.play([]);
}
const place=(e,x,y,z=.12,fl)=>{const p=fl==null?mapStage.at(+x,+y,z):mapStage.abs(+x,+y,z+fl);e.style.left=p[0]+"%";e.style.top=p[1]+"%";return p};
const CO={xs:9.5,s:11,m:13,l:15,xl:18};
/* names of the level on screen */
const calloutsOf=m=>st.level?typeof CALLOUTS_LOW!=="undefined"&&CALLOUTS_LOW[m.id]:m.callouts||(typeof CALLOUTS!=="undefined"&&CALLOUTS[m.id]);
function drawPins(){
  if(!mapStage.S||st.view!=="map"||mapStage.id!==st.map.id||mapStage.level!==st.level)return;
  const box=mapStage.pins,m=st.map;box.innerHTML="";
  const co=calloutsOf(m);
  if(co&&S.callouts)co.forEach(([t,x,y,z,r,hid])=>{if(hid)return;const s=el("span","co");s.textContent=t;place(s,x,y,Math.max(.12,.42-mapStage.floor(x,y)));s.style.fontSize=(typeof z==="number"?z:CO[z]||11)+"px";s.style.setProperty("--r",(r||0)+"deg");box.append(s)});
  const pin=(o)=>{
    const b=btn(`pin ${o.side==="CT"?"ct":""} ${o.n>1?"n":""} ${o.ok?"ok":""} ${o.sel?"sel":""} ${o.dim?"dim":""}`,`<i>${o.n>1&&!o.sel?o.n:""}</i>`,e=>{e.stopPropagation();o.fn&&o.fn()},null);
    b.setAttribute("aria-label",o.title);place(b,o.x,o.y,.12,o.fl);box.append(b);
  };
  const tpin=(l,on)=>{const b=btn(`tp ${on?"on":""} ${sideOf(l)==="CT"?"ct":""}`,"<i></i>",e=>{e.stopPropagation();select(l)});b.setAttribute("aria-label",`Throw spot: ${L(l.variant)||L(l.title)}`);place(b,l.throwX,l.throwY,.25,above(l.points||lowFrom(m,l),l.throwX,l.throwY));box.append(b)};
  const c=st.sel&&st.sel.points?st.sel:null;
  if(st.type==="combo"){
    if(c){c.points.forEach(p=>pin({x:p.x,y:p.y,side:sideOf(c),n:1,sel:true,title:L(p.label)||typeName(p.type)}));if(hasThrow(c))tpin(c,true)}
    return;
  }
  const gs=groups(items()),cur=st.grp?gs.find(g=>g.m.some(l=>st.grp.m.includes(l))):gs.find(g=>g.m.includes(st.sel));
  gs.forEach(g=>{const on=g===cur;
    pin({x:g.x,y:g.y,side:g.side,n:g.m.length,ok:g.m.every(l=>isLearned(m,l)),sel:on,dim:!!S.callouts&&!on,
      fl:above(lowTo(m,g.m[0]),g.x,g.y),title:g.m.length>1?`${L(g.m[0].title)}, ${g.m.length} throw spots`:L(g.m[0].title),fn:()=>{
        if(on)return;if(g.m.length===1)select(g.m[0]);else{st.sel=null;st.grp=g;drawPanel();drawPins();fly()}}})});
  if(cur)cur.m.filter(hasThrow).forEach(l=>tpin(l,l===st.sel));
}
function mtools(){
  const t=$("#mtools"),m=st.map,L=$("#levels");
  L.innerHTML="";L.classList.toggle("hide",st.view!=="map"||!LOW.includes(m.id));
  [["","Upper"],["low","Lower"]].forEach(([v,x])=>{const b=btn("",x,()=>setLevel(v),v?"Show the underground level":"Show the main level");b.setAttribute("aria-pressed",st.level===v);L.append(b)});
  t.innerHTML="";t.append(classicLink("ph"));
  t.append(btn("sq",ic("minus"),()=>mapStage.setZoom(mapStage.zoom/1.5),"Zoom out"),btn("sq",ic("plus"),()=>mapStage.setZoom(mapStage.zoom*1.5),"Zoom in"));
  if(st.view==="map"&&ROOFS.includes(m.id)){const b=btn("","Satellite",()=>setRoof(!st.roof),"Show the map as it looks in the game");b.setAttribute("aria-pressed",!!st.roof);t.append(b)}
  if(st.view==="map"&&calloutsOf(m)){
    const b=btn("","Callouts",()=>{S.callouts=!S.callouts;save();b.setAttribute("aria-pressed",!!S.callouts);drawPins()});b.setAttribute("aria-pressed",!!S.callouts);t.append(b)}
}
/* zoom with the wheel or two fingers, drag to move */
(()=>{
  const w=$("#mapStage"),P=new Map();let moved=0,pinch=0;
  w.addEventListener("wheel",e=>{if(!mapStage.S)return;e.preventDefault();mapStage.setZoom(mapStage.zoom*Math.exp(-e.deltaY*.0016),e.clientX,e.clientY)},{passive:false});
  w.addEventListener("pointerdown",e=>{P.set(e.pointerId,[e.clientX,e.clientY]);moved=0;pinch=0});
  addEventListener("pointermove",e=>{
    const p=P.get(e.pointerId);if(!p)return;const dx=e.clientX-p[0],dy=e.clientY-p[1];P.set(e.pointerId,[e.clientX,e.clientY]);moved+=Math.abs(dx)+Math.abs(dy);
    if(P.size===2){const [a,b]=[...P.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pinch)mapStage.setZoom(mapStage.zoom*d/pinch,(a[0]+b[0])/2,(a[1]+b[1])/2);pinch=d}
    else if(mapStage.zoom>1&&moved>5){mapStage.px+=dx;mapStage.py+=dy;mapStage.layout()}
  });
  const up=e=>{P.delete(e.pointerId);pinch=0};addEventListener("pointerup",up);addEventListener("pointercancel",up);
  w.addEventListener("click",e=>{
    if(moved>5||!mapStage.S||e.target.closest("button"))return;
    const r=mapStage.el.getBoundingClientRect(),p=mapStage.inv((e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height);
    if(st.view==="quiz")quizClick(p);else if(st.sel||st.grp)select(null);
  });
  w.style.touchAction="pan-y";
  /* touch areas of close pins overlap: the pin nearest to the finger gets the tap */
  w.addEventListener("click",e=>{
    const hit=e.target.closest(".pins button");if(!hit||!e.detail)return;
    const far=b=>{const r=b.getBoundingClientRect();return Math.hypot(r.left+r.width/2-e.clientX,r.top+r.height/2-e.clientY)};
    const near=[...hit.parentElement.querySelectorAll("button")].reduce((a,b)=>far(b)<far(a)-.5?b:a,hit);
    if(near!==hit){e.stopPropagation();e.preventDefault();near.click()}
  },true);
})();

/* ================= video ================= */
const RATES=[.25,.5,1];let VID=null;
const mmss=t=>`${Math.floor(t/60)}:${String(Math.floor(t%60)).padStart(2,"0")}`;
function player(box,src,{caption="",autoplay=S.autoplay,controls=true}={}){
  box.className="screen";box.innerHTML="";VID=null;
  if(!src){box.textContent="No video for this lineup yet.";return null}
  const v=document.createElement("video");v.muted=true;v.playsInline=true;v.loop=!!S.loop;v.autoplay=autoplay;v.preload="auto";v.src=ROOT+src;
  v.playbackRate=v.defaultPlaybackRate=controls?(S.rate||1):1;
  v.onerror=()=>{box.innerHTML="";box.textContent="Video not found: "+src};
  box.append(v,el("span","xh"));if(caption)box.append(el("div","cap",esc(caption)));
  const sync=()=>box.classList.toggle("playing",!v.paused);v.onplay=v.onpause=v.onended=sync;
  if(!controls)return v;
  VID=v;const tog=()=>v.paused?v.play().catch(()=>{}):v.pause();v.onclick=tog;v.ondblclick=()=>full(box);
  const big=btn("big",ic("play"),tog,"Play");
  const c=el("div","vctl"),t=el("span"),r=document.createElement("input");r.type="range";r.min=0;r.max=1000;r.value=0;r.setAttribute("aria-label","Position in the video");
  r.oninput=()=>{if(v.duration){v.currentTime=r.value/1000*v.duration;prog()}};
  const prog=()=>{const d=v.duration||1,f=v.currentTime/d;r.value=f*1000;r.style.setProperty("--p",f*100+"%");t.textContent=mmss(v.currentTime)};
  const loop=()=>{if(!v.isConnected)return;prog();requestAnimationFrame(loop)};loop();
  const rate=btn("",(S.rate||1)+"x",()=>setRate(RATES[(RATES.indexOf(S.rate||1)+RATES.length-1)%RATES.length]),"Speed (S)");rate.id="rate";
  c.append(btn("",ic("replay"),()=>{v.currentTime=0;v.play().catch(()=>{})},"Replay (R)"),t,r,rate,btn("",ic("full"),()=>full(box),"Full screen (F)"));
  box.append(big,c);return v;
}
function setRate(x){S.rate=x;save();if(VID)VID.playbackRate=VID.defaultPlaybackRate=x;const r=$("#rate");if(r)r.textContent=x+"x"}
const full=b=>{if(document.fullscreenElement)document.exitFullscreen();else if(b.requestFullscreen)b.requestFullscreen().catch(()=>{});else{const v=$("video",b);v&&v.webkitEnterFullscreen&&v.webkitEnterFullscreen()}};
function stopAt(v,sec,cond){const f=()=>{if(!v.isConnected||!cond())return;if(!v.paused&&v.currentTime>=sec){v.pause();v.currentTime=sec}requestAnimationFrame(f)};requestAnimationFrame(f)}

/* ================= side panel ================= */
let shownVideo=null;
function drawPanel(){
  const P=$("#panel"),m=st.map,l=st.sel;
  let scr=$(".screen",P),body=$(".body",P);
  if(!scr||P.dataset.k!=="map"){P.innerHTML="";P.dataset.k="map";scr=el("div","screen");body=el("div","body split");P.append(scr,body);shownVideo=null}
  const vk=l?m.id+"|"+(l.video||L(l.title)):"none:"+st.level+(st.grp?"g":"")+m.lineups.length;
  if(shownVideo!==vk){shownVideo=vk;if(l)player(scr,l.video,{caption:L(l.caption)});else{VID=null;scr.className="screen";scr.innerHTML=st.grp?"Pick a throw spot":m.lineups.length?st.level&&!items().length?"No underground lineups here yet":"Pick a lineup on the map":"No lineups on this map yet"}}
  /* fix: title, keys and tabs stay in place. lst: only the lineup list scrolls */
  const old=$(".lst",body),lk=st.type+st.side,top=old&&old.dataset.k===lk?old.scrollTop:0;body.innerHTML="";
  const fix=el("div","fix"),lst=el("div","lst");lst.dataset.k=lk;body.append(fix,lst);
  if(l)fix.append(info(m,l));
  else if(st.grp){const i=el("div","info",`<h2>${esc(L(st.grp.m[0].title))}</h2><p class="desc">${st.grp.m.length} throw spots land here.</p>`);fix.append(i);st.grp.m.forEach(o=>lst.append(item(m,o,subline(o),()=>select(o))));lst.append(el("div","gap"))}
  /* tabs */
  const tabs=el("div","tabs");tabs.setAttribute("role","group");tabs.setAttribute("aria-label","Type");
  const cs=combosOf(m).filter(sideOk);
  [...Object.keys(TYPES).map(t=>[t,typeName(t),m.lineups.filter(x=>x.type===t&&sideOk(x)&&levelOk(x)&&(!st.toLearn||!isLearned(m,x))).length]),...(combosOf(m).length&&!st.level?[["combo","Combo",cs.length]]:[])].forEach(([t,n,c])=>{
    const b=btn("",`${n} ${c}`,()=>{st.type=t;pickFirst();drawPanel();drawPins();fly()});b.setAttribute("aria-pressed",st.type===t);tabs.append(b)});
  fix.append(tabs);
  if(m.lineups.length&&st.type!=="combo"){
    const s=el("div","sub",`<span>${learnedN(m)} of ${m.lineups.length} learned</span>`),b=btn("lnk","To learn only",()=>{st.toLearn=!st.toLearn;if(st.sel&&!items().includes(st.sel))pickFirst();drawPanel();drawPins();fly()});
    b.setAttribute("aria-pressed",st.toLearn);s.append(b);lst.append(s)}
  const list=items();
  list.forEach(o=>{const b=item(m,o,subline(o),()=>select(o));b.setAttribute("aria-pressed",o===l);lst.append(b)});
  if(!list.length)lst.append(el("div","empty",m.lineups.length?(st.toLearn?"Everything here is learned.":`No ${st.type==="combo"?"combos":plural(st.type).toLowerCase()} for ${st.side==="all"?"this map":"the "+st.side+" side"} yet.`):"No lineups on this map yet."));
  lst.scrollTop=top;
}
function info(m,l){
  const i=el("div","info"),r=el("div","row",`<h2>${esc(L(l.title))}</h2>`);i.append(r);
  if(!l.points){
    const a=btn("rb lrn",ic("check"),()=>{setLearn(m,l,{ok:!isLearned(m,l)});drawPanel();drawPins()},isLearned(m,l)?"Learned":"Mark as learned");a.setAttribute("aria-pressed",isLearned(m,l));
    const f=btn("rb fav",ic("star"),()=>{toggleFav(m,l);drawPanel();drawNav()},isFav(m,l)?"Remove from favorites":"Add to favorites");f.setAttribute("aria-pressed",isFav(m,l));r.append(a,f);
  }
  i.append(el("div","keys",`${keys(l)}${l.variant?`<span class="fr">from ${esc(L(l.variant))}</span>`:""}`));
  const mt=el("div","meta",`<span class="row">${stars(l)} ${DIFF[lvl(l)-1]}</span>`);
  mt.append(btn("lnk","What is this?",guideDialog));
  if(l.setpos)mt.append(btn("lnk","Copy setpos",e=>copy(L(l.setpos),"Copied. Paste it into the console (sv_cheats 1).")));
  const note=l.points?"":noteOf(m,l);let ta=null;
  if(!l.points){ta=el("textarea","note"+(note?"":" hide"));ta.placeholder="Your own tips, e.g. which pixel you aim at";ta.setAttribute("aria-label","My note");ta.value=note;
    ta.oninput=()=>setLearn(m,l,{note:ta.value.trim()});
    if(!note)mt.append(btn("lnk","Add note",e=>{ta.classList.remove("hide");ta.focus();e.currentTarget.remove()}))}
  i.append(mt);
  const d=L(l.desc);if(d&&!(l.variant&&norm(d)===norm("Thrown from "+L(l.variant))))i.append(el("p","desc",esc(d)));
  const g=groupOf(l),alt=o=>L(o.variant)&&L(o.variant)!==L(l.variant)?L(o.variant):L(o.title)!==L(l.title)?L(o.title):`${L(o.variant)||"another spot"}, ${L(o.throw)}`;
  if(g&&g.m.length>1){const a=el("div","also","<span>Also from</span>");g.m.filter(o=>o!==l).forEach(o=>a.append(btn("lnk",esc(alt(o)),()=>select(o))));i.append(a)}
  if(ta)i.append(ta);return i;
}
function toast(t){document.querySelectorAll(".toast").forEach(x=>x.remove());const e=el("div","toast",esc(t));e.setAttribute("role","status");document.body.append(e);setTimeout(()=>e.remove(),2600)}
function copy(txt,msg){const fb=()=>{const t=el("textarea");t.value=txt;(document.querySelector("dialog[open]")||document.body).append(t);t.select();let ok=false;try{ok=document.execCommand("copy")}catch(e){}t.remove();toast(ok?msg:"Could not copy.")};
  try{navigator.clipboard.writeText(txt).then(()=>toast(msg),fb)}catch(e){fb()}}

/* ================= dialogs ================= */
function dialog(title){const d=$("#dlg");d.innerHTML="";const h=el("div","dh",`<h2 id="dlgT">${title}</h2>`);h.append(btn("rb",ic("x"),()=>d.close(),"Close"));d.append(h);if(!d.open)d.showModal();return d}
$("#dlg").addEventListener("click",e=>{const d=$("#dlg");if(e.target!==d)return;const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()});
function favDialog(){
  const d=dialog("Favorites"),f=favs();
  if(!f.length)d.append(el("div","empty","Nothing here yet. Press the star on a lineup to keep it here."));
  f.forEach(({m,l})=>d.append(item(m,l,`${m.name}, ${subline(l)}`,()=>{d.close();openLineup(m,l)})));
}
function setDialog(){
  const d=dialog("Settings");
  [["autoplay","Autoplay videos",S.autoplay!==false],["loop","Loop videos",!!S.loop],["xhair","Crosshair on videos",S.xhair!==false]].forEach(([k,t,on])=>{
    const l=el("label","sw",`<span>${t}</span>`),i=document.createElement("input");i.type="checkbox";i.checked=on;
    i.onchange=()=>{S[k]=i.checked;save();document.body.classList.toggle("noxh",S.xhair===false);document.querySelectorAll(".screen video").forEach(v=>v.loop=!!S.loop)};l.append(i);d.append(l)});
  const g=el("div","dgr");
  if(narrow())g.append(btn("lnk","Favorites",favDialog),btn("lnk","Mini Quiz",()=>{d.close();go("#/quiz")}));
  g.append(btn("lnk","Difficulty guide",guideDialog),
    btn("lnk","Copy progress backup",()=>{const o={app:"cs2ul",v:1,date:new Date().toISOString()};[K.learn,K.fav,K.best,K.daily,K.streak].forEach(k=>{const v=read(k,null);if(v!=null)o[k]=v});copy(JSON.stringify(o),"Copied. Paste it into a .txt file to keep it.")}),
    btn("lnk","Load backup",loadDialog),btn("lnk","Open the current site",()=>{location.href=ROOT+"index.html"}));
  d.append(g,el("p","guide",'<br>Favorites, learned marks, notes and quiz scores are shared with the current site in this browser. Videos: <b>Space</b> play, <b>← →</b> previous or next, <b>R</b> replay, <b>S</b> slow, <b>F</b> full screen.<br><br>Effects: '+(mapStage.gl?"WebGL":"without WebGL"+(mapStage.why?" ("+mapStage.why.replace(/[<>&]/g," ")+")":""))+(REDUCED.matches?", system asks for less motion":"")));
}
function loadDialog(){
  const d=dialog("Load backup");d.append(el("p","guide","Paste your backup text. It replaces the progress in this browser."));
  const t=el("textarea","note");t.setAttribute("aria-label","Backup text");const b=btn("pill","Load",()=>{let o;try{o=JSON.parse(t.value)}catch(e){}
    if(!o||o.app!=="cs2ul"){toast("That is not a CS2 Utility Library backup.");return}
    [K.learn,K.fav,K.best,K.daily,K.streak].forEach(k=>{if(k in o)write(k,o[k])});location.reload()});b.style.marginTop="14px";d.append(t,b);
}
function guideDialog(){
  dialog("Difficulty guide").append(el("dl","guide",[["Easy","Standing still, one button press."],["Medium","Standing still with two inputs, such as Jump + Left Click."],["Hard","Standing still or with slight movement. Needs some practice."],["Very hard","A walking or running jump, or a very precise spot."],["Expert","Precise timing and a narrow angle while moving."]]
    .map(([n,t],i)=>`<dt>${stars({difficulty:i+1})}${n}</dt><dd>${t}</dd>`).join("")));
}

/* ================= keyboard ================= */
function step(d){const a=items();if(!a.length)return;const i=a.indexOf(st.sel);select(a[i<0?(d>0?0:a.length-1):(i+d+a.length)%a.length])}
document.addEventListener("keydown",e=>{
  if(st.view!=="map"||$("#dlg").open||e.ctrlKey||e.metaKey||e.altKey)return;
  if(/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return;
  const k=e.key.toLowerCase(),v=VID;
  if(k===" "&&v){if(e.target.tagName==="BUTTON")e.target.blur();e.preventDefault();v.paused?v.play().catch(()=>{}):v.pause()}
  else if(k==="arrowright"){e.preventDefault();step(1)}else if(k==="arrowleft"){e.preventDefault();step(-1)}
  else if(k==="r"&&v){v.currentTime=0;v.play().catch(()=>{});fly()}else if(k==="s")setRate((S.rate||1)===1?.5:1)
  else if(k==="f"&&v)full(v.parentElement);else if(k==="/"){e.preventDefault();$("#q").focus()}
  else if(k==="escape"&&!document.fullscreenElement&&(st.sel||st.grp))select(null);
});

/* ================= Mini Quiz ================= */
const QMASK=[0,57,37,43]; /* throw cam in the videos: left, top, width, height in % */
const QD={easy:{extra:1.5,r3:9,r1:16,opts:3},normal:{extra:0,r3:6,r1:12,opts:4},hard:{extra:0,r3:4,r1:8,opts:5}};
const QW={easy:{smoke:1,molly:3,he:3},normal:{smoke:3,molly:1,he:1},hard:{smoke:1}};
const QS=Object.assign({map:"all",mode:"pin",diff:"normal",timer:"off",count:5},S.quiz||{});
let QBEST=read(K.best,{})||{},SBEST=Number(read(K.streak,0))||0,DAILY=read(K.daily,{})||{},Q=null,QT=0;
const bestKey=()=>[QS.map,QS.mode,QS.diff,QS.timer,QS.count].join("|"),today=()=>new Date().toLocaleDateString("sv");
function dayStreak(){const d=new Date();if(!DAILY[today()])d.setDate(d.getDate()-1);let n=0;while(DAILY[d.toLocaleDateString("sv")]){n++;d.setDate(d.getDate()-1)}return n}
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
function seeded(str){let h=1779033703^str.length;for(const c of str){h=Math.imul(h^c.charCodeAt(0),3432918353);h=h<<13|h>>>19}
  return()=>{h=Math.imul(h^h>>>16,2246822507);h=Math.imul(h^h>>>13,3266489909);h^=h>>>16;return(h>>>0)/4294967296}}
const qOk=(l,d)=>l.type!=="flash"&&!!QW[d][l.type]&&!!(l.video||l.qvideo);
const weighted=(pool,n,d,rnd=Math.random)=>pool.map(x=>({x,k:Math.pow(rnd(),1/(QW[d][x.l.type]||1))})).sort((a,b)=>b.k-a.k).slice(0,n).map(o=>o.x);
function spots(m,l,diff){
  if(!hasThrow(l))return[];const right={x:+l.throwX,y:+l.throwY,ok:true};
  const ban=m.lineups.filter(o=>o!==l&&o.type===l.type&&hasThrow(o)&&Math.hypot(o.x-l.x,o.y-l.y)<=GROUP).map(o=>({x:+o.throwX,y:+o.throwY}));
  const far=(p,a,d)=>a.every(q=>Math.hypot(p.x-q.x,p.y-q.y)>=d),dist=p=>Math.hypot(p.x-right.x,p.y-right.y);
  const pool=shuffle(m.lineups.filter(o=>o!==l&&hasThrow(o)).map(o=>({x:+o.throwX,y:+o.throwY,side:sideOf(o)})));
  if(diff==="hard")pool.sort((a,b)=>dist(a)-dist(b));else if(diff==="normal")pool.sort((a,b)=>(a.side!==sideOf(l))-(b.side!==sideOf(l)));
  const min=diff==="easy"?9:diff==="normal"?5:3.5,out=[];
  for(const p of pool){if(out.length>=QD[diff].opts-1)break;if(far(p,[right,...out],min)&&far(p,ban,3))out.push(p)}
  return out.length>=2?shuffle([right,...out]):[];
}
const spotOk=(m,l,d)=>spots(m,l,d).length>=3;
function dailyList(){
  const all=MAPS.flatMap(m=>m.lineups.filter(l=>l.video&&qOk(l,"normal")).map(l=>({m,l}))),md=["pin","mc","spot","mc","pin"];
  return weighted(all,5,"normal",seeded("cs2ul-daily-"+today())).map((x,i)=>({...x,mode:md[i]==="spot"&&!spotOk(x.m,x.l,"normal")?"mc":md[i]}));
}
function quizTimerStop(){clearInterval(QT);QT=0}
function qStageIdle(m){mapStage.zoom=1;mapStage.load(m.id).then(ok=>{if(ok&&st.view==="quiz"&&!Q){mapStage.pins.innerHTML="";mapStage.play([])}})}
function openQuiz(){
  Q=null;st.map=MAPS.find(m=>m.id===QS.map)||(st.map&&st.map.lineups.length?st.map:MAPS.find(m=>m.lineups.length))||MAPS[0];
  document.title="Mini Quiz, CS2 Utility Library Beta";show("quiz");mtools();quizSetup();
}
function quizSetup(){
  Q=null;quizTimerStop();VID=null;document.body.classList.remove("aim");const P=$("#panel");P.dataset.k="quiz";P.innerHTML="";const b=el("div","body qs");P.append(b);
  const avail=MAPS.filter(m=>m.lineups.length);b.append(el("h2",null,"Mini Quiz"),el("p",null,"Watch the throw, guess the spot on the model."));
  if(!avail.length){b.append(el("div","empty","Add some lineups first."));return}
  const all=avail.flatMap(m=>m.lineups.map(l=>({m,l}))),L1=all.filter(x=>isLearned(x.m,x.l)),L0=all.filter(x=>!isLearned(x.m,x.l)),F=favs();
  const valid=["all",...(F.length?["fav"]:[]),...(L1.length&&L0.length?["learn"]:[]),...(L1.length?["learned"]:[]),...avail.map(m=>m.id)];if(!valid.includes(QS.map))QS.map="all";
  const mp=avail.find(m=>m.id===QS.map);qStageIdle(mp||st.map);
  const done=DAILY[today()],ds=dayStreak(),dl=el("div","daily",`<div><b>Daily challenge</b>${done?`Today: ${done.score}/${done.max}`:"5 questions, new every day"}${ds?`, ${ds} day streak`:""}</div>`);
  dl.append(btn("pill",done?"Practice":"Play",()=>quizStart(dailyList(),{daily:true,counted:!done,fixed:true,diff:"normal",timer:"off",mode:"mc"})));b.append(dl);
  const row=(t,a,k)=>{b.append(el("div","ql",t));const c=el("div","chips");a.forEach(([v,n])=>{const x=btn("chip",esc(n),()=>{QS[k]=v;S.quiz={...QS};save();const y=b.scrollTop;quizSetup();$("#panel .body").scrollTop=y});x.setAttribute("aria-pressed",QS[k]===v);c.append(x)});b.append(c)};
  row("Questions from",[["all","All maps"],...avail.map(m=>[m.id,m.name]),...(F.length?[["fav","Favorites"]]:[]),...(L1.length&&L0.length?[["learn","To learn"]]:[]),...(L1.length?[["learned","Learned"]]:[])],"map");
  row("How you answer",[["pin","Click the map"],["mc","Pick a name"],["spot","Throw spot"]],"mode");
  row("Difficulty",[["easy","Easy"],["normal","Normal"],["hard","Hard"]],"diff");
  row("Timer",[["off","Off"],["10","10 sec"],["20","20 sec"]],"timer");row("Length",[[5,"5"],[10,"10"]],"count");
  let pool=(QS.map==="fav"?F:QS.map==="learn"?L0:QS.map==="learned"?L1:QS.map==="all"?all:all.filter(x=>x.m.id===QS.map)).filter(x=>qOk(x.l,QS.diff));
  if(QS.mode==="spot")pool=pool.filter(x=>spotOk(x.m,x.l,QS.diff));
  if(pool.length){b.append(btn("pill go","Start",()=>quizStart(pool)));const bs=QBEST[bestKey()],n=Math.min(QS.count,pool.length);b.append(el("div","best",`${n} question${n>1?"s":""} from ${pool.length} lineups. ${bs?`Your best: ${bs.score}/${bs.max}.`:""}${SBEST>1?` Longest streak: ${SBEST}.`:""}`))}
  else b.append(el("div","empty",QS.diff==="hard"?"Hard asks only about smokes, and there are none here yet.":"Not enough lineups here for this kind of question. Flashes are never asked."));
}
function quizStart(pool,cfg){
  cfg=cfg||{diff:QS.diff,timer:QS.timer,mode:QS.mode};
  Q={cfg,i:0,score:0,streak:0,max:0,list:(cfg.fixed?[...pool]:shuffle(weighted(pool,Number(QS.count)||5,cfg.diff))).map(x=>({...x,mode:x.mode||cfg.mode}))};quizAsk();
}
async function quizAsk(){
  if(Q.i>=Q.list.length)return quizEnd();
  const q=Q,{m,l,mode}=Q.list[Q.i];Q.ans=false;st.map=m;quizTimerStop();
  const P=$("#panel");P.innerHTML="";P.dataset.k="quiz";
  P.append(el("div","qh",`<span>${Q.cfg.daily?"Daily, ":""}${Q.i+1} of ${Q.list.length}</span><span class="tm" id="qtm"></span><span class="pts" id="qsc">${qScore()}</span>`));
  if(Q.cfg.timer!=="off")P.append(el("div","bar","<i id='qbar'></i>"));
  const scr=el("div","screen"),b=el("div","body qp");P.append(scr,b);Q.scr=scr;Q.b=b;const what=typeName(l.type).toLowerCase().replace("he","HE grenade");
  if(mode==="spot"){scr.textContent="The video opens after you answer.";b.append(el("h2",null,`Where is ${esc(L(l.title))} thrown from?`),el("p",null,`The ${what} lands at the orange pin. Pick a letter on the map.`))}
  else{
    const src=l.qvideo||l.video,v=player(scr,src,{controls:false,autoplay:true});
    if(v&&!l.qvideo){stopAt(v,Math.max(1,(Number(l.qstop)||4)+QD[Q.cfg.diff].extra),()=>q===Q&&!Q.ans);
      const k=l.qmask===false?null:Array.isArray(l.qmask)?l.qmask:QMASK;if(k){const d=el("div","qm","Throw cam hidden");d.style.cssText=`left:${k[0]}%;top:${k[1]}%;width:${k[2]}%;height:${k[3]}%`;scr.append(d)}}
    if(v)scr.onclick=()=>{if(!Q||Q.ans)return;v.currentTime=0;v.play().catch(()=>{})};
    b.append(el("h2",null,`Where does this ${what} land?`),el("p",null,mode==="mc"?"Pick the name. Click the video to watch again.":"Click the spot on the map. Click the video to watch again."));
    if(mode==="mc"){Q.opts=choices(m,l).map(o=>{const x=btn("opt",esc(L(o.title)),()=>answer({pick:o,b:x}));x._l=o;b.append(x);return x})}
  }
  if(mapStage.id!==m.id)mapStage.zoom=1;
  await mapStage.load(m.id);if(q!==Q||st.view!=="quiz"||Q.list[Q.i].l!==l)return;
  mapStage.pins.innerHTML="";mapStage.play([]);mapStage.layout();
  if(mode==="pin")document.body.classList.add("aim");else document.body.classList.remove("aim");
  if(mode==="spot"){
    qPin(l,"");Q.sp=spots(m,l,Q.cfg.diff).map((s,i)=>{const x=btn("spot","ABCDE"[i],e=>{e.stopPropagation();answer({spot:s,b:x})});x._s=s;place(x,s.x,s.y,.25);mapStage.pins.append(x);return x});
  }
  if(Q.cfg.timer!=="off"){const T=Number(Q.cfg.timer)*1000,end=Date.now()+T;const f=()=>{const left=Math.max(0,end-Date.now()),t=$("#qtm");if(!t)return quizTimerStop();t.textContent=Math.ceil(left/1000)+"s";t.classList.toggle("low",left<3000);$("#qbar").style.width=left/T*100+"%";if(!left)answer({timeout:true})};f();QT=setInterval(f,100)}
}
const qScore=()=>`${Q.score} pts${Q.streak>1?`, ${Q.streak} in a row`:""}`;
function qPin(l,label){const p=el("div","pin sel",`<i></i>${label?`<span class="lab">${esc(label)}</span>`:""}`);const a=place(p,l.x,l.y);if(a[1]<16)p.classList.add("up");mapStage.pins.append(p)}
function choices(m,l){
  const seen=new Set([L(l.title)]),c=shuffle(m.lineups.filter(o=>{const k=L(o.title);if(o===l||o.type==="flash"||seen.has(k))return false;seen.add(k);return true})),d=Q.cfg.diff;
  if(d==="hard")c.sort((a,b)=>(a.type!==l.type)-(b.type!==l.type)||Math.hypot(a.x-l.x,a.y-l.y)-Math.hypot(b.x-l.x,b.y-l.y));else if(d==="normal")c.sort((a,b)=>(a.type!==l.type)-(b.type!==l.type));
  return shuffle([l,...c.slice(0,QD[d].opts-1)]);
}
function quizClick(p){if(Q&&!Q.ans&&Q.list[Q.i]&&Q.list[Q.i].mode==="pin"&&mapStage.id===Q.list[Q.i].m.id&&document.body.classList.contains("aim"))answer(p)}
function answer(a){
  if(!Q||Q.ans)return;const {m,l,mode}=Q.list[Q.i],D=QD[Q.cfg.diff];Q.ans=true;quizTimerStop();document.body.classList.remove("aim");
  let pts=0,say;const mark=(x,y)=>{const k=el("div","mark",ic("x"));place(k,x,y);mapStage.pins.append(k)};
  if(a.timeout)say="Time is up";
  else if(a.spot){pts=a.spot.ok?3:0;say=pts?"Correct":"Wrong spot";if(!pts)a.b.classList.add("wrong")}
  else if(a.pick){pts=a.pick===l?3:0;say=pts?"Correct":"Not that one";if(!pts){a.b.classList.add("wrong");mark(a.pick.x,a.pick.y)}}
  else{const d=Math.hypot(a.x-l.x,a.y-l.y);pts=d<=D.r3?3:d<=D.r1?1:0;say=pts===3?"Bullseye":pts?"Close":"Missed";mark(a.x,a.y)}
  (Q.opts||[]).forEach(b=>{b.disabled=true;if(b._l===l)b.classList.add("right")});(Q.sp||[]).forEach(b=>{b.disabled=true;if(b._s.ok)b.classList.add("right");else if(b!==a.b)b.classList.add("fade")});Q.opts=Q.sp=null;
  if(mode!=="spot")qPin(l,L(l.title));
  mapStage.play([{from:hasThrow(l)?[+l.throwX,+l.throwY]:null,to:[+l.x,+l.y],type:l.type}]);
  Q.score+=pts;Q.streak=pts===3?Q.streak+1:0;Q.max=Math.max(Q.max,Q.streak);$("#qsc").textContent=qScore();
  const cur=$("video",Q.scr),t=cur&&!l.qvideo?cur.currentTime:0;Q.scr.onclick=null;const v=player(Q.scr,l.video,{caption:L(l.caption),autoplay:true});
  if(v&&t)v.addEventListener("loadedmetadata",()=>{v.currentTime=t},{once:true});
  const b=Q.b;b.querySelectorAll("h2,p").forEach(x=>x.remove());
  const r=el("div",null,`<h2>${say} <span class="pts">+${pts}</span></h2><p>${esc(L(l.title))}${l.variant&&!/ from /i.test(L(l.title))?`, from ${esc(L(l.variant))}`:""}</p><div class="keys">${keys(l)}</div>`);b.prepend(r);
  const lr=btn("lnk",isLearned(m,l)?"Learned":"Mark as learned",()=>{setLearn(m,l,{ok:!isLearned(m,l)});lr.textContent=isLearned(m,l)?"Learned":"Mark as learned";lr.setAttribute("aria-pressed",isLearned(m,l))});lr.setAttribute("aria-pressed",isLearned(m,l));lr.style.marginTop="12px";r.append(lr);
  const nx=btn("pill",Q.i+1<Q.list.length?"Next":"See score",()=>{Q.i++;quizAsk()});r.append(nx);nx.focus({preventScroll:true});b.scrollTop=0;
}
function quizEnd(){
  const P=$("#panel"),max=Q.list.length*3,c=Q.cfg;P.innerHTML="";VID=null;mapStage.pins.innerHTML="";mapStage.play([]);
  let x="";const rec=Q.max>SBEST;if(rec){SBEST=Q.max;write(K.streak,SBEST)}
  if(c.daily){if(c.counted&&!DAILY[today()]){DAILY[today()]={score:Q.score,max};write(K.daily,DAILY)}const d=dayStreak();x=c.counted?(d>1?`${d} days in a row. Come back tomorrow for a new set.`:"Done for today. Come back tomorrow for a new set."):`Practice run, today's score stays ${DAILY[today()]?DAILY[today()].score+"/"+DAILY[today()].max:"empty"}.`}
  else{const k=bestKey(),p=QBEST[k];if(!p||Q.score>p.score){QBEST[k]={score:Q.score,max,date:new Date().toISOString().slice(0,10)};write(K.best,QBEST);if(Q.score)x="New best with these settings."}else x=`Your best is ${p.score}/${p.max}.`}
  const b=el("div","body qs",`<h2>${c.daily?"Daily challenge":"Score"}: ${Q.score}/${max}</h2><p>${x}</p><p>Longest streak: ${Q.max}${rec&&Q.max>1?", your new record":""}</p>`);
  b.append(btn("pill go",c.daily?"Back to the quiz":"Play again",quizSetup));P.append(b);Q=null;
}

document.body.classList.toggle("noxh",S.xhair===false);
route();
