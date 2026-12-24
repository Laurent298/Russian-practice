/* Говори́ — the winter map: Trans-Siberian journey across Russia, painted in code */
"use strict";

const ROUTE = GEO.cities;               // 16 stops, one per unit
// label placement per stop: dx, dy in map units, text-align
const LABEL = [[-8,-14,"r"],[6,12,"l"],[4,14,"l"],[0,-16,"c"],[-9,-6,"r"],[9,4,"l"],[0,-16,"c"],[-9,10,"r"],[0,-16,"c"],[0,14,"c"],[-8,10,"r"],[2,-16,"c"],[4,14,"c"],[-8,-10,"r"],[9,-4,"l"],[9,6,"l"]];
let rngSeed=7; const rnd=()=>{ rngSeed=(rngSeed*16807)%2147483647; return (rngSeed-1)/2147483646; };

function catmull(pts, seg=10){
  const out=[]; for(let i=0;i<pts.length-1;i++){ const p0=pts[i-1]||pts[i], p1=pts[i], p2=pts[i+1], p3=pts[i+2]||p2;
    for(let s=0;s<seg;s++){ const t=s/seg, t2=t*t, t3=t2*t;
      out.push([.5*((2*p1[0])+(-p0[0]+p2[0])*t+(2*p0[0]-5*p1[0]+4*p2[0]-p3[0])*t2+(-p0[0]+3*p1[0]-3*p2[0]+p3[0])*t3),
                .5*((2*p1[1])+(-p0[1]+p2[1])*t+(2*p0[1]-5*p1[1]+4*p2[1]-p3[1])*t2+(-p0[1]+3*p1[1]-3*p2[1]+p3[1])*t3)]); } }
  out.push(pts[pts.length-1]); return out;
}
const ringPath = (ctx, rings, k) => { rings.forEach(r=>{ ctx.moveTo(r[0][0]*k, r[0][1]*k); for(let i=1;i<r.length;i++) ctx.lineTo(r[i][0]*k, r[i][1]*k); ctx.closePath(); }); };

