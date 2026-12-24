/* Говори́ — dialogue scenes: painted settings, characters, and talking with your voice */
"use strict";

/* ---------- cast & settings ---------- */
const CAST = {
  inessa:  {name:"Ине́сса", skin:"#f1cdb4", hair:"#3a2418", style:"long", coat:"#efe3d0", accent:"#c8342c", scarf:"#c8342c", lips:"#b9473f"},
  dmitri:  {name:"Дми́трий", skin:"#e8c2a4", hair:"#5a3b22", style:"short", coat:"#f6f6f2", vest:"#1d2433", apron:true},
  artyom:  {name:"Артём", skin:"#dcb08e", hair:"#1f1a17", style:"slick", coat:"#f3efe6", vest:"#5b1820", bow:"#1b1b1b"},
  galina:  {name:"Гали́на Петро́вна", skin:"#efc6a8", hair:"#c9c2b8", style:"bun", coat:"#2f5d4a", hat:"platok", hatCol:"#b5302a", hatDot:"#f2c14e", old:true},
  mikhail: {name:"Михаи́л", skin:"#d9a888", hair:"#2c2420", style:"short", coat:"#3a2a22", hat:"cap", hatCol:"#2b2f38", stubble:true},
  olga:    {name:"О́льга", skin:"#f3d2bb", hair:"#d9b36c", style:"bun", coat:"#1f3354", badge:true, lips:"#b5545a"},
  andrei:  {name:"Андре́й", skin:"#e6bc9c", hair:"#6b4a2e", style:"short", coat:"#5b6b7d", glasses:true, beard:"#6b4a2e"},
  sergei:  {name:"Серге́й", skin:"#e3b797", hair:"#3b2c22", style:"short", coat:"#2a3445", hat:"ushanka", hatCol:"#5a4433", scarf:"#7b8fa6"},
  tamara:  {name:"Тама́ра", skin:"#f0c9ad", hair:"#7a3b1e", style:"long", coat:"#6f2f3f", hat:"beanie", hatCol:"#e9e2d6", scarf:"#e9e2d6", lips:"#a8474a"}
};
const SCENES = [ // index = dialogue index in data.js
  {bg:"train",      who:"inessa",  place:"Train compartment · Perm",           intro:"A compartment on the Trans-Siberian. Your neighbour smiles at you."},
  {bg:"cafe",       who:"dmitri",  place:"Café · Novosibirsk",    intro:"A warm café, snow at the window."},
  {bg:"street",     who:"sergei",  place:"Street · Irkutsk",       intro:"Evening in Irkutsk. You need the metro."},
  {bg:"restaurant", who:"artyom",  place:"Restaurant · Novosibirsk", intro:"Dinner for two. The waiter comes over."},
  {bg:"platform",   who:"galina",  place:"Station platform · Omsk",          intro:"A twenty-minute stop. A babushka sells apples on the platform."},
  {bg:"taxi",       who:"mikhail", place:"Taxi · Irkutsk",         intro:"A taxi at night. Your flight leaves at six."},
  {bg:"hotel",      who:"olga",    place:"Hotel · Birobidzhan",intro:"Late check-in at a small hotel."},
  {bg:"phone",      who:"inessa",  place:"Phone call · Krasnoyarsk",   intro:"You call Inessa from Krasnoyarsk."},
  {bg:"dining",     who:"andrei",  place:"Dining car · Tyumen",intro:"The dining car. The man opposite asks what you do."},
  {bg:"street2",    who:"tamara",  place:"Street · Yekaterinburg",  intro:"A woman stops you on the street."}
];

/* ---------- painting helpers ---------- */
const P = {
  rr(c,x,y,w,h,r){ c.beginPath(); c.roundRect ? c.roundRect(x,y,w,h,r) : c.rect(x,y,w,h); },
  lg(c,x0,y0,x1,y1,stops){ const g=c.createLinearGradient(x0,y0,x1,y1); stops.forEach(([o,col])=>g.addColorStop(o,col)); return g; },
  rg(c,x,y,r0,r1,stops){ const g=c.createRadialGradient(x,y,r0,x,y,r1); stops.forEach(([o,col])=>g.addColorStop(o,col)); return g; },
  glow(c,x,y,r,col,a=1){ c.save(); c.globalAlpha=a; c.fillStyle=P.rg(c,x,y,0,r,[[0,col],[1,"rgba(0,0,0,0)"]]); c.fillRect(x-r,y-r,r*2,r*2); c.restore(); },
  shade(hex,f){ const n=parseInt(hex.slice(1),16); let r=n>>16,g=(n>>8)&255,b=n&255; const t=f<0?0:255, p=Math.abs(f); r=Math.round((t-r)*p+r); g=Math.round((t-g)*p+g); b=Math.round((t-b)*p+b); return `rgb(${r},${g},${b})`; },
  pine(c,x,y,h,col,snow=true){ c.fillStyle=col; for(let i=0;i<3;i++){ const w=h*(.42-i*.09), yy=y-h*(i*.28); c.beginPath(); c.moveTo(x,yy-h*.46); c.lineTo(x+w,yy); c.lineTo(x-w,yy); c.closePath(); c.fill(); if(snow){ c.fillStyle="rgba(255,255,255,.85)"; c.beginPath(); c.moveTo(x,yy-h*.46); c.lineTo(x+w*.4,yy-h*.26); c.lineTo(x-w*.4,yy-h*.26); c.closePath(); c.fill(); c.fillStyle=col; } } },
  flakes(c,w,h,t,n=40,seed=1,a=.8){ c.fillStyle="#fff"; for(let i=0;i<n;i++){ const s=(i*9301+seed*49297)%233280/233280, s2=(i*4973+seed*1213)%997/997; const x=(s*w+Math.sin(t*.8+i)*12)%w, y=((s2*h)+t*(18+s*22))%h, r=.8+s*1.8; c.globalAlpha=a*(.4+s*.6); c.beginPath(); c.arc(x,y,r,0,7); c.fill(); } c.globalAlpha=1; }
};

