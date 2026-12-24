/* Говори́ — screens: path, review, practice, profile, sheets */
"use strict";

/* ---------- sheets ---------- */
function sheet(html, onMount){
  closeSheet(true);
  const sc=document.createElement("div"); sc.className="scrim"; sc.id="scrim";
  const sh=document.createElement("div"); sh.className="sheet"; sh.id="sheet"; sh.setAttribute("role","dialog");
  sh.innerHTML=`<div class="grab"></div>`+html;
  document.body.append(sc,sh); requestAnimationFrame(()=>{ sc.classList.add("on"); sh.classList.add("on"); });
  sc.onclick=()=>closeSheet();
  if(onMount) onMount(sh);
  return sh;
}
function closeSheet(now){ const sc=$("#scrim"), sh=$("#sheet"); if(!sh) return;
  if(now){ sc&&sc.remove(); sh.remove(); return; }
  sc.classList.remove("on"); sh.classList.remove("on"); setTimeout(()=>{ sc.remove(); sh.remove(); },280); }
document.addEventListener("keydown",e=>{ if(e.key==="Escape") closeSheet(); });

/* ---------- shell & routing ---------- */
const TABS=[["path","Learn",IC.path],["review","Review",IC.review],["practice","Practice",IC.practice],["me","Profile",IC.me]];
let view="path";
function route(){
  const h=(location.hash||"#path").slice(1); view = TABS.some(t=>t[0]===h) ? h : "path";
  const app=$("#app");
  const due=dueItems().length;
  app.innerHTML=`<div class="shell"><main class="screen" id="screen"></main>
    <nav class="tabs">${TABS.map(([k,l,ic])=>`<a href="#${k}" class="${k===view?"on":""}" aria-current="${k===view?"page":"false"}">${ic}${l}${k==="review"&&due?`<span class="dot">${due>99?"99+":due}</span>`:""}</a>`).join("")}</nav></div>`;
  ({path:vPath, review:vReview, practice:vPractice, me:vMe})[view]($("#screen"));
}
window.addEventListener("hashchange",()=>{ if(!LS){ route(); window.scrollTo(0,0); } });

function topbar(){
  const st=currentStreak(), xp=xpToday(), goal=S.settings.dailyXp, f=Math.min(1,xp/goal), C=2*Math.PI*8;
  return `<div class="top"><div class="brand"><i></i>Говори</div><div class="pills">
    <button class="pill flame ${S.streak.last===today()?"on":""}" id="pStreak" aria-label="${st}-day streak">${IC.flame}${st}</button>
    <button class="pill" id="pXp" aria-label="${xp} of ${goal} XP today"><svg class="ring" viewBox="0 0 22 22"><circle cx="11" cy="11" r="8" fill="none" stroke="var(--rule)" stroke-width="4"/><circle cx="11" cy="11" r="8" fill="none" stroke="${f>=1?"var(--green)":"var(--gold)"}" stroke-width="4" stroke-linecap="round" stroke-dasharray="${C*f} ${C}" transform="rotate(-90 11 11)"/></svg>${xp}</button></div></div>`;
}
function bindTop(root){
  const g=$("#pStreak",root); if(g) g.onclick=()=>streakSheet();
  const x=$("#pXp",root); if(x) x.onclick=()=>goalSheet();
}

