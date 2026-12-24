/* Говори́ — lessons: exercise builders and the lesson player */
"use strict";

/* ---------- building blocks ---------- */
const asItem = e => ({id:null, ru:e[0], ph:e[1], en:e[2]});             // rule examples / ad-hoc words
const wordItem = w => ITEM["w:"+w[0]] || {id:"w:"+w[0], ru:w[0], ph:w[1], en:w[2], cat:"Word"};
function poolFor(item){ const same=ALL.filter(x=>x.cat===item.cat); return same.length>=6 ? same : ALL; }
function distract(item, n, pool){
  pool = pool || poolFor(item);
  const out=[], seenRu=new Set([norm(item.ru)]), seenEn=new Set([item.en]);
  for(const x of shuffle(pool)){ if(out.length>=n) break; if(seenRu.has(norm(x.ru))||seenEn.has(x.en)) continue; seenRu.add(norm(x.ru)); seenEn.add(x.en); out.push(x); }
  if(out.length<n && pool!==ALL) return out.concat(distract(item, n-out.length, ALL.filter(x=>!out.includes(x))));
  return out;
}
const multiword = it => strip(it.ru).replace(/[!?.,…]/g,"").trim().split(/\s+/).length>=2 && !it.ru.includes("/");
const singleShort = it => !/\s|\/|…/.test(it.ru) && strip(it.ru).length<=8;
const SKILL = {letter_sound:"alphabet", sound_letter:"alphabet", pair:"sounds", read_meaning:"read", read_ph:"read", type:"write", speak:"speak", meaning_ru:"vocab", listen_pick:"vocab", tiles:"vocab", match:"vocab"};

function exFor(item, type, pool){
  const o = {t:type, item};
  if(["read_meaning","meaning_ru","listen_pick","read_ph"].includes(type)) o.opts = shuffle([item, ...distract(item,3,pool)]);
  if(type==="tiles"){ const words=tilesOf(item.ru); const extra=shuffle(uniq(ALL.filter(x=>multiword(x)&&x.ru!==item.ru).flatMap(x=>tilesOf(x.ru))).filter(w=>!words.map(norm).includes(norm(w)))).slice(0, Math.min(3, Math.max(2, 6-words.length))); o.bank=shuffle([...words.map((w,i)=>({w,i})), ...extra.map(w=>({w,i:-1}))]); o.words=words; }
  return o;
}
const tilesOf = ru => ru.replace(/[!?.,…]/g,"").trim().split(/\s+/).filter(Boolean);