/* the night landscape seen from a moving train */
function trainWindow(c,x,y,w,h,t,day=false){
  c.save(); P.rr(c,x,y,w,h,14); c.clip();
  c.fillStyle=P.lg(c,0,y,0,y+h, day?[[0,"#9fb8d3"],[1,"#e9eef4"]]:[[0,"#071228"],[.6,"#17305a"],[1,"#2e4f7c"]]); c.fillRect(x,y,w,h);
  if(!day){ P.glow(c,x+w*.78,y+h*.22,h*.22,"rgba(255,250,225,.5)"); c.fillStyle="#fffbe8"; c.beginPath(); c.arc(x+w*.78,y+h*.22,h*.06,0,7); c.fill(); }
  // far hills
  c.fillStyle=day?"#c9d6e3":"#3a5a84"; c.beginPath(); c.moveTo(x,y+h*.72); for(let i=0;i<=20;i++){ const xx=x+i*w/20; c.lineTo(xx, y+h*(.6+.06*Math.sin(i*1.3+2))); } c.lineTo(x+w,y+h); c.lineTo(x,y+h); c.fill();
  // three layers of forest moving past
  [[.78,.16,day?"#7d93a8":"#244266",14],[.86,.24,day?"#566e85":"#17304f",34],[.98,.36,day?"#2f4459":"#0d2037",80]].forEach(([gy,th,col,sp],L)=>{
    const step=w*(.07+L*.03), off=(t*sp)%step;
    for(let xx=x-step-off+step; xx<x+w+step; xx+=step){ const j=Math.sin(xx*.37+L)*.25+1; P.pine(c, xx, y+h*gy, h*th*j, col, true); } });
  c.fillStyle=day?"#f2f5f8":"#c9d8ea"; c.fillRect(x,y+h*.95,w,h*.05);
  P.flakes(c,w,h,t,30,3,.9);
  // glass reflection
  c.fillStyle="rgba(255,255,255,.06)"; c.beginPath(); c.moveTo(x+w*.1,y); c.lineTo(x+w*.32,y); c.lineTo(x+w*.12,y+h); c.lineTo(x-w*.1,y+h); c.fill();
  c.restore();
}