/* ---------- Learn: the metro map ---------- */
function vPath(el){
  const cur=currentStation(), goal=S.settings.dailyXp, xp=xpToday();
  let html = topbar()+`<div class="today"><div class="goal"><div class="row" style="justify-content:space-between;margin-bottom:6px"><b style="font-size:15px">${xp>=goal?"Daily goal reached":"Today's goal"}</b><span class="small muted">${xp} / ${goal} XP</span></div><div class="bar"><i style="width:${Math.min(100,xp/goal*100)}%;${xp>=goal?"background:var(--green)":""}"></i></div></div></div>`;
  UNITS.forEach((u,ui)=>{
    const doneN=u.st.filter(stDone).length, uLocked=!u.st.some(unlocked);
    html+=`<section class="unit" style="--c:${u.color}"><div class="unit-head"><div class="badge ${u.dark?"dark":""}">${ui+1}</div><div><h2>${esc(strip(u.ru))}</h2><p>${esc(u.en)} · ${doneN}/${u.st.length}</p></div></div>
      <div class="line ${uLocked?"dim":""}">${u.st.map(s=>{
        const d=stDone(s), isCur=s===cur, lock=!unlocked(s), n=(S.lessons[s.id]||{}).n||0;
        return `<button class="st ${d?"done":""} ${isCur?"cur":""} ${lock?"lock":""} ${s.story?"story":""}" data-s="${s.idx}" id="st-${s.idx}">
          <span class="node">${d&&!isCur?IC.check:""}</span>
          <span class="lbl"><span class="t ru">${esc(strip(s.title))}</span><span class="s">${esc(s.sub)}</span>${d?`<span class="crowns">${[1,2,3].map(k=>`<i class="${n>=k?"on":""}"></i>`).join("")}</span>`:""}</span>
          ${isCur?`<span class="go ${u.dark?"dark":""}">Start</span>`:""}</button>`; }).join("")}</div></section>`;
  });
  html+=`<div class="terminus"><span class="badge" style="--c:var(--ink)">✓</span>More lines are coming. Finish one and keep your streak alive.</div>`;
  el.innerHTML=html; bindTop(el);
  $$(".st",el).forEach(b=>b.onclick=()=>openStation(STATIONS[+b.dataset.s]));
  if(cur){ const c=$("#st-"+cur.idx); if(c && !vPath._scrolled){ vPath._scrolled=true; setTimeout(()=>c.scrollIntoView({block:"center"}),30); } }
}
function openStation(s){
  const u=UNITS[s.ui];
  if(!unlocked(s)){
    sheet(`<h2>Jump ahead?</h2><p class="muted" style="margin:0 0 18px">This station is further down the line. You can jump straight to it — earlier stations stay open whenever you want them.</p>
      <button class="btn" id="jump" style="background:${u.color};box-shadow:0 4px 0 color-mix(in srgb,${u.color} 70%,#000)">Jump to ${esc(strip(s.title))}</button>`,
      sh=>$("#jump",sh).onclick=()=>{ S.jumped[s.id]=1; save(); closeSheet(); start(s); });
    return;
  }
  start(s);
}
function start(s){ const u=UNITS[s.ui]; runLesson({kind:"station", station:s, color:u.color, dark:u.dark, steps:stationSteps(s)}); }

/* ---------- Review ---------- */
function vReview(el){
  const due=dueItems(), seen=seenIds().length;
  const soon = Object.values(S.srs).filter(r=>r.due===dayNum()+1).length;
  el.innerHTML=topbar()+`<h1 class="page-title">Review</h1><p class="lead">Words come back just before you'd forget them. A few minutes here keeps everything fresh.</p>
    ${due.length ? `<div class="card" style="text-align:center;padding:26px 18px"><div class="display" style="font-size:52px;line-height:1">${due.length}</div><div class="muted" style="margin:6px 0 20px">${due.length===1?"word is":"words are"} ready to review</div><button class="btn" id="rv">Start review</button></div>`
      : `<div class="card" style="text-align:center;padding:26px 18px"><div class="medal" style="margin:0 auto 14px;width:90px;height:90px;border-width:9px;--c:var(--green)">${IC.check}</div><b style="font-size:18px">${seen?"All caught up":"Nothing to review yet"}</b><p class="muted" style="margin:6px 0 18px">${seen?`${soon?soon+" words come back tomorrow.":"Come back tomorrow."}`:"Complete a lesson and the words you learn will appear here."}</p><a class="btn ghost" href="#path">Continue learning</a></div>`}
    <div class="sec">Your words</div><div class="hero-stats"><div class="hs"><b>${seen}</b><span>seen so far</span></div><div class="hs"><b>${learnedCount()}</b><span>well learned</span></div></div>`;
  bindTop(el);
  const b=$("#rv",el); if(b) b.onclick=()=>runLesson({kind:"review", color:"var(--red)", steps:buildReview(shuffle(due).slice(0,12))});
}