/* ---------- lesson recipes ---------- */
function buildLetters(st){
  const Ls = st.letters.map(U=>LETTERS.find(l=>l[0]===U));
  const steps=[];
  Ls.forEach(L=>{ steps.push({t:"intro_letter", L}); steps.push({t:"letter_sound", L, opts:shuffle([L, ...shuffle(LETTERS.filter(x=>x!==L && x[3]!==L[3])).slice(0,3)])}); });
  shuffle(Ls).slice(0,4).forEach(L=>steps.push({t:"sound_letter", L, opts:shuffle([L, ...shuffle(LETTERS.filter(x=>x!==L && x[3]!==L[3])).slice(0,3)])}));
  const maxG = Math.max(...Ls.map(L=>L[8])), groups=LETTERS.filter(l=>l[8]<=maxG).map(l=>l[8]);
  const words = readable(uniq(groups)).filter(w=>[...lettersOf(w[0])].some(c=>Ls.some(L=>L[1]===c)));
  shuffle(words).slice(0,2).forEach(w=>steps.push(exFor(wordItem(w),"listen_pick", readable(uniq(groups)).map(wordItem))));
  if(canSpeak()) shuffle(Ls).slice(0,2).forEach(L=>steps.push({t:"speak", item:asItem([L[5],L[6],L[7]]), noRequeue:true}));
  if(Ls.length>=4) steps.push({t:"match", pairs:shuffle(Ls).slice(0,5).map(L=>({a:L[0]+L[1], b:L[3], say:L[5], key:L[0]})), letters:true});
  return steps;
}
function buildRead(st){
  const all = readable(st.g), newest=Math.max(...st.g), nl=LETTERS.filter(l=>l[8]===newest).map(l=>l[1]);
  const pref = shuffle(all.filter(w=>[...lettersOf(w[0])].some(c=>nl.includes(c)))), rest=shuffle(all.filter(w=>!pref.includes(w)));
  const ws = [...pref, ...rest].slice(0,8).map(wordItem), pool=all.map(wordItem), steps=[];
  ws.slice(0,3).forEach(it=>steps.push(exFor(it,"read_ph",pool)));
  ws.slice(3,6).forEach(it=>steps.push(exFor(it,"read_meaning",pool)));
  ws.slice(6,8).forEach(it=>steps.push(exFor(it,"listen_pick",pool)));
  if(canSpeak()) shuffle(ws).slice(0,2).forEach(it=>steps.push({t:"speak", item:it, noRequeue:true}));
  shuffle(ws.filter(singleShort)).slice(0,2).forEach(it=>steps.push({t:"type", item:it}));
  return shuffle(steps);
}
function buildSounds(st){
  const steps=[]; const exs=[];
  st.rules.forEach(ri=>{ steps.push({t:"intro_rule", r:RULES[ri]}); RULES[ri].ex.forEach(e=>exs.push(asItem(e))); });
  const pool = RULES.flatMap(r=>r.ex.map(asItem));
  const body=[];
  shuffle(PAIRS).slice(0,4).forEach(p=>body.push({t:"pair", p, target:Math.random()<.5?0:1}));
  shuffle(exs).slice(0,3).forEach(it=>body.push(exFor(it,"read_ph",pool)));
  shuffle(exs).slice(0,2).forEach(it=>body.push(exFor(it,"listen_pick",pool)));
  if(canSpeak()) shuffle(exs).slice(0,3).forEach(it=>body.push({t:"speak", item:it, noRequeue:true}));
  return steps.concat(shuffle(body));
}
function buildVocab(st){
  const items=st.items.map(id=>ITEM[id]), steps=[], round2=[];
  items.forEach(it=>{
    const isNew=!S.srs[it.id];
    if(isNew) steps.push({t:"intro_item", item:it});
    steps.push(exFor(it, isNew ? pick(["listen_pick","read_meaning"]) : pick(["meaning_ru","read_meaning","listen_pick"])));
    round2.push(canSpeak() ? {t:"speak", item:it, noRequeue:true} : exFor(it,"meaning_ru"));
  });
  shuffle(items.filter(multiword)).slice(0,2).forEach(it=>round2.push(exFor(it,"tiles")));
  shuffle(items.filter(singleShort)).slice(0,1).forEach(it=>round2.push({t:"type", item:it}));
  steps.push(...shuffle(round2));
  if(items.length>=4) steps.push({t:"match", pairs:shuffle(items).slice(0,5).map(it=>({a:it.ru, b:it.en, say:it.ru, key:it.ru, id:it.id}))});
  return steps;
}
function buildReview(items){
  const steps = items.map(it=>{
    const types=["read_meaning","meaning_ru","listen_pick"]; if(canSpeak()) types.push("speak","speak"); if(singleShort(it)) types.push("type"); if(multiword(it)) types.push("tiles");
    const t=pick(types); return t==="speak" ? {t, item:it, noRequeue:true} : t==="type" ? {t,item:it} : exFor(it,t);
  });
  if(items.length>=5) steps.push({t:"match", pairs:shuffle(items).slice(0,5).map(it=>({a:it.ru,b:it.en,say:it.ru,key:it.ru,id:it.id}))});
  return steps;
}
function stationSteps(st){
  if(st.k==="letters") return buildLetters(st);
  if(st.k==="read") return buildRead(st);
  if(st.k==="sounds") return buildSounds(st);
  if(st.k==="vocab") return buildVocab(st);
  if(st.k==="story") return [{t:"story", dlg:st.dlg}];
  return [];
}

/* ---------- the player ---------- */
let LS=null;
function runLesson(o){
  // o: {color, dark, steps, kind:"station"|"review"|"practice", station?, title}
  const steps=o.steps.map((s,i)=>({...s, uid:i}));
  if(!steps.length){ toast("Nothing to practise here yet."); return; }
  LS={...o, steps, total:steps.length, done:0, fails:new Set(), answered:new Set(), itemFail:new Set(), itemSeen:new Set(), t0:Date.now(), mistakes:0};
  const el=document.createElement("div"); el.className="lesson"; el.id="lesson"; el.style.setProperty("--c", o.color||"var(--green)");
  el.innerHTML=`<div class="lhead"><button class="x" id="lx" aria-label="Quit lesson">${IC.x}</button><div class="bar" role="progressbar" aria-label="Lesson progress"><i style="width:0"></i></div></div>
    <div class="stage" id="stage"></div><div class="lfoot"><button class="btn" id="main" disabled>Check</button><div id="aux"></div></div><div class="fb" id="fb" aria-live="polite"></div>`;
  document.body.appendChild(el); document.body.style.overflow="hidden";
  $("#lx").onclick=confirmQuit;
  try{ history.pushState({lesson:1},""); }catch(e){}
  next();
}
function closeLesson(){ const el=$("#lesson"); if(el) el.remove(); document.body.style.overflow=""; LS=null; try{ speechSynthesis.cancel(); }catch(e){} route(); }
window.addEventListener("popstate",()=>{ if(LS) closeLesson(); });
function confirmQuit(){
  if(!LS || LS.done===0){ goBackFromLesson(); return; }
  sheet(`<h2>Quit this lesson?</h2><p class="muted" style="margin:0 0 18px">You'll lose your progress in this lesson.</p>
    <button class="btn green" id="keep">Keep learning</button><button class="link" id="quit" style="display:block;margin:10px auto 0;color:var(--red)">Quit lesson</button>`,
    sh=>{ $("#keep",sh).onclick=closeSheet; $("#quit",sh).onclick=()=>{ closeSheet(); goBackFromLesson(); }; });
}
function goBackFromLesson(){ try{ if(history.state && history.state.lesson){ history.back(); return; } }catch(e){} closeLesson(); }
function setProgress(){ const b=$("#lesson .bar i"); if(b) b.style.width=(LS.done/LS.total*100)+"%"; }

