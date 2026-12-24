/* Говори́ — app logic. Content lives in data.js. */
"use strict";

/* ============================== STATE ============================== */
const LS_KEY = "govori-state-v1";            // same key as v1, so progress carries over
const DEFAULT = {srs:{}, known:[], streak:{last:null,count:0}, newToday:{d:null,n:0}, activity:{},
  settings:{voice:null, rate:0.9, showPh:true, phonetic:true, newPerDay:10, dailyXp:30, speak:true, sfx:true},
  readGroups:[1,2], stats:{letters:{},pairs:{},words:{}}, days:{}, xp:0, lessons:{}, jumped:{}, updatedAt:0};
function deepMerge(a,b){ for(const k in b){ const v=b[k]; if(v && typeof v==="object" && !Array.isArray(v) && a[k] && typeof a[k]==="object" && !Array.isArray(a[k])) deepMerge(a[k],v); else a[k]=v; } return a; }
function loadState(){ try{ const raw=localStorage.getItem(LS_KEY); if(raw) return deepMerge(structuredClone(DEFAULT), JSON.parse(raw)); }catch(e){} return structuredClone(DEFAULT); }
let S = loadState();
function save(){ S.updatedAt=Date.now(); try{ localStorage.setItem(LS_KEY, JSON.stringify(S)); }catch(e){} }