/* ---------- Practice ---------- */
function vPractice(el){
  const seenItems=seenIds().map(id=>ITEM[id]);
  el.innerHTML=topbar()+`<h1 class="page-title">Practice</h1><p class="lead">Short drills for the skills that need extra work.</p>
    <div class="list">
      ${tile("speak","Speaking drill","Say 10 words you've learned",IC.mic,"#E4312B")}
      ${tile("ear","Ear training","Hear the difference: ы / и, hard / soft",IC.ear,"#1D64C8")}
      ${tile("dict","Dictation","Listen and type in Cyrillic",IC.keys,"#2DA84D")}
      ${tile("trace","Handwriting","Trace print and handwritten letters",IC.pen,"#8E4797")}
    </div>
    <div class="sec">Reference</div><div class="list">
      ${tile("abc","Alphabet","All 33 letters with sounds",`<span style="font-size:15px">Аа</span>`,"#F07E21")}
      ${tile("rules","Pronunciation rules","The 8 rules behind a good accent",IC.book,"#00A69A")}
    </div>`;
  bindTop(el);
  const base = seenItems.length>=6 ? seenItems : PHRASES.Greetings.map(p=>byRu(p[0]));
  $("[data-p=speak]",el).onclick=()=>{ if(!canSpeak()){ toast(SR?"Speaking is turned off — switch it on in Profile → Settings.":"Speech checking isn't available in this browser."); return; } runLesson({kind:"practice", color:"#E4312B", steps:shuffle(base).slice(0,10).map(it=>({t:"speak",item:it,noRequeue:true}))}); };
  $("[data-p=ear]",el).onclick=()=>runLesson({kind:"practice", color:"#1D64C8", steps:Array.from({length:10},()=>({t:"pair", p:pick(PAIRS), target:Math.random()<.5?0:1}))});
  $("[data-p=dict]",el).onclick=()=>{ const src=(seenItems.filter(singleShort).length>=6?seenItems.filter(singleShort):WORDS.map(wordItem).filter(singleShort)); runLesson({kind:"practice", color:"#2DA84D", steps:shuffle(src).slice(0,10).map(it=>({t:"type",item:it}))}); };
  $("[data-p=trace]",el).onclick=()=>traceScreen();
  $("[data-p=abc]",el).onclick=()=>alphabetSheet();
  $("[data-p=rules]",el).onclick=()=>rulesSheet();
}
const tile=(k,t,s,ic,c)=>`<button class="tile" data-p="${k}" style="--c:${c}"><span class="ic">${ic}</span><span><b>${t}</b><span>${s}</span></span><span class="chev">${IC.chev}</span></button>`;

function alphabetSheet(){
  sheet(`<h2>The alphabet</h2><p class="muted small" style="margin:0 0 14px">Tap a letter to hear it in a word. A green dot means you've mastered it.</p>
    <div class="abc">${LETTERS.map(l=>`<button class="${mastered(l[0])?"m":""}" data-l="${l[0]}"><b>${l[0]}${l[1]}</b><span>${esc(l[3])}</span></button>`).join("")}</div><div id="ldet" style="margin-top:14px"></div>`,
  sh=>$$("[data-l]",sh).forEach(b=>b.onclick=()=>{ const l=LETTERS.find(x=>x[0]===b.dataset.l); speak(l[5]);
    $("#ldet",sh).innerHTML=`<div class="card"><div class="row" style="gap:18px"><div class="big-letter" style="font-size:54px">${l[0]}${l[1]}</div><div class="hand" style="font-size:48px">${l[0]}${l[1]}</div></div><p class="tip">${esc(l[4])}</p><div class="row" style="margin-top:10px">${speakBtns(l[5],"sm")}<div><b class="ru" style="font-size:20px">${stressHTML(l[5])}</b> <span class="ph">${phHTML(l[6])}</span> · <span class="muted">${esc(l[7])}</span></div></div></div>`;
    bindSay($("#ldet",sh)); $("#ldet",sh).scrollIntoView({block:"nearest",behavior:"smooth"}); }));
}
function rulesSheet(){
  sheet(`<h2>Pronunciation rules</h2><p class="muted small" style="margin:0 0 14px">Tap any example to hear it.</p>
    ${RULES.map(r=>`<div class="card rule-card"><h3>${esc(r.t)}</h3><p>${r.b}</p><div class="exs">${r.ex.map(e=>`<button class="ex" data-say="${esc(e[0])}"><span class="ru">${stressHTML(e[0])}</span><span class="ph">${phHTML(e[1])}</span> <span class="small muted">${esc(e[2])}</span></button>`).join("")}</div></div>`).join("")}`,
  sh=>bindSay(sh));
}