let keyHandler=null;
document.addEventListener("keydown",e=>{
  if(!LS || document.querySelector(".sheet.on")) return;
  if(keyHandler && keyHandler(e)) return;
  if(e.key==="Enter"){ const fbBtn=$("#fb.on .btn"); const m=fbBtn||$("#main"); if(m && !m.disabled && m.offsetParent){ e.preventDefault(); m.click(); } }
  else if(/^[1-5]$/.test(e.key)){ const o=$$("#stage .opt:not([disabled])")[+e.key-1]; if(o){ e.preventDefault(); o.click(); } }
});

function next(){
  setProgress(); keyHandler=null;
  const fb=$("#fb"); fb.className="fb"; fb.innerHTML="";
  if(!LS.steps.length) return finishLesson();
  const step=LS.steps.shift(); LS.cur=step;
  const stage=$("#stage"); stage.innerHTML=""; stage.scrollTop=0; $("#aux").innerHTML="";
  const main=$("#main"); main.style.display=""; main.className="btn"; main.disabled=true; main.textContent="Check"; main.onclick=null;
  const api = {
    ready(fn,label="Check"){ main.disabled=false; main.textContent=label; main.onclick=fn; },
    unready(){ main.disabled=true; main.onclick=null; },
    hideMain(){ main.style.display="none"; },
    pass(){ LS.done++; next(); },
    skip(){ LS.done++; next(); },
    result:(ok,info={})=>showResult(step,ok,info)
  };
  (R[step.t]||R.unknown)(stage, step, api);
}
function noteItems(step, ok){
  const ids = step.item ? [step.item.id] : step.pairs ? step.pairs.map(p=>p.id) : [];
  ids.filter(Boolean).forEach(id=>{ LS.itemSeen.add(id); if(!ok) LS.itemFail.add(id); });
}
function showResult(step, ok, info){
  const first=!LS.answered.has(step.uid);
  if(first){ LS.answered.add(step.uid);
    const sk=SKILL[step.t]; if(sk){
      const key = step.L ? ["letters",step.L[0]] : step.p ? ["pairs",step.p[4]] : step.item ? ["words",step.item.ru] : [null,null];
      rec(LS.kind==="review"&&sk!=="speak" ? "review" : sk, ok, key[0], key[1]); }
    if(!ok){ LS.fails.add(step.uid); LS.mistakes++; }
    noteItems(step, ok);
  }
  sfx(ok?"ok":"bad"); vib(ok?12:[30,40,30]);
  const fb=$("#fb");
  const titles = ok ? ["Nicely done!","Correct!","Great!","Отли́чно!","Exactly."] : ["Not quite.","Almost.","Correct answer:"];
  fb.className="fb "+(ok?"good":"bad");
  fb.innerHTML=`<h3>${ok?IC.check:IC.x} ${ok? (info.title||pick(titles)) : (info.title||"Correct answer:")}</h3>
    ${info.ans?`<div class="ans">${info.ans}</div>`:""}${info.meta?`<div class="meta">${info.meta}</div>`:"<div style='height:8px'></div>"}
    <button class="btn ${ok?"green":""}" id="cont">Continue</button>`;
  requestAnimationFrame(()=>fb.classList.add("on"));
  $("#main").disabled=true;
  $("#cont").onclick=()=>{ if(!ok && !step.noRequeue && step.t!=="match"){ LS.steps.push(step); } else LS.done++; next(); };
}
function finishLesson(){
  const answerable=LS.answered.size, fails=LS.fails.size, acc = answerable ? Math.round((answerable-fails)/answerable*100) : 100;
  const base = LS.kind==="station" ? (LS.station.k==="story"?15:10) : LS.kind==="review" ? 10 : 5;
  const perfect = LS.mistakes===0, xp = base + (perfect?5:0);
  LS.itemSeen.forEach(id=>grade(id, LS.itemFail.has(id)?0:1));
  if(LS.kind==="station"){ const r=S.lessons[LS.station.id]||{n:0,best:0}; r.n++; r.best=Math.max(r.best,acc); r.last=today(); S.lessons[LS.station.id]=r; }
  if(LS.kind==="review") day().reviewed=(day().reviewed||0)+LS.itemSeen.size;
  const before=xpToday(); addXp(xp); save();
  const secs=Math.round((Date.now()-LS.t0)/1000), time=secs>=60?Math.floor(secs/60)+":"+String(secs%60).padStart(2,"0"):secs+"s";
  const goalHit = before < S.settings.dailyXp && xpToday() >= S.settings.dailyXp;
  sfx("done"); vib([20,60,20]); confetti();
  const stage=$("#stage"); $("#lesson .bar i").style.width="100%";
  const headline = perfect ? "Perfect lesson" : acc>=80 ? "Lesson complete" : "Lesson done — keep going";
  stage.innerHTML=`<div class="end"><div class="medal">${perfect?IC.star:IC.check}</div>
    <div class="big">${headline}</div><div class="muted">${goalHit?`Daily goal reached. ${currentStreak()}-day streak.`:LS.kind==="station"?esc(strip(LS.station.title)):""}</div>
    <div class="stats"><div class="stat" style="--c:var(--gold)"><span>XP</span><b>+${xp}</b></div><div class="stat" style="--c:var(--green)"><span>Accuracy</span><b>${acc}%</b></div><div class="stat" style="--c:var(--blue)"><span>Time</span><b>${time}</b></div></div></div>`;
  $("#aux").innerHTML="";
  const main=$("#main"); main.style.display=""; main.className="btn"; main.disabled=false; main.textContent="Continue"; main.onclick=goBackFromLesson;
}
function confetti(){
  if(matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const c=document.createElement("canvas"); c.className="confetti"; document.body.appendChild(c);
  const dpr=devicePixelRatio||1; c.width=innerWidth*dpr; c.height=innerHeight*dpr; const x=c.getContext("2d"); x.scale(dpr,dpr);
  const cols=["#E4312B","#1D64C8","#F2B705","#2DA84D","#FFFFFF","#8E4797"];
  const P=Array.from({length:110},()=>({x:innerWidth/2+(Math.random()-.5)*80, y:innerHeight*.35, vx:(Math.random()-.5)*11, vy:-Math.random()*12-4, r:Math.random()*Math.PI, vr:(Math.random()-.5)*.3, w:6+Math.random()*6, h:4+Math.random()*4, c:pick(cols)}));
  let f=0; (function tick(){ x.clearRect(0,0,innerWidth,innerHeight); P.forEach(p=>{ p.vy+=.32; p.vx*=.99; p.x+=p.vx; p.y+=p.vy; p.r+=p.vr; x.save(); x.translate(p.x,p.y); x.rotate(p.r); x.fillStyle=p.c; x.fillRect(-p.w/2,-p.h/2,p.w,p.h); x.restore(); }); if(++f<130) requestAnimationFrame(tick); else c.remove(); })();
}

/* ---------- exercise renderers ---------- */
const showPh = () => S.settings.showPh!==false;
const speakBtns = (ru, size="") => `<button class="spk ${size}" data-say="${esc(ru)}" aria-label="Listen">${IC.play}</button>`;
function bindSay(root){ $$("[data-say]",root).forEach(b=>b.onclick=e=>{ e.stopPropagation(); speak(b.dataset.say, b.dataset.slow==="1"); }); }
function choice(stage, api, opts, isRight, render, onCheck){
  // generic single-choice list: tap to select, Check to confirm
  let sel=null;
  const box=$(".opts",stage);
  box.innerHTML=opts.map((o,i)=>`<button class="opt ${render.cls||""}" data-i="${i}">${render(o)}</button>`).join("");
  $$(".opt",box).forEach(b=>b.onclick=()=>{ $$(".opt",box).forEach(x=>x.classList.remove("sel")); b.classList.add("sel"); sel=opts[+b.dataset.i]; if(render.onSelect) render.onSelect(sel);
    api.ready(()=>{ $$(".opt",box).forEach(x=>{ x.disabled=true; const o=opts[+x.dataset.i]; if(isRight(o)) x.classList.add("ok"); else if(o===sel) x.classList.add("bad"); x.classList.remove("sel"); }); onCheck(isRight(sel), sel); }); });
}
const R = {
  unknown(stage,step,api){ api.skip(); },

  intro_letter(stage, s, api){
    const L=s.L;
    stage.innerHTML=`<div class="intro-card"><span class="tag">New letter</span>
      <div class="row" style="justify-content:center;gap:28px"><div class="big-letter">${L[0]}${L[1]}</div><div class="hand">${L[0]}${L[1]}</div></div>
      <div style="margin-top:14px;font-size:18px"><b>Sounds like “${esc(L[3])}”</b></div>
      <p class="tip">${esc(L[4])}</p>
      <div class="row" style="justify-content:center;margin-top:16px;gap:14px">${speakBtns(L[5])}<div style="text-align:left"><div class="ru" style="font-size:26px;font-weight:600">${stressHTML(L[5])}</div><div class="ph">${phHTML(L[6])}</div><div class="muted small">${esc(L[7])}</div></div></div></div>`;
    bindSay(stage); setTimeout(()=>speak(L[5]),300);
    api.ready(()=>{ rec("alphabet",null); api.pass(); },"Continue");
  },
  intro_rule(stage, s, api){
    const r=s.r;
    stage.innerHTML=`<div class="intro-card" style="text-align:left"><span class="tag">Pronunciation rule</span>
      <h3 style="font-family:var(--display);font-size:20px;margin-bottom:8px">${esc(r.t.replace(/^\d+ · /,""))}</h3><p class="tip" style="margin-top:0">${r.b}</p>
      <div class="exs" style="margin-top:14px">${r.ex.map(e=>`<button class="ex" data-say="${esc(e[0])}"><span class="ru">${stressHTML(e[0])}</span><span class="ph">${phHTML(e[1])}</span></button>`).join("")}</div>
      ${r.foot?`<p class="small muted" style="margin:12px 0 0">${r.foot}</p>`:""}<p class="small muted" style="margin:12px 0 0">Tap each example and repeat it out loud.</p></div>`;
    bindSay(stage); api.ready(()=>api.pass(),"Continue");
  },
  intro_item(stage, s, api){
    const it=s.item;
    stage.innerHTML=`<div class="intro-card"><span class="tag">${multiword(it)?"New phrase":"New word"}</span>
      <div class="row" style="justify-content:center;gap:16px;margin:6px 0 10px">${speakBtns(it.ru)}<button class="spk sm slow" data-say="${esc(it.ru)}" data-slow="1" aria-label="Listen slowly">${IC.slow}</button></div>
      <div class="word ${it.ru.length>16?"md":""}">${stressHTML(it.ru)}</div>
      ${showPh()?`<div class="ph" style="font-size:17px;margin-top:4px">${phHTML(it.ph)}</div>`:""}
      <div style="font-size:18px;margin-top:10px">${esc(it.en)}</div>${it.note?`<div class="note">${esc(it.note)}</div>`:""}</div>`;
    bindSay(stage); setTimeout(()=>speak(it.ru),300);
    api.ready(()=>api.pass(),"Continue");
  },

  letter_sound(stage, s, api){
    const L=s.L, lower=Math.random()<.5;
    stage.innerHTML=`<div class="q">What sound does this letter make?</div><div class="word xl" style="text-align:center;margin:8px 0 26px">${lower?L[1]:L[0]}</div><div class="opts grid"></div>`;
    choice(stage, api, s.opts, o=>o===L, o=>esc(o[3]), ok=>{ speak(L[5]); api.result(ok,{ans:`${L[0]}${L[1]} sounds like “${esc(L[3])}”`, meta:`${esc(L[4])}`}); });
  },
  sound_letter(stage, s, api){
    const L=s.L;
    stage.innerHTML=`<div class="q">Which letter sounds like “${esc(L[3])}”?</div><div class="opts grid"></div>`;
    const r=o=>`<span style="font-family:var(--display);font-size:30px;font-weight:500">${o[0]}${o[1]}</span>`;
    choice(stage, api, s.opts, o=>o===L, r, ok=>{ speak(L[5]); api.result(ok,{ans:`${L[0]}${L[1]} — as in <span class="ru">${stressHTML(L[5])}</span> (${esc(L[7])})`}); });
  },
  read_meaning(stage, s, api){
    const it=s.item;
    stage.innerHTML=`<div class="q">What does this mean?</div><div class="prompt">${speakBtns(it.ru,"sm")}<div class="word ${it.ru.length>14?"md":""}">${stressHTML(it.ru)}</div></div><div class="opts"></div>`;
    bindSay(stage);
    choice(stage, api, s.opts, o=>o.en===it.en, o=>esc(o.en), ok=>{ speak(it.ru); api.result(ok,{ans:ok?"":esc(it.en), meta:`<span class="ru">${stressHTML(it.ru)}</span> · <span class="ph">${phHTML(it.ph)}</span>`}); });
  },
  meaning_ru(stage, s, api){
    const it=s.item;
    stage.innerHTML=`<div class="q">How do you say “${esc(it.en)}”?</div><div class="opts"></div>`;
    const r=o=>`<span class="ru">${stressHTML(o.ru)}</span>`; r.onSelect=o=>speak(o.ru);
    choice(stage, api, s.opts, o=>o.ru===it.ru, r, ok=>api.result(ok,{ans:`<span class="ru">${stressHTML(it.ru)}</span>`, meta:showPh()?`<span class="ph">${phHTML(it.ph)}</span>`:""}));
  },
  listen_pick(stage, s, api){
    const it=s.item;
    stage.innerHTML=`<div class="q">What do you hear?</div><div class="row" style="justify-content:center;gap:16px;margin:6px 0 26px">${speakBtns(it.ru,"lg")}<button class="spk slow" data-say="${esc(it.ru)}" data-slow="1" aria-label="Listen slowly">${IC.slow}</button></div><div class="opts"></div>`;
    bindSay(stage); setTimeout(()=>speak(it.ru),250);
    choice(stage, api, s.opts, o=>o.ru===it.ru, o=>`<span class="ru">${stressHTML(o.ru)}</span>`, ok=>api.result(ok,{ans:`<span class="ru">${stressHTML(it.ru)}</span>`, meta:esc(it.en)}));
  },
  read_ph(stage, s, api){
    const it=s.item;
    stage.innerHTML=`<div class="q">How is this pronounced?</div><div class="word" style="text-align:center;margin:4px 0 24px">${stressHTML(it.ru)}</div><div class="opts"></div>`;
    const r=o=>phHTML(o.ph); r.cls="ph-opt";
    choice(stage, api, s.opts, o=>o.ph===it.ph, r, ok=>{ speak(it.ru); api.result(ok,{ans:`<span class="ph">${phHTML(it.ph)}</span>`, meta:esc(it.en)}); });
  },
  pair(stage, s, api){
    const p=s.p, target=s.target?p[2]:p[0], opts=[{w:p[0],m:p[1]},{w:p[2],m:p[3]}];
    stage.innerHTML=`<div class="q">Which word do you hear?</div><div class="muted small" style="margin:-10px 0 16px">Listen for: ${esc(p[4])}</div>
      <div class="row" style="justify-content:center;gap:16px;margin:4px 0 26px">${speakBtns(target,"lg")}<button class="spk slow" data-say="${esc(target)}" data-slow="1">${IC.slow}</button></div><div class="opts grid"></div>`;
    bindSay(stage); setTimeout(()=>speak(target),250);
    choice(stage, api, opts, o=>o.w===target, o=>`<span class="ru" style="font-size:24px">${stressHTML(o.w)}</span><br><span class="muted small" style="font-weight:500">${esc(o.m)}</span>`,
      ok=>api.result(ok,{ans:`<span class="ru">${stressHTML(target)}</span>`, meta:`Compare: <button class="link" data-say="${esc(p[0])}">${esc(p[0])}</button> · <button class="link" data-say="${esc(p[2])}">${esc(p[2])}</button>`}));
    const mo=new MutationObserver(()=>bindSay($("#fb"))); mo.observe($("#fb"),{childList:true}); setTimeout(()=>mo.disconnect(),60000);
  },

  speak(stage, s, api){
    const it=s.item; let tries=0, busy=false;
    stage.innerHTML=`<div class="q">Say this out loud</div>
      <div style="text-align:center"><div class="word ${it.ru.length>16?"md":""}">${stressHTML(it.ru)}</div>
      ${showPh()?`<div class="ph" style="font-size:17px;margin-top:4px">${phHTML(it.ph)}</div>`:""}<div class="muted" style="margin-top:6px">${esc(it.en)}</div></div>
      <div class="mic-wrap" style="margin-top:28px"><button class="mic" id="mic" aria-label="Tap and speak">${IC.mic}</button><div class="heard" id="heard">Tap the mic, then speak</div>
      <button class="link" data-say="${esc(it.ru)}" id="hearit" style="display:none">Hear it</button></div>`;
    bindSay(stage);
    api.hideMain();
    $("#aux").innerHTML=`<button class="skip" id="cant">Can't speak now</button>`;
    $("#cant").onclick=()=>{ speakPausedUntil=Date.now()+15*60000; toast("Speaking exercises paused for 15 minutes."); api.skip(); };
    const go=()=>{ if(busy) return; busy=true; const mic=$("#mic"); mic.classList.add("live"); $("#heard").textContent="Listening…";
      listen(it.ru, r=>{ busy=false; mic.classList.remove("live");
        if(r.error){ $("#heard").textContent=r.error; if(r.blocked){ $("#aux").innerHTML=`<button class="btn ghost sm" id="skipm">Skip speaking for now</button>`; $("#skipm").onclick=()=>api.skip(); } return; }
        tries++; const ok=r.score>=.85, pct=Math.round(r.score*100);
        if(ok){ api.result(true,{title:pct>=95?"Perfect pronunciation!":"Well said!", ans:`${pct}% · <span class="ru">${wordDiff(it.ru,r.heard)}</span>`, meta:`Heard «${esc(r.heard)}»`}); return; }
        if(tries<2){ $("#heard").innerHTML=`<b>${pct}%</b> · ${wordDiff(it.ru,r.heard)}<br>Close. Listen, then try again.`; $("#hearit").style.display=""; speak(it.ru,true); return; }
        api.result(false,{title:"Keep practising this one", ans:`<span class="ru">${stressHTML(it.ru)}</span>`, meta:`Heard «${esc(r.heard)}» — ${pct}%. It'll come back in review.`});
      }, /^\d+$/.test(it.en)?[it.en]:[]); };
    $("#mic").onclick=go;
    keyHandler=e=>{ if(e.key===" "){ e.preventDefault(); go(); return true; } };
  },

  type(stage, s, api){
    const it=s.item; let val="";
    stage.innerHTML=`<div class="q">Type what you hear</div>
      <div class="row" style="gap:12px;margin-bottom:16px">${speakBtns(it.ru)}<button class="spk slow" data-say="${esc(it.ru)}" data-slow="1">${IC.slow}</button></div>
      <div class="typed" id="typed"><span id="tv"></span><span class="caret"></span></div><div id="kbd"></div>`;
    bindSay(stage); setTimeout(()=>speak(it.ru),250);
    const upd=()=>{ $("#tv").textContent=val; if(val.trim()) api.ready(check); else api.unready(); };
    const add=ch=>{ val+=ch; upd(); }, back=()=>{ val=val.slice(0,-1); upd(); };
    keyboard($("#kbd"), add, back);
    const check=()=>{ keyHandler=null; const a=norm(val), b=norm(it.ru); const ok=a===b || (b.length>4 && lev(a,b)===1);
      api.result(ok,{title: ok&&a!==b ? "Correct — watch the spelling" : undefined, ans:`<span class="ru">${stressHTML(it.ru)}</span>`, meta:`${esc(it.en)}${ok&&a!==b?` · you typed «${esc(val)}»`:""}`}); };
    keyHandler=e=>{ if(e.ctrlKey||e.metaKey||e.altKey) return false; const k=e.key;
      if(k==="Backspace"){ e.preventDefault(); back(); return true; }
      if(k===" "){ e.preventDefault(); add(" "); return true; }
      if(/^[а-яё]$/i.test(k)){ e.preventDefault(); add(k.toLowerCase()); return true; }
      if(S.settings.phonetic!==false && PHON[k.toLowerCase()]){ e.preventDefault(); add(PHON[k.toLowerCase()]); return true; }
      return false; };
  },

  tiles(stage, s, api){
    const it=s.item, built=[];
    stage.innerHTML=`<div class="q">Translate this</div><div class="prompt" style="margin-bottom:8px"><div style="font-size:20px;font-weight:600">${esc(it.en)}</div></div>
      <div class="answer-line" id="al"></div><div class="bank" id="bank"></div>`;
    const bank=$("#bank"), al=$("#al");
    const draw=()=>{
      al.innerHTML=built.map((b,k)=>`<button class="chip" data-k="${k}">${stressHTML(b.w)}</button>`).join("");
      bank.innerHTML=s.bank.map((b,k)=>`<button class="chip ${built.includes(b)?"used":""}" data-b="${k}">${stressHTML(b.w)}</button>`).join("");
      $$("[data-k]",al).forEach(c=>c.onclick=()=>{ built.splice(+c.dataset.k,1); draw(); });
      $$("[data-b]",bank).forEach(c=>c.onclick=()=>{ const b=s.bank[+c.dataset.b]; if(built.includes(b)) return; built.push(b); speak(b.w); draw(); });
      if(built.length) api.ready(check); else api.unready();
    };
    const check=()=>{ const said=built.map(b=>norm(b.w)).join(" "), target=s.words.map(norm).join(" "); const ok=said===target;
      speak(it.ru); api.result(ok,{ans:`<span class="ru">${stressHTML(it.ru)}</span>`, meta:showPh()?`<span class="ph">${phHTML(it.ph)}</span>`:""}); };
    draw();
  },

  match(stage, s, api){
    const L=shuffle(s.pairs), Rr=shuffle(s.pairs); let a=null, b=null, left=s.pairs.length, errs=0;
    stage.innerHTML=`<div class="q">Tap the matching pairs</div><div class="match"><div class="opts" id="ml"></div><div class="opts" id="mr"></div></div>`;
    $("#ml").innerHTML=L.map((p,i)=>`<button class="opt" data-k="${esc(p.key)}">${s.letters?`<span style="font-family:var(--display);font-size:24px;font-weight:500">${esc(p.a)}</span>`:`<span class="ru">${stressHTML(p.a)}</span>`}</button>`).join("");
    $("#mr").innerHTML=Rr.map(p=>`<button class="opt" data-k="${esc(p.key)}" style="font-weight:500">${esc(p.b)}</button>`).join("");
    const tryPair=()=>{ if(!a||!b) return;
      if(a.dataset.k===b.dataset.k){ [a,b].forEach(x=>{ x.classList.remove("sel"); x.classList.add("ok"); x.disabled=true; setTimeout(()=>x.classList.add("gone"),250); }); sfx("ok"); left--;
        if(!s.letters){ const p=s.pairs.find(p=>p.key===a.dataset.k); if(p.id){ LS.itemSeen.add(p.id); } }
        if(left===0) setTimeout(()=>{ if(errs) LS.mistakes+=0; api.result(errs===0,{title:errs===0?"All matched!":"All matched", meta:errs?`${errs} mismatch${errs>1?"es":""} along the way.`:""}); },350); }
      else { const A=a,B=b; [A,B].forEach(x=>{ x.classList.remove("sel"); x.classList.add("bad"); }); errs++; sfx("bad"); vib(30); setTimeout(()=>[A,B].forEach(x=>x.classList.remove("bad")),450); }
      a=b=null; };
    $$("#ml .opt").forEach(x=>x.onclick=()=>{ $$("#ml .opt").forEach(y=>y.classList.remove("sel")); x.classList.add("sel"); a=x; const p=s.pairs.find(p=>p.key===x.dataset.k); if(p) speak(p.say); tryPair(); });
    $$("#mr .opt").forEach(x=>x.onclick=()=>{ $$("#mr .opt").forEach(y=>y.classList.remove("sel")); x.classList.add("sel"); b=x; tryPair(); });
    api.hideMain();
  },

  story(stage, s, api){
    const d=DIALOGUES[s.dlg]; let i=0, wrong=0;
    const who = d.who || "A";
    stage.innerHTML=`<div class="q" style="margin-bottom:4px">${esc(strip(d.title))}</div><div class="muted small" style="margin-bottom:16px">${esc(d.en)} — you play <b style="color:var(--red)">Я</b></div><div class="chat" id="chat"></div><div id="choices" style="margin-top:18px"></div>`;
    const chat=$("#chat"), ch=$("#choices");
    api.hideMain();
    const addMsg=(l,me)=>{ const m=document.createElement("div"); m.className="msg"+(me?" me":"");
      m.innerHTML=`<div class="av">${me?"Я":esc(who)}</div><div class="bub"><span class="ru">${stressHTML(l[1])}</span><button data-say="${esc(l[1])}" aria-label="Listen">${IC.play}</button>${showPh()?`<div class="ph" style="font-size:13.5px">${phHTML(l[2])}</div>`:""}<div class="en">${esc(l[3])}</div></div>`;
      chat.appendChild(m); bindSay(m); m.scrollIntoView({block:"end",behavior:"smooth"}); };
    const others = DIALOGUES.flatMap((x,di)=>di===s.dlg?[]:x.lines.filter(l=>l[0]==="B"));
    const step=()=>{
      ch.innerHTML="";
      if(i>=d.lines.length){ rec("dialogues",null); $("#main").style.display=""; api.ready(()=>{ if(wrong) LS.mistakes+=wrong; api.pass(); },"Finish story"); return; }
      const l=d.lines[i];
      if(l[0]==="A"){ addMsg(l,false); i++; speakThen(l[1], step, 500); return; }
      const opts=shuffle([l, ...shuffle(others).slice(0,2)]);
      ch.innerHTML=`<div class="muted small" style="margin-bottom:8px">What do you say? <span style="color:var(--ink-3)">(${esc(l[3])})</span></div><div class="opts">${opts.map((o,k)=>`<button class="opt" data-k="${k}"><span class="ru" style="font-size:16.5px">${stressHTML(o[1])}</span></button>`).join("")}</div>`;
      $$(".opt",ch).forEach(b=>b.onclick=()=>{ const o=opts[+b.dataset.k];
        if(o===l){ b.classList.add("ok"); sfx("ok"); setTimeout(()=>{ ch.innerHTML=""; addMsg(l,true); i++;
            if(canSpeak()){ ch.innerHTML=`<div class="row" style="justify-content:center;gap:12px"><button class="btn sm ghost" id="sayit" style="width:auto;padding:0 18px">${IC.mic} Say it</button><button class="btn sm" id="nextl" style="width:auto;padding:0 22px">Next</button></div><div class="heard" id="sres" style="margin-top:8px"></div>`;
              $("#nextl").onclick=step;
              $("#sayit").onclick=()=>{ $("#sres").textContent="Listening…"; listen(l[1],r=>{ if(r.error){ $("#sres").textContent=r.error; return; } const ok=r.score>=.85; rec("speak",ok); $("#sres").innerHTML=`<b>${Math.round(r.score*100)}%</b> · ${wordDiff(l[1],r.heard)}`; if(ok){ sfx("ok"); setTimeout(step,900); } }); };
            } else speakThen(l[1], step, 500);
          },350); }
        else { b.classList.add("bad"); b.disabled=true; wrong++; sfx("bad"); vib(30); }
      });
    };
    step();
  }
};

/* ---------- on-screen Russian keyboard ---------- */
const PHON = {q:"я",w:"ш",e:"е",r:"р",t:"т",y:"ы",u:"у",i:"и",o:"о",p:"п","[":"ю","]":"щ",a:"а",s:"с",d:"д",f:"ф",g:"г",h:"х",j:"й",k:"к",l:"л",";":"ч","'":"э",z:"з",x:"ж",c:"ц",v:"в",b:"б",n:"н",m:"м","`":"ё","-":"ь","=":"ъ"};
function keyboard(el, add, back){
  const rows=["йцукенгшщзх","фывапролджэ","ячсмитьбюё"];
  el.innerHTML=`<div class="kb">${rows.map(r=>`<div class="r">${[...r].map(c=>`<button data-c="${c}">${c}</button>`).join("")}</div>`).join("")}<div class="r"><button class="w" data-c="ъ">ъ</button><button class="w" data-c=" " style="flex:5">space</button><button class="w" data-c="⌫" aria-label="Delete">⌫</button></div></div>`;
  $$("button",el).forEach(b=>b.onclick=()=>{ const c=b.dataset.c; if(c==="⌫") back(); else add(c); vib(5); });
}