function paintWorld(cv, k, reached){
  const W=GEO.W*k, H=GEO.H*k, dpr=Math.min(devicePixelRatio||1, 1.6);
  cv.width=Math.round(W*dpr); cv.height=Math.round(H*dpr); cv.style.width=W+"px"; cv.style.height=H+"px";
  const c=cv.getContext("2d"); c.setTransform(dpr,0,0,dpr,0,0); rngSeed=7;
  // night sky over the sea
  let g=c.createLinearGradient(0,0,0,H); g.addColorStop(0,"#050d1f"); g.addColorStop(.45,"#0a1a35"); g.addColorStop(1,"#0f2546"); c.fillStyle=g; c.fillRect(0,0,W,H);
  for(let i=0;i<420;i++){ const x=rnd()*W, y=rnd()*H*.55, r=rnd()*1.1+.2; c.globalAlpha=.25+rnd()*.6; c.fillStyle="#dfe9ff"; c.beginPath(); c.arc(x,y,r,0,7); c.fill(); }
  c.globalAlpha=1;
  // aurora curtains over the Arctic
  c.globalCompositeOperation="lighter";
  [[.08,.18,"#38f5b0",.9],[.34,.12,"#2fd6c8",.7],[.58,.2,"#7a6bff",.55],[.8,.1,"#3cf09a",.6]].forEach(([x0,y0,col,a],ri)=>{
    const len=W*.42, base=y0*H;
    for(let i=0;i<len;i+=2.2){ const x=x0*W+i, y=base+Math.sin(i/len*Math.PI*2+ri)*H*.05+Math.sin(i/37)*4, h=H*(.07+.06*Math.sin(i/len*Math.PI));
      const lg=c.createLinearGradient(0,y-h,0,y+h*.25); lg.addColorStop(0,"rgba(0,0,0,0)"); lg.addColorStop(.75,col); lg.addColorStop(1,"rgba(0,0,0,0)");
      c.globalAlpha=a*(.09+.1*Math.abs(Math.sin(i/13+ri))); c.strokeStyle=lg; c.lineWidth=2.4; c.beginPath(); c.moveTo(x,y-h); c.lineTo(x,y+h*.25); c.stroke(); } });
  c.globalCompositeOperation="source-over"; c.globalAlpha=1;
  // neighbouring land
  c.beginPath(); ringPath(c, GEO.land, k); c.fillStyle="#13233f"; c.fill(); c.strokeStyle="#1d3558"; c.lineWidth=1; c.stroke();
  // Russia: snow under moonlight
  const rp=new Path2D(); GEO.russia.forEach(r=>{ rp.moveTo(r[0][0]*k,r[0][1]*k); for(let i=1;i<r.length;i++) rp.lineTo(r[i][0]*k,r[i][1]*k); rp.closePath(); });
  c.save(); c.shadowColor="rgba(150,200,255,.55)"; c.shadowBlur=18*k/2; g=c.createLinearGradient(0,60*k,0,H); g.addColorStop(0,"#f4f8fd"); g.addColorStop(.55,"#d9e6f3"); g.addColorStop(1,"#b5c9df"); c.fillStyle=g; c.fill(rp); c.restore();
  c.save(); c.clip(rp);
  // soft relief shading from the south-east
  g=c.createRadialGradient(W*.72,H*.95,10,W*.72,H*.95,W*.6); g.addColorStop(0,"rgba(90,120,160,.28)"); g.addColorStop(1,"rgba(90,120,160,0)"); c.fillStyle=g; c.fillRect(0,0,W,H);
  // taiga: pines between the tundra and the steppe
  for(let i=0;i<5200;i++){ const x=rnd()*W, y=(250+rnd()*330)*k; const bandTop = 270*k + Math.sin(x/(W)*Math.PI)*(-60*k);
    if(y<bandTop || !c.isPointInPath(rp,x*dpr,y*dpr)) continue; const s=(1.6+rnd()*2.2)*k/2;
    c.fillStyle = rnd()<.5 ? "#3d5b78" : "#2e4a66"; c.beginPath(); c.moveTo(x,y-s*2.6); c.lineTo(x+s,y); c.lineTo(x-s,y); c.closePath(); c.fill();
    c.fillStyle="rgba(255,255,255,.75)"; c.beginPath(); c.moveTo(x,y-s*2.6); c.lineTo(x+s*.45,y-s*1.4); c.lineTo(x-s*.45,y-s*1.4); c.closePath(); c.fill(); }
  // mountains along the ridges
  GEO.ridges.forEach(rd=>{ const pts=catmull(rd,8); pts.forEach((p,i)=>{ if(i%2) return; const x=p[0]*k+(rnd()-.5)*5*k, y=p[1]*k+(rnd()-.5)*5*k, h=(5+rnd()*5)*k, w=h*.9;
    c.fillStyle="#8ea8c6"; c.beginPath(); c.moveTo(x,y-h); c.lineTo(x+w,y); c.lineTo(x,y); c.closePath(); c.fill();
    c.fillStyle="#ffffff"; c.beginPath(); c.moveTo(x,y-h); c.lineTo(x,y); c.lineTo(x-w,y); c.closePath(); c.fill(); }); });
  c.restore();
  // coast highlight
  c.strokeStyle="rgba(255,255,255,.9)"; c.lineWidth=1.2; c.stroke(rp);
  // frozen rivers and lakes
  c.strokeStyle="rgba(110,150,195,.75)"; c.lineWidth=Math.max(1,.75*k); c.lineCap="round"; c.lineJoin="round";
  GEO.rivers.forEach(r=>{ c.beginPath(); c.moveTo(r[0][0]*k,r[0][1]*k); for(let i=1;i<r.length;i++) c.lineTo(r[i][0]*k,r[i][1]*k); c.stroke(); });
  c.beginPath(); ringPath(c, GEO.lakes, k); c.fillStyle="#3c6e9e"; c.fill(); c.strokeStyle="#cfe3f5"; c.lineWidth=1; c.stroke();
  // the Trans-Siberian, drawn like a metro line
  const pts=ROUTE.map(p=>[p.x*k,p.y*k]), seg=12, curve=catmull(pts,seg);
  const line=(from,to,col,w)=>{ c.beginPath(); curve.slice(from,to+1).forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1])); c.strokeStyle=col; c.lineWidth=w; c.lineCap="round"; c.lineJoin="round"; c.stroke(); };
  line(0,curve.length-1,"rgba(5,13,31,.35)",12*k/2+4);
  line(0,curve.length-1,"#ffffff",8*k/2+3);
  line(0,curve.length-1,"#8496b0",4.5*k/2+1);
  if(reached>0) line(0,Math.min(curve.length-1,reached*seg),"#e4312b",5*k/2+1.5);
  // stations
  pts.forEach((p,i)=>{ const done=i<reached, r=(i===reached?7:5.5)*k/2+1;
    c.beginPath(); c.arc(p[0],p[1],r+2,0,7); c.fillStyle="#0b1a2e"; c.fill();
    c.beginPath(); c.arc(p[0],p[1],r,0,7); c.fillStyle="#ffffff"; c.fill();
    if(done){ c.beginPath(); c.arc(p[0],p[1],r*.5,0,7); c.fillStyle="#e4312b"; c.fill(); } });
  return {W,H,pts};
}