/* ---------- Handwriting ---------- */
let traceIdx=0, traceFont="hand";
function traceScreen(){
  const el=document.createElement("div"); el.className="lesson"; el.id="trace"; el.style.setProperty("--c","#8E4797");
  el.innerHTML=`<div class="lhead"><button class="x" id="tx" aria-label="Close">${IC.x}</button><b style="flex:1;font-size:17px">Handwriting</b><div class="seg" id="tf"><button data-f="hand">Handwritten</button><button data-f="print">Print</button></div></div>
    <div class="stage"><div class="strip" id="tstrip">${LETTERS.map((l,i)=>`<button data-i="${i}">${l[0]}</button>`).join("")}</div>
      <div class="trace-wrap"><canvas id="tc"></canvas></div>
      <p class="small muted" style="margin:12px 2px 0">Trace over the grey letter with your finger. Handwritten т looks like “m”, и like “u”, п like “n”, and д like “g”.</p></div>
    <div class="lfoot"><div class="row"><button class="btn ghost sm" id="tclr" style="flex:1">Clear</button><button class="btn sm" id="tnext" style="flex:2;background:#8E4797;box-shadow:0 4px 0 #64306a">Next letter</button></div></div>`;
  document.body.appendChild(el); document.body.style.overflow="hidden";
  const cv=$("#tc"), ctx=cv.getContext("2d"); let strokes=[], cur=null, traced=0;
  const draw=()=>{ const w=cv.clientWidth,h=cv.clientHeight, cs=getComputedStyle(document.documentElement), l=LETTERS[traceIdx];
    ctx.clearRect(0,0,w,h); const base=h*.76, cap=h*.16;
    ctx.strokeStyle=cs.getPropertyValue("--rule"); ctx.lineWidth=1; [cap,(cap+base)/2,base].forEach((y,i)=>{ ctx.setLineDash(i===1?[6,6]:[]); ctx.beginPath(); ctx.moveTo(0,y); ctx.lineTo(w,y); ctx.stroke(); }); ctx.setLineDash([]);
    const fam = traceFont==="hand" ? '"Marck"' : '"Unbounded"'; let fs=(base-cap)*(traceFont==="hand"?1.25:1.05); ctx.font=`${traceFont==="hand"?400:400} ${fs}px ${fam}`;
    const txt=l[0]+" "+l[1]; const tw=ctx.measureText(txt).width; if(tw>w*.88){ fs*=w*.88/tw; ctx.font=`400 ${fs}px ${fam}`; }
    ctx.fillStyle=cs.getPropertyValue("--ink-3"); ctx.globalAlpha=.35; ctx.textAlign="center"; ctx.fillText(txt,w/2,base); ctx.globalAlpha=1;
    ctx.strokeStyle="#8E4797"; ctx.lineWidth=Math.max(6,h/40); ctx.lineCap="round"; ctx.lineJoin="round";
    strokes.forEach(s=>{ ctx.beginPath(); s.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1])); if(s.length===1) ctx.lineTo(s[0][0]+.1,s[0][1]); ctx.stroke(); }); };
  const size=()=>{ const w=cv.parentElement.clientWidth, h=Math.round(Math.min(340,w*.75)), dpr=devicePixelRatio||1; cv.width=w*dpr; cv.height=h*dpr; cv.style.height=h+"px"; ctx.setTransform(dpr,0,0,dpr,0,0); draw(); };
  const sel=()=>{ $$("#tstrip button").forEach((b,i)=>b.classList.toggle("on",i===traceIdx)); $("#tstrip .on").scrollIntoView({inline:"center",block:"nearest"}); $$("#tf button").forEach(b=>b.classList.toggle("on",b.dataset.f===traceFont)); strokes=[]; draw(); };
  const pos=e=>{ const r=cv.getBoundingClientRect(); return [e.clientX-r.left,e.clientY-r.top]; };
  cv.onpointerdown=e=>{ cv.setPointerCapture(e.pointerId); cur=[pos(e)]; strokes.push(cur); draw(); };
  cv.onpointermove=e=>{ if(cur){ cur.push(pos(e)); draw(); } };
  cv.onpointerup=cv.onpointercancel=()=>{ cur=null; };
  $("#tx").onclick=()=>{ if(traced){ rec("write",null); addXp(Math.min(10,traced)); save(); } el.remove(); document.body.style.overflow=""; route(); };
  $("#tclr").onclick=()=>{ strokes=[]; draw(); };
  $("#tnext").onclick=()=>{ if(strokes.length) traced++; traceIdx=(traceIdx+1)%33; speak(LETTERS[traceIdx][2]); sel(); };
  $$("#tstrip button").forEach(b=>b.onclick=()=>{ traceIdx=+b.dataset.i; speak(LETTERS[traceIdx][2]); sel(); });
  $$("#tf button").forEach(b=>b.onclick=()=>{ traceFont=b.dataset.f; sel(); });
  size(); sel(); (document.fonts?Promise.all([document.fonts.load('40px "Marck"'),document.fonts.load('40px "Unbounded"')]):Promise.resolve()).then(draw).catch(()=>{});
  addEventListener("resize",()=>{ if($("#trace")) size(); });
}