const BG = {
  train(c,w,h,t){
    c.fillStyle=P.lg(c,0,0,0,h,[[0,"#4a2f22"],[1,"#2a1a13"]]); c.fillRect(0,0,w,h);
    for(let i=0;i<w;i+=w/9){ c.fillStyle="rgba(0,0,0,.12)"; c.fillRect(i,0,2,h); }
    const wx=w*.16, wy=h*.09, ww=w*.68, wh=h*.45;
    c.fillStyle="#8a5a3a"; P.rr(c,wx-10,wy-10,ww+20,wh+20,18); c.fill();
    trainWindow(c,wx,wy,ww,wh,t);
    // curtains
    [[wx-14,1],[wx+ww+14,-1]].forEach(([cx,d])=>{ c.fillStyle=P.lg(c,cx,0,cx+d*w*.13,0,[[0,"#7e1d26"],[.5,"#a32a33"],[1,"#6c1720"]]); c.beginPath(); c.moveTo(cx,wy-16); c.lineTo(cx+d*w*.13,wy-16); c.quadraticCurveTo(cx+d*w*.06,wy+wh*.5,cx+d*w*.1,wy+wh+16); c.lineTo(cx,wy+wh+16); c.fill(); });
    c.fillStyle="#c2952d"; c.fillRect(wx-20,wy-20,ww+40,6);
    P.glow(c,w*.5,0,w*.5,"rgba(255,196,110,.35)");
    // seat behind the passenger
    c.fillStyle=P.lg(c,0,h*.5,0,h,[[0,"#8d2430"],[1,"#5d141d"]]); P.rr(c,w*.08,h*.55,w*.84,h*.5,26); c.fill();
  },
  trainFront(c,w,h,t){
    // table with a glass of tea in a metal holder
    c.fillStyle="#f3efe6"; P.rr(c,w*.04,h*.84,w*.92,h*.2,10); c.fill(); c.fillStyle="#d9d2c4"; c.fillRect(w*.04,h*.84,w*.92,5);
    const gx=w*.8, gy=h*.84;
    c.fillStyle="rgba(176,92,30,.85)"; P.rr(c,gx-12,gy-50,24,44,4); c.fill();
    c.strokeStyle="#c9ccd3"; c.lineWidth=3; c.strokeRect(gx-14,gy-34,28,30); c.beginPath(); c.arc(gx+18,gy-20,8,-1.4,1.4); c.stroke();
    c.fillStyle="#b9bec7"; c.fillRect(gx-16,gy-6,32,6);
    c.strokeStyle="rgba(255,255,255,.35)"; c.lineWidth=2; for(let i=0;i<2;i++){ c.beginPath(); const s=Math.sin(t*1.5+i)*4; c.moveTo(gx-4+i*8,gy-54); c.bezierCurveTo(gx+6+s,gy-66,gx-8-s,gy-76,gx+2+i*4,gy-90); c.stroke(); }
  },
  dining(c,w,h,t){
    c.fillStyle=P.lg(c,0,0,0,h,[[0,"#3b2a20"],[1,"#20160f"]]); c.fillRect(0,0,w,h);
    const wx=w*.1, wy=h*.08, ww=w*.8, wh=h*.42; c.fillStyle="#9b6a3f"; P.rr(c,wx-8,wy-8,ww+16,wh+16,16); c.fill(); trainWindow(c,wx,wy,ww,wh,t);
    for(const lx of [w*.18,w*.82]){ c.fillStyle="#d8b45a"; c.fillRect(lx-2,wy+wh+8,4,26); P.glow(c,lx,wy+wh+6,60,"rgba(255,206,120,.6)"); c.fillStyle="#fff1cc"; P.rr(c,lx-12,wy+wh-6,24,16,8); c.fill(); }
    c.fillStyle="#6c4630"; c.fillRect(0,h*.58,w,h*.42);
  },
  diningFront(c,w,h){ c.fillStyle="#ffffff"; P.rr(c,w*.02,h*.83,w*.96,h*.22,8); c.fill(); c.fillStyle="#e7e2d8"; c.fillRect(w*.02,h*.83,w*.96,4);
    c.fillStyle="#c6312b"; c.beginPath(); c.ellipse(w*.24,h*.88,18,6,0,0,7); c.fill(); c.fillStyle="#f2efe8"; c.beginPath(); c.ellipse(w*.76,h*.9,26,8,0,0,7); c.fill(); },
  cafe(c,w,h,t){
    c.fillStyle=P.lg(c,0,0,0,h,[[0,"#3a2a24"],[1,"#24181a"]]); c.fillRect(0,0,w,h);
    // window with the snowy street
    const wx=w*.06, wy=h*.08, ww=w*.38, wh=h*.5;
    c.save(); P.rr(c,wx,wy,ww,wh,10); c.clip(); c.fillStyle=P.lg(c,0,wy,0,wy+wh,[[0,"#0c1c38"],[1,"#2b4a74"]]); c.fillRect(wx,wy,ww,wh);
    c.fillStyle="#15284a"; for(let i=0;i<4;i++){ c.fillRect(wx+i*ww/4+6,wy+wh*.35-(i%2)*14,ww/4-10,wh); } c.fillStyle="#ffd27a"; for(let i=0;i<14;i++){ c.globalAlpha=.75; c.fillRect(wx+10+(i*37)%ww*.9,wy+wh*.45+((i*23)%40),5,7); } c.globalAlpha=1;
    c.fillStyle="#e9f0f7"; c.fillRect(wx,wy+wh*.88,ww,wh*.12); P.flakes(c,ww+wx,wh+wy,t,26,5,.9); c.restore();
    c.strokeStyle="#6b4a35"; c.lineWidth=8; P.rr(c,wx,wy,ww,wh,10); c.stroke(); c.lineWidth=4; c.beginPath(); c.moveTo(wx+ww/2,wy); c.lineTo(wx+ww/2,wy+wh); c.stroke();
    // shelves and cups
    for(let s=0;s<2;s++){ const sy=h*(.2+s*.18); c.fillStyle="#5b3d2c"; c.fillRect(w*.52,sy,w*.42,6); for(let i=0;i<5;i++){ c.fillStyle=["#e9e1d3","#b5302a","#2f5d8a","#e9e1d3","#d39a3a"][(i+s)%5]; P.rr(c,w*.55+i*w*.075,sy-22,w*.05,22,4); c.fill(); } }
    for(const lx of [w*.3,w*.7]){ c.strokeStyle="#1a1210"; c.lineWidth=2; c.beginPath(); c.moveTo(lx,0); c.lineTo(lx,h*.12); c.stroke(); c.fillStyle="#d9a441"; c.beginPath(); c.moveTo(lx-20,h*.16); c.lineTo(lx+20,h*.16); c.lineTo(lx+10,h*.11); c.lineTo(lx-10,h*.11); c.fill(); P.glow(c,lx,h*.2,110,"rgba(255,200,110,.5)"); }
  },
  counter(c,w,h){ c.fillStyle=P.lg(c,0,h*.8,0,h,[[0,"#7a5038"],[1,"#4c3022"]]); c.fillRect(0,h*.8,w,h*.2); c.fillStyle="#a06e4c"; c.fillRect(0,h*.8,w,8);
    c.fillStyle="#f4efe6"; P.rr(c,w*.12,h*.8-26,30,26,5); c.fill(); c.strokeStyle="#f4efe6"; c.lineWidth=4; c.beginPath(); c.arc(w*.12+34,h*.8-14,8,-1.4,1.4); c.stroke(); },
  restaurant(c,w,h,t){
    c.fillStyle=P.lg(c,0,0,0,h,[[0,"#4a1219"],[1,"#250a0e"]]); c.fillRect(0,0,w,h);
    for(let i=0;i<w;i+=26){ c.fillStyle="rgba(255,255,255,.03)"; c.fillRect(i,0,12,h*.7); }
    c.strokeStyle="#c9a24a"; c.lineWidth=3; [[w*.1,h*.12],[w*.66,h*.14]].forEach(([x,y])=>{ c.strokeRect(x,y,w*.24,h*.22); c.fillStyle="rgba(201,162,74,.12)"; c.fillRect(x,y,w*.24,h*.22); });
    // chandelier
    c.strokeStyle="#c9a24a"; c.lineWidth=2; c.beginPath(); c.moveTo(w*.5,0); c.lineTo(w*.5,h*.1); c.stroke(); for(let i=-2;i<=2;i++){ c.fillStyle="#ffe9b0"; c.beginPath(); c.arc(w*.5+i*18,h*.12+Math.abs(i)*4,4,0,7); c.fill(); } P.glow(c,w*.5,h*.12,150,"rgba(255,210,130,.45)");
  },
  table(c,w,h,t){ c.fillStyle="#f6f1e7"; P.rr(c,-10,h*.82,w+20,h*.25,6); c.fill(); c.fillStyle="#e2d9c8"; c.fillRect(0,h*.82,w,4);
    const cx=w*.2; c.fillStyle="#f2ead8"; c.fillRect(cx-5,h*.82-34,10,34); const f=Math.sin(t*9)*1.5; c.fillStyle="#ffcf6a"; c.beginPath(); c.ellipse(cx,h*.82-42+f*.3,4,8,0,0,7); c.fill(); P.glow(c,cx,h*.82-40,60,"rgba(255,200,100,.55)");
    c.fillStyle="rgba(150,20,40,.8)"; c.beginPath(); c.moveTo(w*.78,h*.82-40); c.lineTo(w*.84,h*.82-40); c.lineTo(w*.81,h*.82-18); c.fill(); c.fillRect(w*.807,h*.82-18,3,18); },
  street(c,w,h,t,warm=true){
    c.fillStyle=P.lg(c,0,0,0,h,[[0,"#06112a"],[1,"#1d3963"]]); c.fillRect(0,0,w,h);
    // onion domes on the skyline
    c.fillStyle="#0f2142"; c.fillRect(w*.55,h*.3,w*.3,h*.5); [[w*.62,h*.3,22],[w*.75,h*.26,28],[w*.84,h*.31,18]].forEach(([x,y,r])=>{ c.beginPath(); c.moveTo(x-r,y); c.quadraticCurveTo(x-r*1.1,y-r*1.1,x,y-r*2); c.quadraticCurveTo(x+r*1.1,y-r*1.1,x+r,y); c.fill(); c.fillRect(x-r,y,r*2,h*.2); c.fillStyle="#d8b45a"; c.fillRect(x-1,y-r*2-12,2,12); c.fillStyle="#0f2142"; });
    // buildings with lit windows
    [[0,.22,.32],[.28,.36,.24],[.82,.28,.3]].forEach(([x,y,wd],b)=>{ c.fillStyle=b%2?"#132a50":"#183461"; c.fillRect(w*x,h*y,w*wd,h); for(let i=0;i<5;i++) for(let j=0;j<6;j++){ if(((i*7+j*3+b)%5)<2) continue; c.fillStyle="#ffcf7a"; c.globalAlpha=.85; c.fillRect(w*x+10+i*w*wd/5.2,h*y+14+j*22,8,11); } c.globalAlpha=1; });
    // street lamp
    const lx=w*.1; c.fillStyle="#0b1426"; c.fillRect(lx-3,h*.25,6,h*.6); c.fillRect(lx-3,h*.25,34,5); c.fillStyle="#fff0c6"; P.rr(c,lx+22,h*.25,18,14,4); c.fill(); P.glow(c,lx+31,h*.28,130,"rgba(255,214,140,.5)");
    c.fillStyle="#dfe9f4"; c.beginPath(); c.moveTo(0,h*.82); c.quadraticCurveTo(w*.5,h*.78,w,h*.83); c.lineTo(w,h); c.lineTo(0,h); c.fill();
    P.flakes(c,w,h,t,60,9,.95);
  },
  street2(c,w,h,t){ BG.street(c,w,h,t); c.fillStyle="rgba(255,190,120,.08)"; c.fillRect(0,0,w,h); },
  platform(c,w,h,t){
    c.fillStyle=P.lg(c,0,0,0,h,[[0,"#081330"],[1,"#1b3561"]]); c.fillRect(0,0,w,h);
    // the train waiting at the platform
    c.fillStyle="#24513f"; c.fillRect(-10,h*.2,w+20,h*.42); c.fillStyle="#d7c27a"; c.fillRect(-10,h*.47,w+20,5); c.fillStyle="#1a3b2e"; c.fillRect(-10,h*.58,w+20,h*.05);
    for(let i=0;i<5;i++){ const x=i*w*.23+10; c.fillStyle="#ffd98f"; P.rr(c,x,h*.26,w*.15,h*.14,6); c.fill(); c.fillStyle="rgba(120,60,20,.35)"; c.fillRect(x,h*.26,w*.15,h*.04); }
    c.fillStyle="#f3f6fa"; c.fillRect(-10,h*.18,w+20,h*.03);
    // lamp posts
    for(const lx of [w*.2,w*.84]){ c.fillStyle="#0b1426"; c.fillRect(lx-2,h*.05,4,h*.6); P.glow(c,lx,h*.07,90,"rgba(255,220,150,.55)"); c.fillStyle="#fff3d6"; c.beginPath(); c.arc(lx,h*.07,6,0,7); c.fill(); }
    c.fillStyle="#9fb1c7"; c.fillRect(0,h*.62,w,h*.4); c.fillStyle="#dfe8f2"; c.fillRect(0,h*.62,w,h*.03);
    P.flakes(c,w,h,t,55,4,.95);
  },
  stall(c,w,h){ c.fillStyle="#6b4a30"; c.fillRect(w*.06,h*.8,w*.88,h*.22); c.fillStyle="#8a6040"; c.fillRect(w*.06,h*.8,w*.88,7);
    for(let i=0;i<9;i++){ const x=w*.14+i*22+(i%2)*6, y=h*.8-10-(i%3)*8; c.fillStyle=i%3?"#c9302c":"#8cbf3a"; c.beginPath(); c.arc(x,y,10,0,7); c.fill(); c.fillStyle="rgba(255,255,255,.35)"; c.beginPath(); c.arc(x-3,y-3,3,0,7); c.fill(); }
    c.fillStyle="#d79a4c"; for(let i=0;i<4;i++){ c.beginPath(); c.ellipse(w*.68+i*20,h*.8-9,12,7,0,0,7); c.fill(); }
    c.fillStyle="#f4ecd6"; P.rr(c,w*.62,h*.8+16,70,26,4); c.fill(); c.fillStyle="#1d2433"; c.font=`700 13px Onest, sans-serif`; c.fillText("100 ₽/кг",w*.62+8,h*.8+34); },
  taxi(c,w,h,t){
    c.fillStyle="#0a0f1c"; c.fillRect(0,0,w,h);
    // windscreen with city lights
    c.save(); P.rr(c,w*.05,h*.05,w*.9,h*.48,26); c.clip(); c.fillStyle=P.lg(c,0,0,0,h*.55,[[0,"#0b1733"],[1,"#2a3f6a"]]); c.fillRect(0,0,w,h);
    for(let i=0;i<26;i++){ const s=(i*7919)%101/101, x=((s*w*1.4)-(t*40*(.5+s)))%(w*1.4); const xx=x<0?x+w*1.4:x; c.globalAlpha=.35+.4*s; c.fillStyle=["#ffcf6a","#ff6b5e","#9fd4ff","#ffe7a8"][i%4]; c.beginPath(); c.arc(xx-w*.2,h*(.25+s*.22),6+s*16,0,7); c.fill(); }
    c.globalAlpha=1; P.flakes(c,w,h*.55,t*1.6,40,7,.8); c.restore();
    c.fillStyle="#141a28"; c.fillRect(w*.47,h*.05,w*.06,h*.08); c.fillStyle="#232c40"; P.rr(c,w*.4,h*.1,w*.2,h*.05,6); c.fill();
    // headrest behind the driver
    c.fillStyle="#1c2232"; P.rr(c,w*.18,h*.5,w*.64,h*.6,40); c.fill();
  },
  dash(c,w,h){ c.fillStyle=P.lg(c,0,h*.82,0,h,[[0,"#1f2738"],[1,"#0d1220"]]); c.beginPath(); c.moveTo(0,h*.86); c.quadraticCurveTo(w*.5,h*.8,w,h*.86); c.lineTo(w,h); c.lineTo(0,h); c.fill();
    c.fillStyle="#7dd3ff"; c.globalAlpha=.8; c.fillRect(w*.42,h*.9,w*.16,4); c.globalAlpha=1; c.fillStyle="#f2b705"; c.font="700 12px Onest, sans-serif"; c.fillText("ТАКСИ",w*.45,h*.95); },
  hotel(c,w,h,t){
    c.fillStyle=P.lg(c,0,0,0,h,[[0,"#2b3448"],[1,"#1a2030"]]); c.fillRect(0,0,w,h);
    for(let i=0;i<w;i+=w/6){ c.fillStyle="rgba(255,255,255,.04)"; c.fillRect(i+4,h*.06,w/6-8,h*.7); }
    // key rack
    c.fillStyle="#5a3b28"; c.fillRect(w*.58,h*.12,w*.34,h*.28); for(let i=0;i<4;i++) for(let j=0;j<3;j++){ c.fillStyle="#d8b45a"; c.beginPath(); c.arc(w*.62+i*w*.075,h*.18+j*h*.08,3.5,0,7); c.fill(); c.fillRect(w*.62+i*w*.075-1,h*.18+j*h*.08,2,12); }
    // clock
    c.fillStyle="#f2eee4"; c.beginPath(); c.arc(w*.2,h*.2,24,0,7); c.fill(); c.strokeStyle="#1a2030"; c.lineWidth=2.5; c.beginPath(); c.moveTo(w*.2,h*.2); c.lineTo(w*.2,h*.2-15); c.moveTo(w*.2,h*.2); c.lineTo(w*.2+11,h*.2+4); c.stroke();
    P.glow(c,w*.12,h*.55,120,"rgba(255,200,120,.35)");
    c.fillStyle="#2e6b45"; for(let i=0;i<5;i++){ c.beginPath(); c.ellipse(w*.08+Math.sin(i)*10,h*.55-i*16,8,18,i*.6-1.2,0,7); c.fill(); }
  },
  desk(c,w,h){ c.fillStyle=P.lg(c,0,h*.8,0,h,[[0,"#6a4630"],[1,"#3d281b"]]); c.fillRect(0,h*.8,w,h*.2); c.fillStyle="#c9a24a"; c.fillRect(0,h*.8,w,5);
    c.fillStyle="#c9a24a"; c.beginPath(); c.arc(w*.82,h*.8-6,12,Math.PI,0); c.fill(); c.fillRect(w*.82-14,h*.8-6,28,4); c.fillRect(w*.82-1,h*.8-24,2,6); },
  phone(c,w,h,t){
    c.fillStyle=P.lg(c,0,0,0,h,[[0,"#3a2d33"],[1,"#1d1720"]]); c.fillRect(0,0,w,h);
    const wx=w*.5, wy=h*.06, ww=w*.44, wh=h*.56; c.save(); P.rr(c,wx,wy,ww,wh,8); c.clip(); c.fillStyle=P.lg(c,0,wy,0,wy+wh,[[0,"#08132c"],[1,"#284673"]]); c.fillRect(wx,wy,ww,wh);
    for(let i=0;i<6;i++){ c.fillStyle="#0f2142"; c.fillRect(wx+i*ww/6,wy+wh*(.45+(i%3)*.08),ww/6-4,wh); } c.fillStyle="#ffcf7a"; for(let i=0;i<18;i++){ c.globalAlpha=.8; c.fillRect(wx+6+(i*29)%ww,wy+wh*.55+((i*17)%50),4,6); } c.globalAlpha=1;
    P.flakes(c,ww+wx,wh+wy,t,24,2,.9); c.restore(); c.strokeStyle="#e9e1d3"; c.lineWidth=7; P.rr(c,wx,wy,ww,wh,8); c.stroke();
    c.fillStyle="#e9d6b0"; c.beginPath(); c.moveTo(w*.12,h*.12); c.lineTo(w*.28,h*.12); c.lineTo(w*.32,h*.24); c.lineTo(w*.08,h*.24); c.fill(); c.fillStyle="#3b2a22"; c.fillRect(w*.195,h*.24,6,h*.3); P.glow(c,w*.2,h*.26,140,"rgba(255,206,130,.5)");
    c.fillStyle="#5b3a2c"; c.fillRect(0,h*.74,w,h*.3);
  }
};
const FRONT = {train:"trainFront", dining:"diningFront", cafe:"counter", restaurant:"table", platform:"stall", taxi:"dash", hotel:"desk"};