/* falling snow, drawn on a small canvas over the viewport */
function snowLayer(host, density=70){
  const cv=document.createElement("canvas"); cv.className="snow"; host.appendChild(cv);
  const c=cv.getContext("2d"); let W=0,H=0, raf=0, alive=true;
  const fit=()=>{ const dpr=Math.min(devicePixelRatio||1,1.5); W=host.clientWidth; H=host.clientHeight; cv.width=W*dpr; cv.height=H*dpr; c.setTransform(dpr,0,0,dpr,0,0); };
  fit(); const P=Array.from({length:density},()=>({x:Math.random()*W, y:Math.random()*H, r:Math.random()*1.8+.6, v:Math.random()*.6+.35, w:Math.random()*6.28}));
  const still=matchMedia("(prefers-reduced-motion: reduce)").matches;
  const tick=()=>{ if(!alive) return; c.clearRect(0,0,W,H); c.fillStyle="rgba(255,255,255,.85)";
    P.forEach(p=>{ if(!still){ p.y+=p.v; p.w+=.012; p.x+=Math.sin(p.w)*.35; if(p.y>H+4){ p.y=-4; p.x=Math.random()*W; } } c.globalAlpha=.35+p.r/3; c.beginPath(); c.arc(p.x,p.y,p.r,0,7); c.fill(); });
    c.globalAlpha=1; if(!still) raf=requestAnimationFrame(tick); };
  tick(); const ro=new ResizeObserver(fit); ro.observe(host);
  return ()=>{ alive=false; cancelAnimationFrame(raf); ro.disconnect(); cv.remove(); };
}