const dstr = (off=0) => { const d=new Date(); d.setDate(d.getDate()+off); return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0"); };
const today = () => dstr(0);
const dayNum = () => { const d=new Date(); return Math.floor((d.getTime()-d.getTimezoneOffset()*60000)/86400000); };
function day(t){ t=t||today(); if(!S.days[t]) S.days[t]={}; return S.days[t]; }
function markActivity(){
  const t=today();
  S.activity[t]=(S.activity[t]||0)+1;
  if(S.streak.last!==t){ S.streak.count = (S.streak.last===dstr(-1)) ? S.streak.count+1 : 1; S.streak.last=t; }
  const ks=Object.keys(S.activity).sort(); while(ks.length>120) delete S.activity[ks.shift()];
  const kd=Object.keys(S.days).sort(); while(kd.length>120) delete S.days[kd.shift()];
  save();
}
const currentStreak = () => (S.streak.last===today()||S.streak.last===dstr(-1)) ? S.streak.count : 0;
function rec(mod, ok, cat, key){
  const d=day(); const m=d[mod]||(d[mod]={done:0,c:0,t:0});
  m.done++;
  if(ok===true||ok===false){ m.t++; if(ok) m.c++;
    if(cat && key!=null){ const st=S.stats[cat]||(S.stats[cat]={}); const e=st[key]||(st[key]=[0,0]); e[1]++; if(ok) e[0]++; } }
}
const xpToday = () => (S.days[today()]||{}).xp||0;
function addXp(n){ const d=day(); d.xp=(d.xp||0)+n; d.lessons=(d.lessons||0)+1; S.xp=(S.xp||0)+n; markActivity(); }
function accOver(mods,n){ let c=0,t=0; for(let i=0;i<n;i++){ const d=S.days[dstr(-i)]; if(!d) continue; mods.forEach(m=>{ if(d[m]){ c+=d[m].c; t+=d[m].t; } }); } return t?{p:c/t,c,t}:null; }

/* ============================== HELPERS ============================== */
const $ = (s,el=document)=>el.querySelector(s);
const $$ = (s,el=document)=>[...el.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const strip = s => String(s).replace(/\u0301/g,"");
const norm = s => strip(s).toLowerCase().replace(/ё/g,"е").replace(/[^а-яa-z0-9\s-]/g," ").replace(/-/g," ").replace(/\s+/g," ").trim();
// stress: colour the vowel and draw our own accent, so it sits right in every font (and и́ never looks like й)
const stressHTML = s => esc(s).replace(/([аеёиоуыэюяАЕЁИОУЫЭЮЯ])\u0301/g,(m,v)=>`<span class="sv${v!==v.toLowerCase()?" cap":""}">${v}</span>`);
const phHTML = s => esc(s).replace(/([A-Z][A-Z']*)/g,"<b>$1</b>");
const shuffle = a => { a=a.slice(); for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; };
const pick = a => a[Math.floor(Math.random()*a.length)];
const uniq = a => [...new Set(a)];
function lev(a,b){ const m=a.length,n=b.length; if(!m) return n; if(!n) return m; let p=Array.from({length:n+1},(_,i)=>i); for(let i=1;i<=m;i++){ const c=[i]; for(let j=1;j<=n;j++) c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1)); p=c; } return p[n]; }
const sim = (a,b) => { a=norm(a).replace(/ /g,""); b=norm(b).replace(/ /g,""); const L=Math.max(a.length,b.length)||1; return 1-lev(a,b)/L; };
function toast(msg){ const t=$("#toast"); t.textContent=msg; t.classList.add("on"); clearTimeout(t._h); t._h=setTimeout(()=>t.classList.remove("on"),2300); }
const vib = p => { try{ navigator.vibrate && navigator.vibrate(p); }catch(e){} };

const IC = {
 play:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5 6 9H3v6h3l5 4z" fill="currentColor"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.5 5.5a9 9 0 0 1 0 13"/></svg>',
 slow:'<span style="font-size:13px;font-weight:800;letter-spacing:.01em">Slow</span>',
 mic:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><rect x="9" y="3" width="6" height="11" rx="3" fill="currentColor"/><path d="M5 11a7 7 0 0 0 14 0"/><path d="M12 18v3"/></svg>',
 x:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>',
 check:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>',
 flame:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2c1 3.5 5.5 6 5.5 11a5.5 5.5 0 0 1-11 0c0-2.6 1.3-4.3 2.6-5.6.2 1.6 1 2.8 2.2 3.3C11 8.3 11 5 12 2z"/></svg>',
 bolt:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M13 2 4 14h6l-1 8 9-12h-6z"/></svg>',
 path:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="6" cy="5" r="2.5"/><circle cx="18" cy="12" r="2.5"/><circle cx="6" cy="19" r="2.5"/><path d="M8.3 6.2l7.4 4.6M15.7 13.2l-7.4 4.6"/></svg>',
 review:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 11a8 8 0 1 0-2.3 5.7"/><path d="M20 4v7h-7"/></svg>',
 practice:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M4 9v6M8 6v12M16 6v12M20 9v6M8 12h8"/></svg>',
 me:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/></svg>',
 ear:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 9a6 6 0 1 1 12 0c0 3-2 4-3 5.5S14 18 12 19.5 7.5 20 7 17"/><path d="M9.5 9a2.5 2.5 0 0 1 5 0"/></svg>',
 pen:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20l4-1 11-11-3-3L5 16z"/><path d="M14 6l3 3"/></svg>',
 keys:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><rect x="3" y="6" width="18" height="12" rx="2"/><path d="M7 10h.01M11 10h.01M15 10h.01M7 14h10"/></svg>',
 book:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 19V5"/></svg>',
 gear:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.6 1.6 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.6 1.6 0 0 0-2.7 1.1V21a2 2 0 1 1-4 0v-.1a1.6 1.6 0 0 0-2.7-1.1l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1A1.6 1.6 0 0 0 3.1 14H3a2 2 0 1 1 0-4h.1a1.6 1.6 0 0 0 1.1-2.7l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1A1.6 1.6 0 0 0 10 3.1V3a2 2 0 1 1 4 0v.1a1.6 1.6 0 0 0 2.7 1.1l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1A1.6 1.6 0 0 0 20.9 10H21a2 2 0 1 1 0 4h-.1a1.6 1.6 0 0 0-1.5 1z"/></svg>',
 chev:'<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m9 6 6 6-6 6"/></svg>',
 star:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="m12 2.5 2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5L2.5 9.4l6.6-.9z"/></svg>'
};

/* ============================== SOUND & SPEECH ============================== */
let AC=null;
function sfx(kind){
  if(!S.settings.sfx) return;
  try{
    AC = AC || new (window.AudioContext||window.webkitAudioContext)();
    const t=AC.currentTime, notes = kind==="ok" ? [[659,0],[988,.09]] : kind==="done" ? [[523,0],[659,.1],[784,.2],[1047,.3]] : [[196,0],[165,.12]];
    notes.forEach(([f,dt])=>{ const o=AC.createOscillator(), g=AC.createGain(); o.type = kind==="bad"?"square":"sine"; o.frequency.value=f;
      g.gain.setValueAtTime(0,t+dt); g.gain.linearRampToValueAtTime(kind==="bad"?.05:.12,t+dt+.015); g.gain.exponentialRampToValueAtTime(.0001,t+dt+.22);
      o.connect(g).connect(AC.destination); o.start(t+dt); o.stop(t+dt+.25); });
  }catch(e){}
}
let voices=[];
function loadVoices(){ try{ voices=speechSynthesis.getVoices().filter(v=>/^ru/i.test(v.lang)); }catch(e){ voices=[]; } }
if("speechSynthesis" in window){ loadVoices(); speechSynthesis.onvoiceschanged=loadVoices; }
function getVoice(){ if(!voices.length) return null; return voices.find(v=>v.name===S.settings.voice) || voices.find(v=>/google/i.test(v.name)) || voices.find(v=>/milena|yuri|katya/i.test(v.name)) || voices[0]; }
let warnedVoice=false;
function speak(text, slow=false, onend){
  if(!("speechSynthesis" in window)){ onend&&onend(); return; }
  try{
    speechSynthesis.cancel();
    const u=new SpeechSynthesisUtterance(strip(text).replace(/[…/]/g," "));
    u.lang="ru-RU"; const v=getVoice(); if(v) u.voice=v;
    u.rate = slow ? Math.max(.45, S.settings.rate*.62) : S.settings.rate;
    if(onend){ u.onend=onend; u.onerror=onend; }
    speechSynthesis.speak(u);
    if(!voices.length && !warnedVoice){ warnedVoice=true; setTimeout(()=>{ loadVoices(); if(!voices.length) toast("No Russian voice on this device yet — see Profile → Settings."); },600); }
  }catch(e){ onend&&onend(); }
}
function speakThen(text, cb, pause=500){ let fired=false; const go=()=>{ if(fired) return; fired=true; clearTimeout(t); setTimeout(cb,pause); }; const t=setTimeout(go, 1500+strip(text).length*110); speak(text,false,go); }
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
let micState = SR ? "unknown" : "unsupported";
let speakPausedUntil = 0;
const canSpeak = () => !!SR && micState!=="blocked" && micState!=="unsupported" && S.settings.speak!==false && Date.now()>speakPausedUntil;
function listen(target, onDone, alts){
  if(!SR || micState==="unsupported"){ onDone({error:"Speech checking isn't available in this browser. Chrome on Android or a computer works best."}); return; }
  let rec; try{ rec=new SR(); }catch(e){ micState="unsupported"; onDone({error:"Speech checking isn't available in this browser."}); return; }
  rec.lang="ru-RU"; rec.interimResults=false; rec.maxAlternatives=5; rec.continuous=false;
  let done=false;
  rec.onresult=ev=>{ done=true; micState="ok";
    const altsOK=alts||[], heard=[...ev.results[0]].map(a=>a.transcript);
    const parts = target.includes("/") ? target.split("/").map(t=>t.trim()) : [target];
    let best=heard[0]||"", bs=-1;
    heard.forEach(a=>{ let s=Math.max(...parts.map(t=>sim(a,t))); if(altsOK.includes(a.replace(/[\s.,]/g,""))) s=1; if(s>bs){ bs=s; best=a; } });
    onDone({heard:best, score:Math.max(0,bs)}); };
  rec.onerror=ev=>{ done=true;
    if(["not-allowed","service-not-allowed","audio-capture"].includes(ev.error)){ micState="blocked"; onDone({error:"The microphone is blocked. Allow it in your browser settings, or turn speaking off in Profile → Settings.", blocked:true}); }
    else if(ev.error==="no-speech") onDone({error:"I didn't hear anything. Tap the mic and speak a little closer."});
    else if(ev.error==="network") onDone({error:"Speech checking needs an internet connection."});
    else onDone({error:"Speech check failed ("+ev.error+"). Try again."}); };
  rec.onend=()=>{ if(!done) onDone({error:"I didn't catch that. Tap the mic and try again."}); };
  try{ rec.start(); }catch(e){ micState="blocked"; onDone({error:"The microphone isn't available here.", blocked:true}); }
}
function wordDiff(target, heard){
  const parts = target.includes("/") ? [target.split("/")[0].trim()] : [target];
  const orig = strip(parts[0]).replace(/[!?.,…]/g,"").split(/\s+/).filter(Boolean);
  const hw = norm(heard).split(" ");
  return orig.map(w=>{ const ok=hw.some(h=>sim(h,w)>=.75); return `<span class="${ok?"w-ok":"w-no"}">${esc(w)}</span>`; }).join(" ");
}

/* ============================== COURSE ============================== */
const LINE_COLORS = [["#E4312B"],["#2DA84D"],["#1D64C8"],["#22A8E0"],["#8D5B2D"],["#F07E21"],["#8E4797"],["#F2B705",1],["#00A69A"],["#8FBF3A",1],["#E26AA3"],["#6C7A89"],["#B5483C"],["#3B4FB8"],["#0E8A6A"],["#C77D0A"]];
const WORD_SET = new Set(WORDS.map(w=>w[0]));
const idOf = (ru, isWord) => (isWord||WORD_SET.has(ru) ? "w:" : "p:") + ru;
const ALL = [];   // every learnable item
for(const [cat,list] of Object.entries(PHRASES)) list.forEach(p=>{ if(!ALL.some(x=>x.ru===p[0])) ALL.push({id:idOf(p[0]), ru:p[0], ph:p[1], en:p[2], note:p[3], cat}); });
WORDS.forEach(w=>{ if(!ALL.some(x=>x.ru===w[0])) ALL.push({id:"w:"+w[0], ru:w[0], ph:w[1], en:w[2], cat:"Word"}); });
const ITEM = Object.fromEntries(ALL.map(i=>[i.id,i]));
const byRu = ru => ALL.find(i=>i.ru===ru);
const lettersOf = w => new Set(strip(w).toLowerCase().replace(/[^а-яё]/g,""));
const readable = groups => { const a=new Set(LETTERS.filter(l=>groups.includes(l[8])).map(l=>l[1])); return WORDS.filter(w=>[...lettersOf(w[0])].every(c=>a.has(c))); };
const chunk = (a,n) => { const k=Math.ceil(a.length/n), size=Math.ceil(a.length/k), out=[]; for(let i=0;i<a.length;i+=size) out.push(a.slice(i,i+size)); return out; };

const UNITS = [
 {ru:"Алфави́т I", en:"Letters that look familiar", lessons:[{k:"letters",g:[1],t:"А К М О Т"},{k:"letters",g:[2],t:"В Е Н Р С У Х"},{k:"read",g:[1,2],t:"First words"}]},
 {ru:"Алфави́т II", en:"New shapes, familiar sounds", lessons:[{k:"letters",g:[3],part:0},{k:"letters",g:[3],part:1},{k:"read",g:[1,2,3],t:"Reading practice"}]},
 {ru:"Алфави́т III", en:"New sounds and the two signs", lessons:[{k:"letters",g:[4],part:0},{k:"letters",g:[4,5],part:1},{k:"read",g:[1,2,3,4,5],t:"Read anything"}]},
 {ru:"Зву́ки", en:"Sound like a native", lessons:[{k:"sounds",rules:[0,1]},{k:"sounds",rules:[2,3]},{k:"sounds",rules:[4,5]},{k:"sounds",rules:[6,7]}]},
 {ru:"Приве́т!", en:"Greetings", cat:"Greetings", stories:[0]},
 {ru:"Пожа́луйста", en:"Being polite", cat:"Politeness", stories:[9]},
 {ru:"О себе́", en:"Talking about yourself", cat:"About you", stories:[8]},
 {ru:"Чи́сла", en:"Numbers", cat:"Numbers", stories:[4]},
 {ru:"В го́роде", en:"Out and about", cat:"Out & about", stories:[1,3]},
 {ru:"Вре́мя", en:"Time words", cat:"Time", stories:[7]},
 {ru:"Где?", en:"Places and directions", cat:"Places", stories:[2,5]},
 {ru:"Вопро́сы", en:"Question words", cat:"Questions"},
 {ru:"Я, ты, он", en:"Pronouns", cat:"Pronouns"},
 {ru:"Ма́ленькие слова́", en:"Little words", cat:"Little words", stories:[6]},
 {ru:"Глаго́лы", en:"Essential verbs", cat:"Verbs"},
 {ru:"Дни неде́ли", en:"Days of the week", cat:"Days"}
];
// expand to stations
const STATIONS = [];
UNITS.forEach((u,ui)=>{
  u.color = LINE_COLORS[ui%LINE_COLORS.length][0]; u.dark = !!LINE_COLORS[ui%LINE_COLORS.length][1];
  u.st = [];
  const add = s => { s.ui=ui; s.id=`u${ui}-${u.st.length}`; s.idx=STATIONS.length; u.st.push(s); STATIONS.push(s); };
  if(u.lessons) u.lessons.forEach(l=>{
    if(l.k==="letters"){ let L=LETTERS.filter(x=>l.g.includes(x[8])); if(l.part!=null){ const g0=LETTERS.filter(x=>x[8]===l.g[0]); const h=Math.ceil(g0.length/2); L = l.part===0 ? g0.slice(0,h) : [...g0.slice(h), ...LETTERS.filter(x=>l.g.slice(1).includes(x[8]))]; }
      add({k:"letters", letters:L.map(x=>x[0]), title:l.t||L.map(x=>x[0]).join(" "), sub:`${L.length} letters`}); }
    else if(l.k==="read") add({k:"read", g:l.g, title:l.t, sub:"Reading"});
    else if(l.k==="sounds") add({k:"sounds", rules:l.rules, title:RULES[l.rules[0]].t.replace(/^\d+ · /,""), sub:"Pronunciation"});
  });
  if(u.cat){ const items=PHRASES[u.cat].map(p=>byRu(p[0])); chunk(items,6).forEach((c,ci)=>add({k:"vocab", items:c.map(i=>i.id), title:strip(c[0].ru).replace(/[!?.…]/g,""), sub:`${c.length} ${u.cat==="Numbers"?"numbers":"words & phrases"}`})); }
  (u.stories||[]).forEach(di=>add({k:"story", dlg:di, title:DIALOGUES[di].title, sub:"Story · "+DIALOGUES[di].en, story:true}));
});
const stDone = s => !!(S.lessons[s.id] && S.lessons[s.id].n);
function currentStation(){ return STATIONS.find(s=>!stDone(s)) || null; }
const unlocked = s => stDone(s) || s===currentStation() || S.jumped[s.id] || (s.idx>0 && stDone(STATIONS[s.idx-1]));

/* ============================== SRS ============================== */
const INTERVALS=[0,1,2,4,8,16,32,64];
function grade(id, g){
  if(!ITEM[id]) return;
  const r=S.srs[id]||{box:0,due:0,seen:0};
  if(g===0) r.box=0; else r.box=Math.min(INTERVALS.length-1, r.box+(g===2?2:1));
  r.due = dayNum()+(g===0?0:INTERVALS[r.box]); r.seen=(r.seen||0)+1; S.srs[id]=r;
}
const dueItems = () => { const t=dayNum(); return Object.entries(S.srs).filter(([id,r])=>ITEM[id] && r.due<=t).map(([id])=>ITEM[id]); };
const learnedCount = () => Object.values(S.srs).filter(r=>r.box>=2).length;
const seenIds = () => Object.keys(S.srs).filter(id=>ITEM[id]);
function mastered(U){ const e=(S.stats.letters||{})[U]; return S.known.includes(U) || (e && e[0]>=3 && e[0]/e[1]>=.75); }