/* ---------- characters ---------- */
function drawPerson(c, p, cx, by, s, st){
  // cx: centre x, by: bottom y of the bust, s: scale (1 ≈ 200px wide), st: {t, talk, blink}
  const S=(x,y)=>[cx+(x-100)*s, by+(y-260)*s], m=(f)=>f*s;
  c.save();
  const breath=Math.sin(st.t*1.6)*1.2*s;
  // back hair
  c.fillStyle=p.hair;
  if(p.style==="long" && p.hat!=="platok"){ const [x,y]=S(100,110); c.beginPath(); c.ellipse(x,y+breath*.3,m(52),m(78),0,0,7); c.fill(); }
  // body
  const [bx,byy]=S(100,175);
  c.fillStyle=p.coat; c.beginPath(); c.moveTo(...S(18,262)); c.bezierCurveTo(...S(20,200),...S(40,168+breath/s),...S(100,166+breath/s)); c.bezierCurveTo(...S(160,168+breath/s),...S(180,200),...S(182,262)); c.closePath(); c.fill();
  c.fillStyle="rgba(0,0,0,.12)"; c.beginPath(); c.moveTo(...S(140,170)); c.bezierCurveTo(...S(165,180),...S(178,210),...S(182,262)); c.lineTo(...S(150,262)); c.fill();
  if(p.vest){ c.fillStyle=p.vest; c.beginPath(); c.moveTo(...S(52,262)); c.lineTo(...S(60,190)); c.lineTo(...S(92,182)); c.lineTo(...S(100,262)); c.moveTo(...S(148,262)); c.lineTo(...S(140,190)); c.lineTo(...S(108,182)); c.lineTo(...S(100,262)); c.fill(); }
  if(p.apron){ c.fillStyle="#1d2433"; c.fillRect(...S(62,222),m(76),m(40)); }
  if(p.bow){ c.fillStyle=p.bow; c.beginPath(); c.moveTo(...S(100,182)); c.lineTo(...S(86,174)); c.lineTo(...S(86,190)); c.closePath(); c.moveTo(...S(100,182)); c.lineTo(...S(114,174)); c.lineTo(...S(114,190)); c.closePath(); c.fill(); }
  if(p.badge){ c.fillStyle="#d8b45a"; c.fillRect(...S(124,204),m(22),m(8)); c.fillStyle="#f2f2f2"; c.beginPath(); c.moveTo(...S(88,170)); c.lineTo(...S(100,196)); c.lineTo(...S(112,170)); c.fill(); }
  // neck
  c.fillStyle=P.shade(p.skin,-.12); c.fillRect(...S(86,140),m(28),m(34));
  if(p.scarf){ c.fillStyle=p.scarf; c.beginPath(); c.ellipse(...S(100,172),m(40),m(14),0,0,7); c.fill(); c.fillRect(...S(110,172),m(16),m(46)); c.fillStyle="rgba(0,0,0,.12)"; c.fillRect(...S(110,200),m(16),m(4)); }
  // head
  const [hx,hy]=S(100,100);
  c.fillStyle=p.skin; c.beginPath(); c.ellipse(hx,hy,m(37),m(45),0,0,7); c.fill();
  c.beginPath(); c.ellipse(hx-m(37),hy+m(4),m(6),m(10),0,0,7); c.ellipse(hx+m(37),hy+m(4),m(6),m(10),0,0,7); c.fill();
  c.fillStyle="rgba(0,0,0,.07)"; c.beginPath(); c.ellipse(hx+m(14),hy+m(6),m(22),m(38),0,0,7); c.fill();
  if(p.stubble){ c.fillStyle="rgba(40,30,25,.18)"; c.beginPath(); c.ellipse(hx,hy+m(24),m(30),m(20),0,0,Math.PI); c.fill(); }
  if(p.beard){ c.fillStyle=p.beard; c.beginPath(); c.moveTo(hx-m(34),hy+m(6)); c.quadraticCurveTo(hx-m(30),hy+m(52),hx,hy+m(54)); c.quadraticCurveTo(hx+m(30),hy+m(52),hx+m(34),hy+m(6)); c.quadraticCurveTo(hx,hy+m(30),hx-m(34),hy+m(6)); c.fill(); }
  // eyes, brows, nose, mouth
  const blink = st.blink ? .12 : 1, ey=hy-m(2);
  c.fillStyle="#1f1a1a"; [[-14],[14]].forEach(([dx])=>{ c.beginPath(); c.ellipse(hx+m(dx),ey,m(3.6),m(4.4)*blink,0,0,7); c.fill(); if(blink>.5){ c.fillStyle="#fff"; c.beginPath(); c.arc(hx+m(dx+1.2),ey-m(1.4),m(1.1),0,7); c.fill(); c.fillStyle="#1f1a1a"; } });
  c.strokeStyle=P.shade(p.hair==="#c9c2b8"?"#8a8278":p.hair,-.1); c.lineWidth=m(3); c.lineCap="round"; [[-14,-1],[14,1]].forEach(([dx,d])=>{ c.beginPath(); c.moveTo(hx+m(dx-7),ey-m(11)+m(d*.5)); c.quadraticCurveTo(hx+m(dx),ey-m(14),hx+m(dx+7),ey-m(11)-m(d*.5)); c.stroke(); });
  c.strokeStyle=P.shade(p.skin,-.25); c.lineWidth=m(2); c.beginPath(); c.moveTo(hx+m(1),ey+m(6)); c.quadraticCurveTo(hx+m(4),ey+m(15),hx-m(2),ey+m(17)); c.stroke();
  c.fillStyle="rgba(230,110,110,.22)"; c.beginPath(); c.arc(hx-m(22),ey+m(14),m(7),0,7); c.arc(hx+m(22),ey+m(14),m(7),0,7); c.fill();
  const my=hy+m(25), open=st.talk ? (.25+.75*Math.abs(Math.sin(st.t*15)))*m(6) : 0;
  if(open>m(1)){ c.fillStyle="#5a2224"; c.beginPath(); c.ellipse(hx,my+open*.3,m(8),open,0,0,7); c.fill(); }
  else { c.strokeStyle=p.lips||P.shade(p.skin,-.35); c.lineWidth=m(2.6); c.beginPath(); c.moveTo(hx-m(9),my); c.quadraticCurveTo(hx,my+m(5),hx+m(9),my); c.stroke(); }
  if(p.glasses){ c.strokeStyle="#2a2a30"; c.lineWidth=m(2.4); c.beginPath(); c.arc(hx-m(14),ey,m(9),0,7); c.moveTo(hx+m(23),ey); c.arc(hx+m(14),ey,m(9),0,7); c.moveTo(hx-m(5),ey); c.lineTo(hx+m(5),ey); c.stroke(); }
  // front hair / hats
  c.fillStyle=p.hair;
  if(p.hat==="platok"){ c.fillStyle=p.hatCol; c.beginPath(); c.moveTo(hx-m(48),hy+m(30)); c.quadraticCurveTo(hx-m(52),hy-m(62),hx,hy-m(60)); c.quadraticCurveTo(hx+m(52),hy-m(62),hx+m(48),hy+m(30)); c.quadraticCurveTo(hx+m(30),hy-m(34),hx,hy-m(36)); c.quadraticCurveTo(hx-m(30),hy-m(34),hx-m(48),hy+m(30)); c.fill();
    c.beginPath(); c.moveTo(hx-m(18),hy+m(50)); c.lineTo(hx,hy+m(62)); c.lineTo(hx+m(18),hy+m(50)); c.lineTo(hx,hy+m(44)); c.fill();
    c.fillStyle=p.hatDot; for(let i=0;i<14;i++){ const a=Math.PI*(1.05+i*.064); c.beginPath(); c.arc(hx+Math.cos(a)*m(44),hy+m(2)+Math.sin(a)*m(50),m(2.6),0,7); c.fill(); }
    c.fillStyle=p.hair; c.beginPath(); c.ellipse(hx,hy-m(34),m(26),m(6),0,0,7); c.fill(); }
  else if(p.hat==="ushanka"){ c.fillStyle=p.hatCol; c.beginPath(); c.ellipse(hx,hy-m(38),m(46),m(26),0,0,7); c.fill(); c.fillStyle=P.shade(p.hatCol,.15); c.fillRect(hx-m(48),hy-m(40),m(96),m(16)); c.beginPath(); c.ellipse(hx-m(40),hy+m(4),m(12),m(26),0,0,7); c.ellipse(hx+m(40),hy+m(4),m(12),m(26),0,0,7); c.fill(); }
  else if(p.hat==="cap"){ c.fillStyle=p.hatCol; c.beginPath(); c.ellipse(hx,hy-m(34),m(40),m(18),0,Math.PI,0); c.fill(); c.fillRect(hx-m(40),hy-m(36),m(80),m(8)); c.beginPath(); c.ellipse(hx+m(20),hy-m(28),m(34),m(7),.05,0,7); c.fill(); }
  else if(p.hat==="beanie"){ c.fillStyle=p.hair; c.beginPath(); c.ellipse(hx-m(30),hy+m(10),m(10),m(34),0,0,7); c.ellipse(hx+m(30),hy+m(10),m(10),m(34),0,0,7); c.fill(); c.fillStyle=p.hatCol; c.beginPath(); c.ellipse(hx,hy-m(30),m(40),m(30),0,Math.PI,0); c.fill(); c.fillRect(hx-m(40),hy-m(32),m(80),m(14)); c.fillStyle="rgba(0,0,0,.08)"; for(let i=-3;i<=3;i++) c.fillRect(hx+m(i*11),hy-m(32),m(2),m(14)); c.fillStyle=p.hatCol; c.beginPath(); c.arc(hx,hy-m(62),m(9),0,7); c.fill(); }
  else if(p.style==="long"){ c.beginPath(); c.moveTo(hx-m(40),hy+m(10)); c.quadraticCurveTo(hx-m(44),hy-m(52),hx,hy-m(50)); c.quadraticCurveTo(hx+m(46),hy-m(52),hx+m(40),hy+m(18)); c.quadraticCurveTo(hx+m(30),hy-m(26),hx+m(4),hy-m(30)); c.quadraticCurveTo(hx-m(26),hy-m(20),hx-m(40),hy+m(10)); c.fill(); }
  else if(p.style==="bun"){ c.beginPath(); c.arc(hx,hy-m(52),m(15),0,7); c.fill(); c.beginPath(); c.moveTo(hx-m(38),hy-m(2)); c.quadraticCurveTo(hx-m(40),hy-m(48),hx,hy-m(47)); c.quadraticCurveTo(hx+m(40),hy-m(48),hx+m(38),hy-m(2)); c.quadraticCurveTo(hx+m(20),hy-m(32),hx,hy-m(30)); c.quadraticCurveTo(hx-m(20),hy-m(32),hx-m(38),hy-m(2)); c.fill(); }
  else if(p.style==="slick"){ c.beginPath(); c.moveTo(hx-m(37),hy-m(4)); c.quadraticCurveTo(hx-m(38),hy-m(50),hx+m(4),hy-m(48)); c.quadraticCurveTo(hx+m(40),hy-m(46),hx+m(37),hy-m(4)); c.quadraticCurveTo(hx+m(30),hy-m(30),hx-m(37),hy-m(4)); c.fill(); }
  else { c.beginPath(); c.moveTo(hx-m(37),hy-m(2)); c.quadraticCurveTo(hx-m(40),hy-m(50),hx,hy-m(49)); c.quadraticCurveTo(hx+m(42),hy-m(50),hx+m(37),hy-m(2)); c.lineTo(hx+m(30),hy-m(24)); c.quadraticCurveTo(hx,hy-m(36),hx-m(24),hy-m(26)); c.closePath(); c.fill(); }
  if(st.phone){ c.fillStyle="#22252e"; P.rr(c,hx+m(30),hy-m(6),m(14),m(34),m(3)); c.fill(); c.fillStyle=p.skin; c.beginPath(); c.ellipse(hx+m(40),hy+m(30),m(12),m(16),0,0,7); c.fill(); }
  c.restore();
}