/* ---------- the Learn screen ---------- */
let stopSnow=null;
function vPath(el){
  if(stopSnow){ stopSnow(); stopSnow=null; }
  const cur=currentStation(), curUnit = cur ? cur.ui : UNITS.length-1;
  const reached = UNITS.findIndex(u=>!u.st.every(stDone)); const reachedIdx = reached<0 ? ROUTE.length : reached;
  el.classList.add("on-map");
  el.innerHTML=`<div class="world" id="world"><div class="map" id="map"><canvas id="mapcv" aria-hidden="true"></canvas></div></div>
    <div class="hud">${topbar()}<div class="trip"><b>Транссиб</b><span>${ROUTE[Math.min(reachedIdx,ROUTE.length-1)].km.toLocaleString("en")} of 9,289 km</span></div></div>
    <div class="nextcard" id="nextcard"></div>`;
  bindTop(el);
  const world=$("#world"), map=$("#map"), vh=world.clientHeight;
  const k=Math.max(2.25, (vh-40)/GEO.H*1.5);
  const {W,H,pts}=paintWorld($("#mapcv"), k, reachedIdx);
  map.style.width=W+"px"; map.style.height=H+"px";
  // stops: labels find free space beside their own station
  const placed=[], dots=pts.map(([x,y])=>({x:x-11,y:y-11,w:22,h:22})), hitsAny=(r)=>placed.concat(dots).some(o=>r.x<o.x+o.w+4 && r.x+r.w+4>o.x && r.y<o.y+o.h+4 && r.y+r.h+4>o.y);
  const near = (x,y)=>{ // also keep clear of the line between neighbouring stations
    return pts.some((p,i)=>{ const q=pts[i+1]; if(!q) return false; const vx=q[0]-p[0], vy=q[1]-p[1], L=vx*vx+vy*vy||1, t=Math.max(0,Math.min(1,((x-p[0])*vx+(y-p[1])*vy)/L)); return Math.hypot(x-(p[0]+t*vx),y-(p[1]+t*vy))<9; }); };
  const lineHit = r => [[r.x,r.y],[r.x+r.w,r.y],[r.x,r.y+r.h],[r.x+r.w,r.y+r.h],[r.x+r.w/2,r.y+r.h/2],[r.x+r.w/2,r.y],[r.x+r.w/2,r.y+r.h]].some(([x,y])=>near(x,y));
  ROUTE.forEach((p,i)=>{
    const u=UNITS[i], open=u.st.some(unlocked), done=u.st.every(stDone), isHere=i===curUnit;
    const b=document.createElement("button"); b.className=`stop ${open?"open":""} ${done?"done":""} ${isHere?"here":""}`;
    b.style.setProperty("--c",u.color);
    b.innerHTML=`<b>${esc(p.ru)}</b>${isHere||open?`<span>${esc(strip(u.ru))} · ${u.st.filter(stDone).length}/${u.st.length}</span>`:""}`;
    b.onclick=()=>citySheet(i); b.style.visibility="hidden"; map.appendChild(b);
    const w=b.offsetWidth, h=b.offsetHeight, [cx,cy]=pts[i], g=14;
    const cand=[[cx+g,cy-h/2],[cx-g-w,cy-h/2],[cx-w/2,cy-g-h],[cx-w/2,cy+g],[cx+g,cy-h-4],[cx-g-w,cy+4],[cx+g,cy+4],[cx-g-w,cy-h-4],[cx+g+18,cy-h/2],[cx-g-18-w,cy-h/2],[cx-w/2,cy-g-h-18],[cx-w/2,cy+g+18]];
    let best=null, bestScore=1e9;
    cand.forEach(([x,y],ci)=>{ const r={x,y,w,h}; const sc=(hitsAny(r)?100:0)+(lineHit(r)?10:0)+ci*.1; if(sc<bestScore){ bestScore=sc; best=r; } });
    placed.push(best); b.style.left=best.x+"px"; b.style.top=best.y+"px"; b.style.visibility="";
    const hit=document.createElement("button"); hit.className="hit"; hit.style.left=cx+"px"; hit.style.top=cy+"px"; hit.setAttribute("aria-label",p.en); hit.onclick=()=>citySheet(i); map.appendChild(hit);
  });
  // the train waits at the current stop
  const here=pts[Math.min(curUnit,pts.length-1)];
  const tr=document.createElement("div"); tr.className="train"; tr.style.left=here[0]+"px"; tr.style.top=here[1]+"px";
  tr.innerHTML=`<span class="pulse"></span><svg viewBox="0 0 40 40" aria-hidden="true"><rect x="7" y="5" width="26" height="26" rx="7" fill="#e4312b"/><rect x="11" y="9" width="18" height="9" rx="2" fill="#cfe6ff"/><circle cx="14" cy="24" r="2.4" fill="#fff4c2"/><circle cx="26" cy="24" r="2.4" fill="#fff4c2"/><path d="M11 31l-3 5M29 31l3 5" stroke="#0b1a2e" stroke-width="2.5" stroke-linecap="round"/></svg>`;
  map.appendChild(tr);
  // centre the view on the train
  requestAnimationFrame(()=>{ world.scrollLeft=Math.max(0,here[0]-world.clientWidth*.42); world.scrollTop=Math.max(0,here[1]-world.clientHeight*.5); });
  stopSnow=snowLayer($("#screen"), 60);
  // next stop card
  const nc=$("#nextcard");
  if(cur){ const u=UNITS[cur.ui];
    nc.innerHTML=`<div class="nc-in" style="--c:${u.color}"><div class="nc-t"><span>${cur.story?"Next scene":"Next lesson"} · ${esc(ROUTE[cur.ui].ru)}</span><b class="ru">${esc(strip(cur.title))}</b></div><button class="btn sm go" id="ncgo">${cur.story?"Enter scene":"Start"}</button></div>`;
    $("#ncgo").onclick=()=>start(cur);
  } else nc.innerHTML=`<div class="nc-in"><div class="nc-t"><span>Владивосток</span><b>You crossed Russia. Keep reviewing to stay sharp.</b></div></div>`;
}
function citySheet(i){
  const u=UNITS[i], p=ROUTE[i], open=u.st.some(unlocked);
  sheet(`<div class="city-head" style="--c:${u.color}"><div class="badge ${u.dark?"dark":""}">${i+1}</div><div><h2>${esc(p.ru)}</h2><p class="muted" style="margin:0">${esc(p.en)} · ${p.km.toLocaleString("en")} km from Moscow</p></div></div>
    <p style="margin:12px 0 4px"><b>${esc(strip(u.ru))}</b> <span class="muted">— ${esc(u.en)}</span></p>
    <div class="line" style="--c:${u.color};margin-top:8px">${u.st.map(s=>{ const d=stDone(s), isCur=s===currentStation(), lock=!unlocked(s), n=(S.lessons[s.id]||{}).n||0, stars=(S.lessons[s.id]||{}).stars;
      return `<button class="st ${d?"done":""} ${isCur?"cur":""} ${lock?"lock":""} ${s.story?"story":""}" data-s="${s.idx}"><span class="node">${d&&!isCur?IC.check:""}</span>
        <span class="lbl"><span class="t ru">${esc(strip(s.title))}</span><span class="s">${esc(s.sub)}</span>${d?`<span class="crowns">${[1,2,3].map(q=>`<i class="${(s.story?(stars||0):n)>=q?"on":""}"></i>`).join("")}</span>`:""}</span>
        ${isCur?`<span class="go ${u.dark?"dark":""}">${s.story?"Enter":"Start"}</span>`:""}</button>`; }).join("")}</div>
    ${open?"":`<p class="small muted" style="margin:10px 0 0">The train hasn't reached ${esc(p.en)} yet. Tap a stop to jump ahead.</p>`}`,
  sh=>$$(".st",sh).forEach(b=>b.onclick=()=>{ closeSheet(); openStation(STATIONS[+b.dataset.s]); }));
}