/* ---------- Profile ---------- */
const SKILL_NAMES=[["alphabet","Letters"],["read","Reading"],["vocab","Vocabulary"],["sounds","Listening"],["speak","Speaking"],["write","Spelling"],["review","Review"]];
function vMe(el){
  const st=currentStreak(), days=[...Array(7)].map((_,i)=>{ const k=dstr(i-6), d=S.days[k]||{}; return {k, xp:d.xp||0}; });
  const maxXp=Math.max(S.settings.dailyXp, ...days.map(d=>d.xp));
  const wd=["Su","Mo","Tu","We","Th","Fr","Sa"];
  const done=STATIONS.filter(stDone).length;
  // 4-week streak calendar starting on Monday
  const start=new Date(); start.setDate(start.getDate()-27-((start.getDay()+6)%7)+6);
  const cal=[...Array(28)].map((_,i)=>{ const d=new Date(); d.setDate(d.getDate()-27+i); const k=d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0"); return {k, on:!!S.activity[k]}; });
  el.innerHTML=topbar()+`<h1 class="page-title">Profile</h1>
    <div class="hero-stats" style="margin-top:14px">
      <div class="hs"><b style="color:${st?"#E8590C":"inherit"}">${st}</b><span>day streak</span></div>
      <div class="hs"><b>${S.xp||0}</b><span>total XP</span></div>
      <div class="hs"><b>${done}<span style="font-size:15px;color:var(--ink-3)">/${STATIONS.length}</span></b><span>stations reached</span></div>
      <div class="hs"><b>${learnedCount()}</b><span>words well learned</span></div>
    </div>
    <div class="sec">This week</div>
    <div class="card"><div class="week">${days.map(d=>`<div class="d">${d.xp?`<u>${d.xp}</u>`:""}<i class="${d.xp?"":"zero"}" style="height:${d.xp?Math.max(6,d.xp/maxXp*90):3}px;${d.xp>=S.settings.dailyXp?"background:var(--green)":""}"></i><em>${d.k===today()?"Today":wd[new Date(d.k+"T12:00").getDay()]}</em></div>`).join("")}</div>
      <p class="small muted" style="margin:10px 0 0">XP per day. Green bars hit your daily goal of ${S.settings.dailyXp} XP.</p></div>
    <div class="sec">Last 4 weeks</div><div class="card"><div class="cal">${cal.map(c=>`<i class="${c.on?"on":""} ${c.k===today()?"today":""}" title="${c.k}"></i>`).join("")}</div></div>
    <div class="sec">Accuracy · last 30 days</div><div class="card" style="padding:6px 18px">${SKILL_NAMES.map(([m,n])=>{ const a=accOver([m],30); return `<div class="skill"><span class="n">${n}</span><div class="bar"><i style="width:${a?a.p*100:0}%"></i></div><span class="v">${a?Math.round(a.p*100)+"%":"–"}</span></div>`; }).join("")}</div>
    <div class="sec">App</div><div class="list">
      ${tile("settings","Settings","Voice, speed, daily goal, speaking",IC.gear,"#6C7A89")}
      ${tile("install","Install on your phone","Open it like any other app, even offline",`<img src="icons/icon-192.png" alt="" style="width:44px;height:44px;border-radius:12px">`,"transparent")}
    </div>
    <p class="small muted" style="text-align:center;margin:26px 0 0">Progress is saved on this device.</p>`;
  bindTop(el);
  $("[data-p=settings]",el).onclick=settingsSheet;
  $("[data-p=install]",el).onclick=installSheet;
}

/* ---------- small sheets ---------- */
function streakSheet(){
  const st=currentStreak(), on=S.streak.last===today();
  sheet(`<div style="text-align:center"><div style="color:#E8590C;width:64px;height:64px;margin:0 auto">${IC.flame}</div><h2 style="margin-top:8px">${st}-day streak</h2>
    <p class="muted">${on?"You've practised today. See you tomorrow!":"Complete one lesson today to keep your streak going."}</p></div>
    ${on?"":`<button class="btn" id="go" style="margin-top:8px">Start a lesson</button>`}`, sh=>{ const g=$("#go",sh); if(g) g.onclick=()=>{ closeSheet(); const c=currentStation(); if(c) start(c); }; });
}
function goalSheet(){
  const xp=xpToday(), g=S.settings.dailyXp;
  sheet(`<h2>Daily goal</h2><p class="muted" style="margin:0 0 14px">${xp>=g?"Done for today — anything extra is a bonus.":`${g-xp} XP to go today. A lesson is worth 10–20 XP.`}</p>
    <div class="field"><span>XP per day</span><div class="seg" id="dg">${[10,20,30,50].map(n=>`<button data-n="${n}" class="${n===g?"on":""}">${n}</button>`).join("")}</div></div>`,
  sh=>$$("#dg button",sh).forEach(b=>b.onclick=()=>{ S.settings.dailyXp=+b.dataset.n; save(); closeSheet(); route(); }));
}
function settingsSheet(){
  loadVoices();
  const sw=(k,on)=>`<button class="switch ${on?"on":""}" data-sw="${k}" role="switch" aria-checked="${on}"></button>`;
  sheet(`<h2>Settings</h2>
    <div class="field"><span>Russian voice</span>${voices.length?`<select id="vs">${voices.map(v=>`<option ${getVoice()&&getVoice().name===v.name?"selected":""}>${esc(v.name)}</option>`).join("")}</select>`:`<span class="small muted" style="text-align:right">None found</span>`}</div>
    ${voices.length?"":`<p class="small muted" style="margin:0 0 6px">To add one — iPhone: Settings → Accessibility → Spoken Content → Voices → Russian. Android: Settings → Text-to-speech → install Russian. Mac: System Settings → Accessibility → Spoken Content. Windows: Settings → Time &amp; language → Speech.</p>`}
    <div class="field"><span>Speaking speed</span><div class="seg" id="rt">${[[.7,"Slow"],[.9,"Normal"],[1.05,"Fast"]].map(([v,l])=>`<button data-v="${v}" class="${Math.abs(S.settings.rate-v)<.05?"on":""}">${l}</button>`).join("")}</div></div>
    <div class="field"><span>Daily goal</span><div class="seg" id="dg">${[10,20,30,50].map(n=>`<button data-n="${n}" class="${n===S.settings.dailyXp?"on":""}">${n} XP</button>`).join("")}</div></div>
    <div class="field"><span>Speaking exercises<br><span class="small muted">${SR?"Uses your microphone":"Not supported in this browser"}</span></span>${sw("speak",S.settings.speak!==false&&!!SR)}</div>
    <div class="field"><span>Pronunciation guide<br><span class="small muted">Shows “pri-VYET” under words</span></span>${sw("showPh",S.settings.showPh!==false)}</div>
    <div class="field"><span>Sound effects</span>${sw("sfx",S.settings.sfx!==false)}</div>
    <div class="field"><span>Phonetic keyboard<br><span class="small muted">On a computer: a→а, b→б, d→д…</span></span>${sw("phonetic",S.settings.phonetic!==false)}</div>
    <div class="field"><span>Test the voice</span><button class="spk sm" data-say="Здра́вствуйте! Меня́ зову́т Лора́н.">${IC.play}</button></div>
    <button class="link" id="reset" style="display:block;margin:16px auto 0;color:var(--red)">Reset all progress</button>`,
  sh=>{
    bindSay(sh);
    const vs=$("#vs",sh); if(vs) vs.onchange=()=>{ S.settings.voice=vs.value; save(); speak("Приве́т! Как дела́?"); };
    $$("#rt button",sh).forEach(b=>b.onclick=()=>{ S.settings.rate=+b.dataset.v; save(); $$("#rt button",sh).forEach(x=>x.classList.toggle("on",x===b)); speak("Хорошо́, спаси́бо."); });
    $$("#dg button",sh).forEach(b=>b.onclick=()=>{ S.settings.dailyXp=+b.dataset.n; save(); $$("#dg button",sh).forEach(x=>x.classList.toggle("on",x===b)); });
    $$("[data-sw]",sh).forEach(b=>b.onclick=()=>{ const k=b.dataset.sw; if(k==="speak"&&!SR) return; S.settings[k]=!(S.settings[k]!==false); if(k==="speak"&&S.settings.speak) speakPausedUntil=0; save(); b.classList.toggle("on",S.settings[k]); b.setAttribute("aria-checked",S.settings[k]); });
    $("#reset",sh).onclick=()=>{ $("#reset",sh).outerHTML=`<div style="text-align:center;margin-top:14px"><p class="small">This deletes your streak, XP and all review cards on this device.</p><button class="btn sm" id="rsy" style="background:var(--red)">Yes, reset everything</button></div>`;
      $("#rsy",sh).onclick=()=>{ const keep=S.settings; S=structuredClone(DEFAULT); S.settings=keep; save(); closeSheet(); route(); toast("Progress reset."); }; };
  });
}
let deferredInstall=null;
addEventListener("beforeinstallprompt",e=>{ e.preventDefault(); deferredInstall=e; });
function installSheet(){
  const standalone = matchMedia("(display-mode: standalone)").matches || navigator.standalone;
  const ios=/iphone|ipad|ipod/i.test(navigator.userAgent);
  sheet(`<h2>Install Говори</h2>
    ${standalone?`<p class="muted">It's already installed — you're using the app.</p>`:
    deferredInstall?`<p class="muted" style="margin:0 0 16px">Add it to your home screen. It opens full screen and works offline.</p><button class="btn" id="inst">Install app</button>`:
    ios?`<ol style="padding-left:20px;margin:6px 0 0;line-height:1.8"><li>Open this page in <b>Safari</b>.</li><li>Tap the <b>Share</b> button.</li><li>Choose <b>Add to Home Screen</b>, then <b>Add</b>.</li></ol><p class="small muted">Speech scoring works best in Chrome on Android or a computer; on iPhone, listening, reading and writing all work.</p>`:
    `<ol style="padding-left:20px;margin:6px 0 0;line-height:1.8"><li>Open this page in <b>Chrome</b>.</li><li>Tap the <b>⋮</b> menu.</li><li>Choose <b>Install app</b> or <b>Add to Home screen</b>.</li></ol>`}`,
  sh=>{ const b=$("#inst",sh); if(b) b.onclick=async()=>{ deferredInstall.prompt(); await deferredInstall.userChoice.catch(()=>{}); deferredInstall=null; closeSheet(); }; });
}

/* ---------- start ---------- */
route();
if("serviceWorker" in navigator && location.protocol==="https:"){ addEventListener("load",()=>navigator.serviceWorker.register("sw.js").catch(()=>{})); }