/* ---------- the scene player ---------- */
let SC=null;
function runScene(st){
  const dlg=DIALOGUES[st.dlg], cfg=SCENES[st.dlg]||SCENES[0], who=CAST[cfg.who], u=UNITS[st.ui];
  const el=document.createElement("div"); el.className="scene"; el.id="scene";
  el.innerHTML=`<div class="sc-top"><button class="x" id="scx" aria-label="Leave scene">${IC.x}</button>
      <div class="sc-title"><b>${esc(strip(dlg.title))}</b><span>${esc(cfg.place)}</span></div><div class="sc-dots" id="scdots"></div></div>
    <div class="sc-stage" id="scstage"><canvas id="sccv" role="img" aria-label="${esc(cfg.intro)}"></canvas><div class="bub them" id="bthem" hidden></div><div class="bub me" id="bme" hidden></div></div>
    <div class="sc-panel" id="scpanel"></div>`;
  document.body.appendChild(el); document.body.style.overflow="hidden";
  try{ history.pushState({scene:1},""); }catch(e){}
  const cv=$("#sccv"), ctx=cv.getContext("2d"); let W=0,H=0;
  const fit=()=>{ const r=$("#scstage").getBoundingClientRect(), dpr=Math.min(devicePixelRatio||1,2); W=r.width; H=r.height; cv.width=W*dpr; cv.height=H*dpr; ctx.setTransform(dpr,0,0,dpr,0,0); };
  fit(); const ro=new ResizeObserver(fit); ro.observe($("#scstage"));
  SC={st, dlg, cfg, who, i:0, misses:0, firstTry:0, mine:dlg.lines.filter(l=>l[0]==="B").length, talk:false, alive:true, t0:performance.now(), blinkAt:2, blinkUntil:0};
  const still=matchMedia("(prefers-reduced-motion: reduce)").matches;
  const draw=()=>{ if(!SC||!SC.alive) return; const t=(performance.now()-SC.t0)/1000; ctx.clearRect(0,0,W,H);
    if(t>SC.blinkAt){ SC.blinkUntil=t+.14; SC.blinkAt=t+2.5+Math.random()*3; }
    const bg=BG[cfg.bg]; bg(ctx,W,H,still?0:t);
    const s=Math.min(W/340, H/330), bx=cfg.bg==="phone"?W*.3:W*.5;
    drawPerson(ctx, who, bx, H*(cfg.bg==="taxi"?.98:.9), s, {t:still?0:t, talk:SC.talk&&!still, blink:t<SC.blinkUntil, phone:cfg.bg==="phone"});
    if(FRONT[cfg.bg]) BG[FRONT[cfg.bg]](ctx,W,H,still?0:t);
    // soft vignette
    ctx.fillStyle=P.rg(ctx,W/2,H*.45,Math.min(W,H)*.4,Math.max(W,H)*.75,[[0,"rgba(0,0,0,0)"],[1,"rgba(0,0,0,.45)"]]); ctx.fillRect(0,0,W,H);
    requestAnimationFrame(draw); };
  draw();
  const end=()=>{ if(!SC) return; SC.alive=false; ro.disconnect(); el.remove(); document.body.style.overflow=""; SC=null; try{ speechSynthesis.cancel(); }catch(e){} route(); };
  SC.end=end;
  $("#scx").onclick=()=>{ if(SC.i>0 && SC.i<dlg.lines.length) sheet(`<h2>Leave this scene?</h2><p class="muted" style="margin:0 0 18px">You'll start the conversation again next time.</p><button class="btn green" id="keep">Stay</button><button class="link" id="quit" style="display:block;margin:10px auto 0;color:var(--red)">Leave scene</button>`, sh=>{ $("#keep",sh).onclick=closeSheet; $("#quit",sh).onclick=()=>{ closeSheet(); leaveScene(); }; }); else leaveScene(); };
  dots(); introCard();
}
function leaveScene(){ try{ if(history.state && history.state.scene){ history.back(); return; } }catch(e){} SC && SC.end(); }
window.addEventListener("popstate",()=>{ if(SC) SC.end(); });
function dots(){ const d=$("#scdots"); if(!d) return; d.innerHTML=SC.dlg.lines.map((l,i)=>`<i class="${i<SC.i?"on":""} ${l[0]==="B"?"me":""}"></i>`).join(""); }
function panel(html){ const p=$("#scpanel"); p.innerHTML=html; return p; }
function sayThem(l, then){
  const b=$("#bthem"), meB=$("#bme"); meB.hidden=true;
  b.hidden=false; b.innerHTML=`<span class="nm">${esc(strip(SC.who.name))}</span><span class="ru">${stressHTML(l[1])}</span>${S.settings.showPh!==false?`<span class="ph">${phHTML(l[2])}</span>`:""}<span class="en">${esc(l[3])}</span>`;
  b.classList.remove("pop"); void b.offsetWidth; b.classList.add("pop");
  panel(`<div class="sc-row"><span class="muted">${esc(strip(SC.who.name))} is speaking…</span><div class="row"><button class="spk sm" id="again" aria-label="Hear again">${IC.play}</button><button class="spk sm slow" id="slow" aria-label="Hear slowly">${IC.slow}</button></div></div>`);
  const play=(slow)=>{ SC.talk=true; speak(l[1], slow, ()=>{ if(SC) SC.talk=false; }); };
  $("#again").onclick=()=>play(false); $("#slow").onclick=()=>play(true);
  SC.talk=true;
  speakThen(l[1], ()=>{ if(!SC) return; SC.talk=false; then(); }, 650);
}
function introCard(){
  const c=SC.cfg;
  panel(`<p class="sc-intro">${esc(c.intro)}</p><p class="small muted" style="margin:0 0 14px">${canSpeak()?"When it's your turn, read your line out loud. Your pronunciation is scored.":"Speaking is off, so you'll pick your lines instead."}</p><button class="btn" id="begin">Begin</button>`);
  $("#begin").onclick=()=>{ sfx("ok"); step(); };
}
function step(){
  if(!SC) return; dots();
  const L=SC.dlg.lines;
  if(SC.i>=L.length) return finishScene();
  const l=L[SC.i];
  if(l[0]==="A"){ sayThem(l, ()=>{ SC.i++; step(); }); return; }
  yourTurn(l);
}
function yourTurn(l){
  let tries=0, done=false;
  const long = strip(l[1]).split(/\s+/).length>4, pass = long ? .8 : .85;
  const showRu = S.settings.sceneText!=="hidden";
  const meLine = ()=>{ const b=$("#bme"); b.hidden=false; b.innerHTML=`<span class="nm">Я</span><span class="ru">${stressHTML(l[1])}</span>`; b.classList.remove("pop"); void b.offsetWidth; b.classList.add("pop"); };
  const advance=(ok)=>{ if(done) return; done=true; if(ok && tries===1) SC.firstTry++; else SC.misses++; meLine(); SC.i++; setTimeout(step, 900); };
  if(!canSpeak()){
    const others=DIALOGUES.flatMap((x,di)=>di===SC.st.dlg?[]:x.lines.filter(q=>q[0]==="B"));
    const opts=shuffle([l, ...shuffle(others).slice(0,2)]);
    panel(`<div class="cue"><span>Your turn — say:</span><b>${esc(l[3])}</b></div><div class="opts">${opts.map((o,k)=>`<button class="opt" data-k="${k}"><span class="ru" style="font-size:16.5px">${stressHTML(o[1])}</span></button>`).join("")}</div>`);
    $$("#scpanel .opt").forEach(b=>b.onclick=()=>{ tries++; const o=opts[+b.dataset.k]; if(o===l){ b.classList.add("ok"); sfx("ok"); speak(l[1]); advance(true); } else { b.classList.add("bad"); b.disabled=true; sfx("bad"); vib(30); } });
    return;
  }
  const render=(msg)=>{
    panel(`<div class="cue"><span>Your turn — say:</span><b>${esc(l[3])}</b></div>
      <div class="line-ru ${showRu?"":"hidden"}" id="lru"><span class="ru">${stressHTML(l[1])}</span>${S.settings.showPh!==false?`<span class="ph">${phHTML(l[2])}</span>`:""}</div>
      ${showRu?"":`<button class="link" id="reveal">Show the Russian</button>`}
      <div class="sc-mic"><button class="spk sm slow" id="hear" aria-label="Hear it">${IC.play}</button><button class="mic" id="mic" aria-label="Tap and speak">${IC.mic}</button><button class="spk sm slow" id="skip" aria-label="Skip this line" title="Skip this line"><span style="font-size:13px;font-weight:800">Skip</span></button></div>
      <div class="heard" id="heard">${msg||"Tap the mic and say it"}</div>`);
    const rv=$("#reveal"); if(rv) rv.onclick=()=>{ $("#lru").classList.remove("hidden"); rv.remove(); };
    $("#hear").onclick=()=>speak(l[1], tries>0);
    $("#skip").onclick=()=>{ tries=Math.max(tries,2); SC.misses++; done=true; meLine(); speak(l[1]); SC.i++; setTimeout(step,1300); };
    $("#mic").onclick=go;
  };
  const go=()=>{ const mic=$("#mic"); if(!mic || mic.classList.contains("live")) return; mic.classList.add("live"); $("#heard").textContent="Listening…";
    listen(l[1], r=>{ if(!SC) return; const m=$("#mic"); if(m) m.classList.remove("live");
      if(r.error){ $("#heard").textContent=r.error; if(r.blocked){ toast("Speaking is off — you'll pick your lines instead."); yourTurn(l); } return; }
      tries++; const pct=Math.round(r.score*100), ok=r.score>=pass; rec("speak", ok);
      if(ok){ sfx("ok"); vib(12); $("#heard").innerHTML=`<b class="w-ok">${pct}%</b> · ${wordDiff(l[1],r.heard)}`; advance(true); return; }
      sfx("bad"); vib([30,40,30]);
      render(`<b>${pct}%</b> · ${wordDiff(l[1],r.heard)}<br>${tries>=2?"Nearly there. Listen once more, or skip.":"Close. Listen, then try again."}`); speak(l[1],true);
    }); };
  render();
  keyHandler=null;
}
function finishScene(){
  const mine=SC.mine, stars = SC.misses===0 ? 3 : SC.misses<=1 ? 2 : 1, xp=15+(SC.misses===0?5:0);
  const id=SC.st.id, r=S.lessons[id]||{n:0,best:0}; r.n++; r.stars=Math.max(r.stars||0,stars); r.best=Math.max(r.best,Math.round(SC.firstTry/mine*100)); r.last=today(); S.lessons[id]=r;
  rec("dialogues",null); addXp(xp); save(); sfx("done"); vib([20,60,20]); confetti();
  $("#bthem").hidden=true; $("#bme").hidden=true; dots();
  panel(`<div class="sc-end"><div class="stars3">${[1,2,3].map(i=>`<span class="${i<=stars?"on":""}">${IC.star}</span>`).join("")}</div>
    <b class="display" style="font-size:22px">${stars===3?"Flawless conversation":stars===2?"Great conversation":"Conversation complete"}</b>
    <p class="muted" style="margin:4px 0 14px">${SC.firstTry} of ${mine} lines right first time · +${xp} XP</p><button class="btn" id="fin">Continue the journey</button></div>`);
  $("#fin").onclick=()=>leaveScene();
}
