/* MARLBS — Articulation with logic.
   Behaviour: the hero's physics kit, print-register prop, system playground, luxury card deck,
   work list (the WORK array), Ask MARLBS assistant (scripted answers: const K=[ ), and the soundtrack. */
function boot(){
'use strict';
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches, fine=matchMedia('(pointer:fine)').matches;
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v, lerp=(a,b,t)=>a+(b-a)*t;
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const rnd=Math.random, EMAIL='mhkapadiya@gmail.com';
let W=innerWidth,H=innerHeight, cur=0;

/* =================== SOUNDTRACK — a generative deep-house groove (104 BPM, F minor) that builds chapter by chapter =================== */
const mid=m=>440*Math.pow(2,(m-69)/12);
const SND={ctx:null,on:false,last:0,timer:null,step:0,next:0,lvl:{}};
const SCALE=[0,3,5,8,10]; // F minor pentatonic as pitch classes (C, Eb, F, Ab, Bb)
const snap=m=>{let best=m,d=99;for(let k=-3;k<=3;k++){const pc=((m+k)%12+12)%12;if(SCALE.includes(pc)&&Math.abs(k)<d){d=Math.abs(k);best=m+k;}}return best;};
const PROG=[{root:41,ch:[53,56,60,63,67]},{root:37,ch:[49,53,56,60,63]},{root:34,ch:[46,49,53,56,60]},{root:36,ch:[48,51,55,58,62]}]; // Fm9 · Dbmaj9 · Bbm9 · Cm7
const SECTION=[ // how full the track is in each chapter
 {keys:.75,bass:.55,kick:0,hat:.22,clap:0,arp:0,cut:1300}, // 00 intro — filtered, waiting
 {keys:.8,bass:.85,kick:.75,hat:.5,clap:0,arp:0,cut:3400},  // 01 craft — the beat arrives
 {keys:.8,bass:.9,kick:.85,hat:.6,clap:.45,arp:.45,cut:9000},// 02 system — full groove
 {keys:1,bass:.6,kick:0,hat:.35,clap:0,arp:.6,cut:5200},    // 03 luxury — breakdown, chords open up
 {keys:.7,bass:.8,kick:.65,hat:.5,clap:.3,arp:.25,cut:6000},// 04 work
 {keys:.85,bass:.9,kick:.8,hat:.6,clap:.45,arp:.5,cut:9500} // 05 now — everything
];
function audioInit(){
  if(SND.ctx)return; const AC=window.AudioContext||window.webkitAudioContext; if(!AC)return;
  const C=new AC(); SND.ctx=C;
  const master=C.createGain(); master.gain.value=0; const comp=C.createDynamicsCompressor(); comp.threshold.value=-14; comp.ratio.value=3;
  const cut=C.createBiquadFilter(); cut.type='lowpass'; cut.frequency.value=1300; cut.Q.value=.7;
  cut.connect(comp); comp.connect(master); master.connect(C.destination); SND.master=master; SND.cut=cut;
  const conv=C.createConvolver(), len=C.sampleRate*2.8, ir=C.createBuffer(2,len,C.sampleRate);
  for(let ch=0;ch<2;ch++){const d=ir.getChannelData(ch);for(let i=0;i<len;i++)d[i]=(rnd()*2-1)*Math.pow(1-i/len,3);} conv.buffer=ir;
  const wet=C.createGain(); wet.gain.value=.35; conv.connect(wet); wet.connect(cut); SND.rev=conv;
  const dly=C.createDelay(1); dly.delayTime.value=60/104*.75; const fb=C.createGain(); fb.gain.value=.38; const dlf=C.createBiquadFilter(); dlf.type='lowpass'; dlf.frequency.value=2600;
  dly.connect(dlf); dlf.connect(fb); fb.connect(dly); dlf.connect(cut); SND.dly=dly;
  const bus=n=>{const g=C.createGain();g.gain.value=0;g.connect(cut);SND.lvl[n]=g;return g;};
  ['keys','bass','kick','hat','clap','arp'].forEach(bus);
  SND.keysDuck=C.createGain(); SND.keysDuck.connect(SND.lvl.keys); SND.keysDuck.connect(conv);
  SND.fx=C.createGain(); SND.fx.gain.value=.9; SND.fx.connect(cut); SND.fx.connect(conv); // interaction sounds
  const nb=C.createBuffer(1,C.sampleRate*1.6,C.sampleRate), nd=nb.getChannelData(0); for(let i=0;i<nd.length;i++)nd[i]=rnd()*2-1; SND.noise=nb;
}
function section(i){
  if(!SND.ctx)return; const s=SECTION[Math.max(0,Math.min(5,i))], t=SND.ctx.currentTime;
  Object.keys(SND.lvl).forEach(k=>SND.lvl[k].gain.setTargetAtTime(s[k],t,.9));
  SND.cut.frequency.setTargetAtTime(s.cut,t,1.4);
}
function pad(){section(cur);} // chapters call this when they change
/* --- instruments --- */
function keys(notes,t,dur,v=1){const C=SND.ctx;notes.forEach((m,i)=>{const f=mid(m),o=C.createOscillator(),o2=C.createOscillator(),g=C.createGain(),g2=C.createGain(),trem=C.createOscillator(),tg=C.createGain();
  o.type='sine';o.frequency.value=f;o2.type='sine';o2.frequency.value=f*2.01;g2.gain.value=.12;trem.frequency.value=4.6;tg.gain.value=.012;trem.connect(tg);tg.connect(g.gain);
  const at=t+i*.012;g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(.05*v,at+.012);g.gain.exponentialRampToValueAtTime(.022*v,at+.5);g.gain.exponentialRampToValueAtTime(.0005,at+dur);
  o.connect(g);o2.connect(g2);g2.connect(g);g.connect(SND.keysDuck);[o,o2,trem].forEach(x=>{x.start(at);x.stop(at+dur+.05);});});}
function bass(m,t,len){const C=SND.ctx,o=C.createOscillator(),s=C.createOscillator(),f=C.createBiquadFilter(),g=C.createGain();
  o.type='sawtooth';o.frequency.value=mid(m);s.type='sine';s.frequency.value=mid(m);f.type='lowpass';f.Q.value=5;f.frequency.setValueAtTime(700,t);f.frequency.exponentialRampToValueAtTime(180,t+len);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.32,t+.01);g.gain.exponentialRampToValueAtTime(.001,t+len);
  o.connect(f);s.connect(g);f.connect(g);g.connect(SND.lvl.bass);[o,s].forEach(x=>{x.start(t);x.stop(t+len+.05);});}
function kick(t){const C=SND.ctx,o=C.createOscillator(),g=C.createGain();o.frequency.setValueAtTime(150,t);o.frequency.exponentialRampToValueAtTime(44,t+.12);
  g.gain.setValueAtTime(1,t);g.gain.exponentialRampToValueAtTime(.001,t+.42);o.connect(g);g.connect(SND.lvl.kick);o.start(t);o.stop(t+.45);
  if(SND.lvl.kick.gain.value>.05){const d=SND.keysDuck.gain;d.cancelScheduledValues(t);d.setValueAtTime(.35,t);d.linearRampToValueAtTime(1,t+.3);}}
function hat(t,v){const C=SND.ctx,s=C.createBufferSource(),f=C.createBiquadFilter(),g=C.createGain();s.buffer=SND.noise;f.type='highpass';f.frequency.value=7600;
  g.gain.setValueAtTime(.16*v,t);g.gain.exponentialRampToValueAtTime(.001,t+.05);s.connect(f);f.connect(g);g.connect(SND.lvl.hat);s.start(t,rnd());s.stop(t+.06);}
function clap(t){const C=SND.ctx,s=C.createBufferSource(),f=C.createBiquadFilter(),g=C.createGain();s.buffer=SND.noise;f.type='bandpass';f.frequency.value=1500;f.Q.value=.9;
  [0,.012,.024].forEach(o=>{g.gain.setValueAtTime(.42,t+o);g.gain.exponentialRampToValueAtTime(.06,t+o+.011);});g.gain.exponentialRampToValueAtTime(.001,t+.22);
  s.connect(f);f.connect(g);g.connect(SND.lvl.clap);g.connect(SND.rev);s.start(t,rnd());s.stop(t+.24);}
function spark(m,t){const C=SND.ctx,o=C.createOscillator(),g=C.createGain();o.type='triangle';o.frequency.value=mid(m);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.05,t+.005);g.gain.exponentialRampToValueAtTime(.001,t+.22);o.connect(g);g.connect(SND.lvl.arp);g.connect(SND.dly);o.start(t);o.stop(t+.25);}
/* --- sequencer: 16 steps a bar, 4-bar loop, scheduled slightly ahead for tight timing --- */
const BASSLINE=[[0,0,.38],[3,0,.18],[6,12,.18],[8,0,.3],[11,7,.18],[14,12,.16]];
function playStep(s,t){
  const bar=(s>>4)%4, st=s&15, P=PROG[bar];
  if(st===0)keys(P.ch,t,2.2,1); if(st===10)keys(P.ch.slice(1,4),t,.9,.55);
  BASSLINE.forEach(([k,o,l])=>{if(st===k)bass(P.root+o,t,l);});
  if(st%4===0)kick(t);
  if(st%4===2)hat(t,1); else if(st%2===1)hat(t,.35);
  if(st===4||st===12)clap(t);
  if(st%2===0){const ch=P.ch,n=ch[(st/2+bar)%ch.length]+12;spark(n,t);}
}
function sched(){const C=SND.ctx,spb=60/104/4;while(SND.next<C.currentTime+.14){playStep(SND.step,SND.next);SND.next+=spb;SND.step=(SND.step+1)%64;}}
function setSound(on){
  if(on)audioInit(); if(!SND.ctx)on=false;
  SND.on=on;
  const b=$('#snd'); b.classList.toggle('on',on); b.setAttribute('aria-pressed',on); $('#sndL').textContent=on?'Sound on':'Sound off';
  const h=$('#heroSnd'); if(h){h.classList.toggle('on',on); h.setAttribute('aria-pressed',on); $('#heroSndL').textContent=on?'Soundtrack playing':'Play the soundtrack';}
  if(!SND.ctx)return; const C=SND.ctx,t=C.currentTime;
  if(on){C.resume(); if(!SND.timer){SND.next=C.currentTime+.08;SND.step=0;SND.timer=setInterval(sched,25);} section(cur); SND.master.gain.cancelScheduledValues(t); SND.master.gain.setTargetAtTime(.9,t,.6);}
  else{SND.master.gain.cancelScheduledValues(t); SND.master.gain.setTargetAtTime(0,t,.3); setTimeout(()=>{if(!SND.on){clearInterval(SND.timer);SND.timer=null;C.suspend();}},1500);}
}
document.addEventListener('visibilitychange',()=>{if(!SND.ctx||!SND.on)return;document.hidden?SND.ctx.suspend():SND.ctx.resume();});
/* --- interaction sounds, always in key --- */
function pluck(m,v=1,force){
  if(!SND.on||!SND.ctx)return; const now=performance.now(); if(!force&&now-SND.last<42)return; SND.last=now;
  const C=SND.ctx,t=C.currentTime,f=mid(snap(m)),o=C.createOscillator(),o2=C.createOscillator(),g=C.createGain(),g2=C.createGain();
  o.type='sine';o.frequency.value=f;o2.type='triangle';o2.frequency.value=f*2;g2.gain.value=.15;
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.07*v,t+.006);g.gain.exponentialRampToValueAtTime(.0004,t+1.1);
  o.connect(g);o2.connect(g2);g2.connect(g);g.connect(SND.fx);g.connect(SND.dly);o.start(t);o2.start(t);o.stop(t+1.2);o2.stop(t+1.2);
}
function arp(notes,step=.09,v=.8){notes.forEach((m,i)=>setTimeout(()=>pluck(m,v,true),i*step*1000));}
function whoosh(){ // riser into each chapter
  if(!SND.on||!SND.ctx)return; const C=SND.ctx,t=C.currentTime,s=C.createBufferSource(),f=C.createBiquadFilter(),g=C.createGain();
  s.buffer=SND.noise;f.type='bandpass';f.Q.value=1.4;f.frequency.setValueAtTime(300,t);f.frequency.exponentialRampToValueAtTime(5200,t+.9);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.12,t+.8);g.gain.exponentialRampToValueAtTime(.001,t+1.1);
  s.connect(f);f.connect(g);g.connect(SND.fx);s.start(t);s.stop(t+1.15);
}
const PENTA=[65,68,70,72,75,77,80,82,84,87,89];


$('#snd').addEventListener('click',()=>setSound(!SND.on));
$('#heroSnd').addEventListener('click',()=>setSound(!SND.on));

/* =================== HEADER, MENU, ACTIVE SECTION =================== */
const hdr=$('#hdr'), menu=$('#menu'), menuB=$('#menuB');
let lastY=scrollY;
addEventListener('scroll',()=>{const y=scrollY;hdr.classList.toggle('hide',y>lastY&&y>200&&!menu.classList.contains('open'));lastY=y;},{passive:true});
function setMenu(o){menu.classList.toggle('open',o);menuB.setAttribute('aria-expanded',o);menu.setAttribute('aria-hidden',!o);document.body.style.overflow=o?'hidden':'';}
menuB.addEventListener('click',()=>setMenu(!menu.classList.contains('open')));
$$('#menu a').forEach(a=>a.addEventListener('click',()=>setMenu(false)));
const SECS=$$('.sec');
const navIO=new IntersectionObserver(es=>{es.forEach(e=>{if(!e.isIntersecting)return;const id=e.target.id;
  $$('.nav a').forEach(a=>a.classList.toggle('act',a.getAttribute('href')==='#'+id));
  const n=+e.target.dataset.snd; if(n!==cur){cur=n;section(cur);whoosh();}
  document.body.classList.toggle('dark-cur',['luxury','contact','system'].includes(id));});},{rootMargin:'-45% 0px -50% 0px'});
SECS.forEach(s=>navIO.observe(s));
function goTo(id){const el=document.getElementById(id);if(el)el.scrollIntoView({behavior:reduce?'auto':'smooth'});}

/* reveal headlines as they arrive */
const rvIO=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');rvIO.unobserve(e.target);}}),{threshold:.2});
$$('.rv').forEach(el=>rvIO.observe(el));

/* clock */
const ck=$('#clock');const tick=()=>{try{ck.textContent=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Dubai',hour:'2-digit',minute:'2-digit'}).format(new Date());}catch(e){}};tick();setInterval(tick,20000);

/* =================== CURSOR =================== */
const cu=$('#cur'), cuL=$('#curL'); let cx=-99,cy=-99,tx=-99,ty=-99;
if(fine){
  addEventListener('pointermove',e=>{tx=e.clientX;ty=e.clientY;cu.classList.add('show');
    const t=e.target.closest&&e.target.closest('[data-cur]');
    cu.classList.toggle('big',!!t); cuL.textContent=t?t.dataset.cur:'';},{passive:true});
  document.addEventListener('pointerleave',()=>cu.classList.remove('show'));
  (function cl(){cx=lerp(cx,tx,.25);cy=lerp(cy,ty,.25);cu.style.transform=`translate(${cx}px,${cy}px)`;requestAnimationFrame(cl);})();
}

/* =================== HERO — fit the headline, the logic switch =================== */
const hero=$('#hero'), heroH=$('#heroH');
function fitHero(){
  const w=heroH.clientWidth, maxH=(innerHeight||800)*(W<600?.17:.27);
  $$('.hl',heroH).forEach(l=>{l.style.fontSize='100px';l.style.width='max-content';const sw=l.getBoundingClientRect().width;l.style.width='';
    l.style.fontSize=Math.min(w/sw*100*.995,maxH/0.82)+'px';});
}
const tog=$('#heroTog'); let logic=true;
function setLogic(on){logic=on;tog.setAttribute('aria-checked',on);hero.classList.toggle('nologic',!on);kit.logic(on);pluck(on?72:60,.7,true);}
tog.addEventListener('click',()=>setLogic(!logic));
tog.addEventListener('keydown',e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();setLogic(!logic);}});
tog.dataset.cur=fine?'Switch':'';

/* =================== HERO KIT — a box of design tools you can throw around (Matter.js) =================== */
const kit=(function(){
  const box=$('#kit'), hint=$('#kitHint'); setTimeout(()=>hint.classList.add('gone'),7000);
  const api={logic(){},drop(){},impulse(){}};
  if(!window.Matter){return api;}
  const {Engine,Bodies,Body,Composite,Constraint}=Matter;
  const engine=Engine.create({enableSleeping:false}); engine.gravity.y=1;
  const C={lime:'#D6FF3D',blue:'#2F3CFF',coral:'#FF5533',lilac:'#C7B6FF',paper:'#F1EFEA',white:'#FFFFFF',ink:'#0F0F12'};
  // [type, label, background, text colour, width units]
  const ITEMS=[
    ['pill','Typography',C.blue,C.white,5.2],['circ','Aa',C.coral,C.ink,1.6],['pill','Grids',C.paper,C.ink,3],
    ['key','⌘',C.white,C.ink,1.25],['pill','Design systems',C.ink,C.lime,6.6],['tgl','',C.ink,C.ink,2],
    ['pill','RTL ↔ LTR',C.lilac,C.ink,4.6],['star','',C.coral,C.ink,1.7],['pill','AA 7.2:1',C.white,C.ink,3.9],
    ['pill','Luxury',C.coral,C.ink,3.4],['arrow','',C.ink,C.ink,1.25],['pill','Claude',C.paper,C.ink,3.2],
    ['circ','UX',C.blue,C.white,1.45],['pill','Print',C.lilac,C.ink,2.6],['pill','HubSpot',C.blue,C.white,3.8],
    ['key','A',C.lilac,C.ink,1.25],['pill','Salesforce',C.white,C.ink,4.4],['pill','Figma',C.ink,C.paper,3]
  ];
  const STAR='<svg viewBox="0 0 100 100"><path fill="%c" stroke="#0F0F12" stroke-width="4" stroke-linejoin="round" d="M50 4l9 27 27-12-12 27 27 9-27 9 12 27-27-12-9 27-9-27-27 12 12-27-27-9 27-9-12-27 27 12z"/></svg>';
  const ARROW='<svg viewBox="0 0 100 100"><path fill="#0F0F12" stroke="#F1EFEA" stroke-width="5" stroke-linejoin="round" d="M14 6l70 40-32 8-8 32z"/></svg>';
  let props=[], walls=[], bw=0, bh=0, unit=40, running=false, grabbed=null, ctr=null, lastT=0;

  function build(){
    Composite.clear(engine.world,false); box.innerHTML=''; props=[];
    bw=hero.clientWidth; bh=hero.clientHeight;
    unit=clamp(bw/24,30,64)*(bw<600?1.02:1);
    const list=bw<600?ITEMS.filter((_,i)=>[0,1,2,3,4,5,6,7,9,11,12,13].includes(i)):bw<1000?ITEMS.slice(0,14):ITEMS;
    list.forEach(([type,label,bg,fg,u],i)=>{
      const el=document.createElement('div'); el.className='prop '+({pill:'pillp',circ:'circ',key:'key',tgl:'tgl',star:'star',arrow:'ar'}[type]);
      let w=u*unit, h=unit; if(type==='circ'||type==='star'){h=w;} if(type==='key'){h=w;} if(type==='arrow'){h=w;}
      el.style.width=w+'px'; el.style.height=h+'px'; el.style.background=bg; el.style.color=fg;
      el.style.fontSize=(type==='circ'?h*.42:type==='key'?h*.5:h*.42)+'px';
      if(type==='star')el.innerHTML=STAR.replace('%c',bg); else if(type==='arrow')el.innerHTML=ARROW; else el.textContent=label;
      if(fine)el.dataset.cur='Drag';
      box.appendChild(el);
      const x=clamp(rnd()*bw,w,bw-w), y=-h-rnd()*bh*.9-i*24;
      const opt={restitution:.35,friction:.4,frictionAir:.012,density:.0016,angle:(rnd()-.5)*.8};
      let b;
      if(type==='circ'||type==='star')b=Bodies.circle(x,y,w/2*.96,opt);
      else if(type==='pill'||type==='tgl')b=Bodies.rectangle(x,y,w,h,{...opt,chamfer:{radius:h/2-1}});
      else if(type==='arrow')b=Bodies.polygon(x,y,3,w*.45,opt);
      else b=Bodies.rectangle(x,y,w,h,{...opt,chamfer:{radius:h*.16}});
      props.push({el,b,w,h}); Composite.add(engine.world,b);
      el.addEventListener('pointerdown',e=>grab(e,props[props.length-1]===undefined?null:props.find(p=>p.el===el)));
    });
    walls=[];
    const T=200, o={isStatic:true};
    walls.push(Bodies.rectangle(bw/2,bh+T/2,bw*3,T,o));          // floor
    walls.push(Bodies.rectangle(-T/2,bh/2-bh,T,bh*4,o));          // left
    walls.push(Bodies.rectangle(bw+T/2,bh/2-bh,T,bh*4,o));        // right
    walls.push(Bodies.rectangle(bw/2,-bh*1.6-T/2,bw*3,T,o));       // lid, far above
    Composite.add(engine.world,walls);
    if(!logic)engine.gravity.y=0;
    sync();
  }
  function rel(e){const r=hero.getBoundingClientRect();return {x:e.clientX-r.left,y:e.clientY-r.top};}
  function grab(e,p){
    if(!p)return; e.preventDefault(); p.el.setPointerCapture(e.pointerId); const q=rel(e);
    grabbed=p; ctr=Constraint.create({pointA:q,bodyB:p.b,pointB:{x:q.x-p.b.position.x,y:q.y-p.b.position.y},stiffness:.12,damping:.08,length:0});
    Composite.add(engine.world,ctr); p.el.style.zIndex=5; hint.classList.add('gone'); pluck(64+Math.floor(rnd()*5)*3,.6);
    const mv=ev=>{if(ctr){const r=rel(ev);ctr.pointA.x=r.x;ctr.pointA.y=r.y;}};
    const up=()=>{if(ctr)Composite.remove(engine.world,ctr);ctr=null;grabbed=null;p.el.style.zIndex='';p.el.removeEventListener('pointermove',mv);p.el.removeEventListener('pointerup',up);p.el.removeEventListener('pointercancel',up);};
    p.el.addEventListener('pointermove',mv); p.el.addEventListener('pointerup',up); p.el.addEventListener('pointercancel',up);
  }
  function sync(){for(const p of props){const {x,y}=p.b.position;p.el.style.transform=`translate(${x-p.w/2}px,${y-p.h/2}px) rotate(${p.b.angle}rad)`;}}
  function frame(t){
    if(!running)return;
    const dt=Math.min(33,t-(lastT||t))||16.7; lastT=t;
    if(!logic){ // weightless: a slow drift
      for(const p of props){const v=p.b.velocity;if(Math.abs(v.x)+Math.abs(v.y)<.6)Body.applyForce(p.b,p.b.position,{x:(rnd()-.5)*.0006*p.b.mass,y:(rnd()-.55)*.0006*p.b.mass});}
    }
    Engine.update(engine,dt); sync(); requestAnimationFrame(frame);
  }
  function start(){if(running)return;running=true;lastT=0;requestAnimationFrame(frame);}
  function stop(){running=false;}
  new IntersectionObserver(es=>es.forEach(e=>e.isIntersecting?start():stop()),{threshold:0}).observe(hero);
  api.logic=on=>{engine.gravity.y=on?1:0;if(!on)props.forEach(p=>Body.setVelocity(p.b,{x:(rnd()-.5)*6,y:-4-rnd()*8}));};
  api.drop=()=>{props.forEach((p,i)=>{Body.setPosition(p.b,{x:clamp(rnd()*bw,p.w,bw-p.w),y:-p.h-rnd()*bh*.6-i*20});Body.setVelocity(p.b,{x:0,y:0});Body.setAngle(p.b,(rnd()-.5));});if(!logic)setLogic(true);arp([65,70,75,77],.07,.5);};
  api.impulse=(mag=1)=>props.forEach(p=>Body.setVelocity(p.b,{x:p.b.velocity.x+(rnd()-.5)*4*mag,y:p.b.velocity.y-(3+rnd()*6)*mag}));
  api.build=build;
  build(); if(reduce){for(let i=0;i<600;i++)Engine.update(engine,16.7);sync();}
  return api;
})();
$('#reDrop').addEventListener('click',()=>kit.drop());
heroH.addEventListener('click',e=>{if(e.target.closest('#heroTog'))return;kit.impulse(1.2);arp([72,75,79],.06,.5);});
let lastSY=scrollY;addEventListener('scroll',()=>{const d=scrollY-lastSY;lastSY=scrollY;if(scrollY<H&&Math.abs(d)>40)kit.impulse(Math.min(1,Math.abs(d)/160));},{passive:true});

/* =================== 01 CRAFT — pull a proof: four plates come into register =================== */
(function(){
  const press=$('#press'), plates=$$('.plate',press), btn=$('#pressB'), st=$('#pressS');
  const BASE=[[-16,-10],[14,8],[6,16],[0,0]], F=[[-1,-.6],[1,.5],[.4,1],[0,0]];
  let ok=false, px=0, py=0, t0=performance.now(), vis=false;
  press.dataset.cur=fine?'Proof':'';
  function set(on){ok=on;press.classList.toggle('ok',on);btn.setAttribute('aria-pressed',on);btn.textContent=on?'Misregister':'Pull a proof';st.textContent=on?'In register':'Out of register';if(on){arp([60,67,72,76],.07,.6);plates.forEach(p=>p.style.transform='');}}
  btn.addEventListener('click',e=>{e.stopPropagation();set(!ok);});
  press.addEventListener('click',()=>set(!ok));
  press.addEventListener('pointermove',e=>{const r=press.getBoundingClientRect();px=(e.clientX-r.left)/r.width-.5;py=(e.clientY-r.top)/r.height-.5;});
  new IntersectionObserver(es=>es.forEach(e=>{vis=e.isIntersecting;if(vis)loop();}),{threshold:0}).observe(press);
  function loop(){if(!vis)return;if(!ok){const t=(performance.now()-t0)/1000, k=fine?1:0;
    plates.forEach((p,i)=>{const w=reduce?0:Math.sin(t*1.3+i*1.7)*4;const amp=1+Math.hypot(px,py)*2.4*k;p.style.transform=`translate(${(BASE[i][0]+F[i][0]*px*60*k)*amp*.6+w}px,${(BASE[i][1]+F[i][1]*py*60*k)*amp*.6-w}px)`;});}
    requestAnimationFrame(loop);}
})();

/* =================== 02 SYSTEM — chaos, then order =================== */
(function(){
  const sheet=$('#sheet'), cmps=$$('.cmp',sheet), ob=$('#orderB'), os=$('#orderS');
  let ordered=false;
  function scatter(){ordered=false;sheet.classList.add('chaos');
    cmps.forEach((c,i)=>{const s=W<600?.45:1;c.style.transform=`translate(${(rnd()-.5)*90*s}px,${(rnd()-.5)*70*s}px) rotate(${(rnd()-.5)*22}deg)`;c.style.transitionDelay=(i*.025)+'s';});
    ob.textContent='Bring order';os.textContent=`${cmps.length} components, no rules`;}
  function order(){ordered=true;sheet.classList.remove('chaos');cmps.forEach((c,i)=>{c.style.transitionDelay=(i*.04)+'s';c.style.transform='';});
    ob.textContent='Scatter it again';os.textContent='8pt grid · tokens · AA contrast';arp([62,65,69,72,74],.06,.6);}
  ob.addEventListener('click',()=>ordered?scatter():order());
  scatter();
  // auto-order once, a moment after it arrives — visitors who don't click still see the point
  let done=false;new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting&&!done){done=true;setTimeout(()=>{if(!ordered)order();},1800);}}),{threshold:.45}).observe(sheet);
  // accessibility & language controls
  const AR=$$('[data-ar]',sheet);
  $$('[data-dir]',sheet).forEach(b=>b.addEventListener('click',()=>{const d=b.dataset.dir;sheet.dir=d;$$('[data-dir]',sheet).forEach(x=>x.setAttribute('aria-pressed',x===b));AR.forEach(el=>el.textContent=el.dataset[d==='rtl'?'ar':'en']);pluck(d==='rtl'?67:72,.6,true);}));
  [['#sBig','big'],['#sHc','hc']].forEach(([id,c])=>{const b=$(id);b.addEventListener('click',()=>{const on=!sheet.classList.contains(c);sheet.classList.toggle(c,on);b.setAttribute('aria-pressed',on);pluck(on?74:65,.6,true);});});
})();

/* =================== 03 LUXURY — a deck of rooms; swipe or step through =================== */
(function(){
  const deck=$('#deck'), cards=$$('.card',deck), tabs=$$('#rtabs button'), cnt=$('#rcount'), nb=$('#rnext');
  let order=cards.map((_,i)=>i), busy=false;
  function lay(){order.forEach((ci,k)=>{const c=cards[ci];c.style.zIndex=10-k;c.style.opacity=k>2?0:1;
      c.style.transform=`translateY(${k*-18}px) scale(${1-k*.055}) rotate(${k===0?0:(k%2?2.5:-2)*k*.6}deg)`;c.setAttribute('aria-hidden',k!==0);c.dataset.cur=k===0&&fine?'Swipe':'';});
    const top=order[0];tabs.forEach((t,i)=>t.setAttribute('aria-selected',i===top));cnt.textContent=`0${top+1} / 04`;nb.textContent=top===3?'Back to room I →':'Next room →';}
  function fly(dir=-1){if(busy)return;busy=true;const c=cards[order[0]];c.style.transform=`translate(${dir*130}%,-6%) rotate(${dir*18}deg)`;c.style.opacity=0;pluck(67+order[0]*3,.6,true);
    setTimeout(()=>{order.push(order.shift());c.style.transition='none';lay();c.offsetWidth;c.style.transition='';busy=false;},420);}
  nb.addEventListener('click',()=>fly(-1));
  tabs.forEach((t,i)=>t.addEventListener('click',()=>{if(order[0]===i)return;while(order[0]!==i)order.push(order.shift());lay();pluck(67+i*3,.6,true);}));
  let sx=0,sy=0,dx=0,drag=null;
  cards.forEach(c=>{
    c.addEventListener('pointerdown',e=>{if(c!==cards[order[0]]||busy)return;drag=c;sx=e.clientX;sy=e.clientY;dx=0;c.setPointerCapture(e.pointerId);});
    c.addEventListener('pointermove',e=>{if(drag!==c)return;dx=e.clientX-sx;if(Math.abs(dx)<4)return;c.classList.add('drag');c.style.transform=`translateX(${dx}px) rotate(${dx/18}deg)`;});
    const end=()=>{if(drag!==c)return;drag=null;c.classList.remove('drag');if(Math.abs(dx)>80)fly(Math.sign(dx));else if(Math.abs(dx)<4)fly(-1);else lay();};
    c.addEventListener('pointerup',end);c.addEventListener('pointercancel',()=>{if(drag===c){drag=null;c.classList.remove('drag');lay();}});
  });
  lay();
})();

/* =================== 04 WORK — grouped by the story's chapters =================== */
// Edit this list to publish projects. ch: 1 craft · 2 system · 3 luxury
const GROUPS=[[1,'Craft','Graphic & brand · 2011 — 2016','#D6FF3D','#0F0F12'],[2,'System','Enterprise & government · 2016 — 2025','#2F3CFF','#FFFFFF'],[3,'Luxury','Dubai Sotheby’s · 2025 — now','#C7B6FF','#0F0F12']];
const WORK=[
 {ch:1,t:'Print & campaign layouts',c:'AffinityX · Pune',y:'2011',b:['Print ads, layouts and brand collateral to pixel-perfect standards.']},
 {ch:1,t:'Healthcare products',c:'DCT · Digital Convergence Technologies, Pune',y:'2015',b:['Led design and managed the company’s healthcare products after AffinityX.','Product screens, flows and brand assets kept consistent across the range.']},
 {ch:2,t:'Customer data CRM portal',c:'AT&T · via Tech Mahindra',y:'2016',b:['Filtering, mapping and managing customer data at enterprise scale.']},
 {ch:2,t:'Payment rule engine',c:'T-Mobile · via Tech Mahindra',y:'2016',b:['Rule-engine design for payment workflows, following SAP Fiori principles.']},
 {ch:2,t:'Finance automation with chatbot',c:'EY · via Tech Mahindra',y:'2016',b:['Chatbot-assisted service workflows built around intents and hand-offs.']},
 {ch:2,t:'Agent analytics & financial flows',c:'PHP Agency Inc. · USA',y:'2021',b:['Policy purchase, onboarding and client lifecycle journeys.','Dashboards for commissions, earnings and agent performance.']},
 {ch:2,t:'UAE Government Design System 2.0',c:'TDRA · via Conceptualize',y:'2023',b:['Federal design system for adoption across UAE government entities.','Foundations, components, patterns and accessibility guidelines.','Designed and launched designsystem.gov.ae.']},
 {ch:2,t:'Traffic control CRM portal',c:'Abu Dhabi Mobility · via Conceptualize',y:'2023',b:['Control-room portal inside the TAMM ecosystem.','Dashboards, live map, alarms and equipment health in one workspace.']},
 {ch:2,t:'MOHRE service platforms',c:'Ministry of Human Resources & Emiratisation',y:'2024',b:['Led UX/UI for web and mobile service journeys.','Submission, approval and status-tracking flows aligned with compliance.']},
 {ch:3,t:'Website management',c:'Dubai Sotheby’s International Realty',y:'2025',b:['Managing the brand’s website: page design, listing and content updates, and ongoing UX improvements.','Keeping every page as considered as the homes it presents.']},
 {ch:3,t:'Marketing campaigns',c:'Dubai Sotheby’s International Realty',y:'2025',b:['Campaign design for property launches and brand moments: landing pages, digital assets and social creative.','One consistent luxury look across every channel.']},
 {ch:3,t:'Luxury EDM system',c:'Dubai Sotheby’s International Realty',y:'2025',b:['Email newsletters and campaigns designed and built in HubSpot.','A reusable module set so every send stays on-brand.']},
 {ch:3,t:'Agent App for UHNW portfolios',c:'Dubai Sotheby’s International Realty',y:'2025',b:['Salesforce-based Agent App for portfolios across the UAE, KSA and UK.','CRM workflows for reservations, leads and the full deal lifecycle.']},
 {ch:3,t:'AI + HubSpot lead journeys',c:'Dubai Sotheby’s International Realty',y:'2025',b:['Journeys from first enquiry to agent hand-over.','AI-assisted summaries and next-best actions — a person approves each one.']}
];
$('#wgroups').innerHTML=GROUPS.map(([ch,name,sub,hc,hf])=>`<section class="wg" style="--hc:${hc}"><div class="wg-h"><b><i style="background:${hc}"></i><span>0${ch} ${name}</span></b><span class="m mu">${sub}</span></div>
<ul class="wl">${WORK.map((w,i)=>w.ch!==ch?'':`<li class="wr" style="--hf:${hf}"><button aria-expanded="false" aria-controls="wb${i}" ${fine?'data-cur="Open"':''}><span class="t">${esc(w.t)}</span><span class="c">${esc(w.c)}</span><span class="y m">${w.y}</span><span class="pl" aria-hidden="true"></span></button>
<div class="body" id="wb${i}"><div><div class="inner"><ul>${w.b.map(x=>'<li>'+esc(x)+'</li>').join('')}</ul><div class="soon"><span class="tagsoon m">Case study soon</span><a class="m" style="text-decoration:underline;text-underline-offset:4px" href="mailto:${EMAIL}?subject=${encodeURIComponent('Walkthrough: '+w.t)}">Request a walkthrough</a></div></div></div></div></li>`).join('')}</ul></section>`).join('');
$('#wgroups').addEventListener('click',e=>{const b=e.target.closest('.wr>button');if(!b)return;const li=b.parentElement,o=!li.classList.contains('open');$$('.wr').forEach(r=>{r.classList.remove('open');r.firstElementChild.setAttribute('aria-expanded','false');});li.classList.toggle('open',o);b.setAttribute('aria-expanded',o);pluck(o?69:62,.5,true);});

/* =================== CONTACT =================== */
$('#mail').onclick=async()=>{const c=$('#copied');try{await navigator.clipboard.writeText(EMAIL);c.textContent='Copied to clipboard';}catch(e){location.href='mailto:'+EMAIL;}setTimeout(()=>c.textContent='',2000);};

/* =================== 05 NOW — Ask MARLBS =================== */
const IDS=['hero','craft','system','luxury','work','contact'];
const go=n=>goTo(IDS[n]||'hero'), toContact=()=>goTo('contact');
let busyAI=false;
// assistant: a scripted guide that only knows MARLBS. With ANTHROPIC_API_KEY set on the server, live answers take over.
const K=[
 {re:/marlbs|studio|name|brand/i,a:'MARLBS is the design practice of Mustafa Kapadiya, a Senior UI/UX Product Designer in Dubai. Its idea: articulation with logic — making complex things feel simple.',act:[['Back to the top',()=>go(0)]]},
 {re:/\b(who|about|mustafa|yourself|intro)\b/i,a:'Mustafa has designed for fifteen years: print in Pune, enterprise UX at Tech Mahindra, the UAE Government Design System 2.0, and now luxury real estate at Dubai Sotheby’s International Realty.',act:[['Chapter 01 — Craft',()=>go(1)],['Selected work',()=>go(4)]]},
 {re:/graphic|print|pune|craft|typograph|affinity|dct|health/i,a:'It started in 2011 in Pune — four years in creative at AffinityX, then leading design and managing healthcare products at DCT. Grids, type and production craft still shape every screen.',act:[['Revisit Craft',()=>go(1)]],th:'craft'},
 {re:/gov|tdra|design system|uae|mohre|accessib|rtl|arabic|enterprise|at&t|t-mobile|\bey\b/i,a:'Enterprise UX for AT&T, T-Mobile and EY, then the UAE Government Design System 2.0 with TDRA — foundations, components, accessibility and designsystem.gov.ae — and MOHRE’s service journeys in Dubai.',act:[['Revisit System',()=>go(2)]],th:'system'},
 {re:/luxury|sotheby|real estate|property|edm|hubspot|salesforce|uhnw|agent|website|campaign|marketing/i,a:'At Dubai Sotheby’s International Realty he manages the website, designs marketing campaigns and luxury EDMs, and designs the Salesforce Agent App for UHNW portfolios plus the HubSpot lead journeys around it — AI suggests, a person decides.',act:[['Revisit Luxury',()=>go(3)]],th:'lux'},
 {re:/\bai\b|claude|process|how do you work|approach|tools?\b|figma/i,a:'Claude is a design partner, not a shortcut: research synthesis, UX writing and edge cases, prototypes in real code, and design QA. Day to day: Figma, Framer, Salesforce, HubSpot, HTML and CSS.'},
 {re:/work|project|portfolio|case/i,a:'Twelve projects across four eras, from the UAE Government Design System to the Sotheby’s Agent App. Full case studies are on their way.',act:[['Open the work',()=>go(4)]]},
 {re:/hire|contact|email|available|freelance|job|role|talk|phone/i,a:'Open to select collaborations. Email mhkapadiya@gmail.com or call +971 50 757 2153.',act:[['Contact',()=>toContact()]]},
 {re:/^(hi|hello|hey|salam|marhaba)/i,a:'Hello. Ask me about the craft, the systems, the luxury chapter, or how MARLBS designs with AI.'}
];

const CHIPS=['What is MARLBS?','Who is Mustafa?','The Government Design System','Luxury at Sotheby’s','How do you use AI?'];
const ans=$('#ans');
function addActs(acts){if(!acts||!acts.length)return;const d=document.createElement('div');d.className='acts';acts.forEach(([l,f])=>{const b=document.createElement('button');b.className='pill';b.textContent=l;b.onclick=f;d.appendChild(b);});ans.appendChild(d);}
function ask(q){if(!q.trim())return;if(busyAI){setTimeout(()=>ask(q),250);return;}if(liveAI){askLive(q.trim());return;}askScripted(q);}
function askScripted(q){
  const k=K.find(x=>x.re.test(q))||{a:'I only know MARLBS. Try asking about the craft chapter, the UAE Government Design System, the luxury work at Sotheby’s, or how AI fits in.'};
  busyAI=true; arp([67,71,74],.08,.4);
  ans.innerHTML=`<span class="q m">${esc(q)}</span><span class="tx"></span>`; const tx=$('.tx',ans), words=k.a.split(/(\s+)/); let i=0;
  const step=()=>{i++;tx.innerHTML=esc(words.slice(0,i).join(''))+'<span class="caret"></span>';if(i<words.length)setTimeout(step,reduce?0:22+rnd()*26);
    else{tx.textContent=k.a;busyAI=false;addActs(k.act&&k.act.map(([l,f])=>[l+' →',f]));}};
  setTimeout(step,reduce?0:380);}
let liveAI=false; const turns=[];
function setMode(){$('#aiMode').textContent=liveAI?'Live AI':'Demo answers';$('#aiMode').classList.toggle('live',liveAI);}
if(location.protocol.startsWith('http'))fetch('/api/ask',{method:'GET',cache:'no-store'}).then(r=>r.ok?r.json():null).then(j=>{liveAI=!!(j&&j.live);setMode();}).catch(()=>{});
const TAG=/\[\[(go|form):([a-z0-9]+)\]\]/gi, cleanAI=s=>s.replace(TAG,'').replace(/\[\[[^\]]*$/,'').trim();
const CHAP=['','Craft','System','Luxury','Work','Contact'];
async function askLive(q){
  turns.push({role:'user',content:q}); while(turns.length>10)turns.shift(); while(turns.length&&turns[0].role!=='user')turns.shift();
  ans.innerHTML=`<span class="q m">${esc(q)}</span><span class="tx">Thinking…</span>`; const tx=$('.tx',ans);
  busyAI=true; arp([67,71,74],.08,.4); let text='';
  try{
    const res=await fetch('/api/ask',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({messages:turns})});
    if(!res.ok||!res.body)throw new Error('http '+res.status);
    const rd=res.body.getReader(), dec=new TextDecoder();
    for(;;){const {done,value}=await rd.read();if(done)break;text+=dec.decode(value,{stream:true});tx.textContent=cleanAI(text)||'Thinking…';}
    if(!cleanAI(text))throw new Error('empty');
    turns.push({role:'assistant',content:text}); tx.textContent=cleanAI(text);
    const acts=[];let m;TAG.lastIndex=0;
    while((m=TAG.exec(text))){if(m[1].toLowerCase()==='go'){const n=+m[2];if(n>=1&&n<=5)acts.push([n===5?'Contact →':`0${n} ${CHAP[n]} →`,()=>n===5?toContact():go(n)]);}}
    addActs(acts);
  }catch(e){
    turns.pop(); busyAI=false;
    if(!text){liveAI=false;setMode();askScripted(q);return;}
    tx.textContent=cleanAI(text)+' …';
  }finally{busyAI=false;}
}
$('#askF').addEventListener('submit',e=>{e.preventDefault();const v=$('#askI').value;$('#askI').value='';ask(v);});
$('#chips').innerHTML=CHIPS.map(c=>`<button class="pill" type="button">${c}</button>`).join('');
$$('#chips .pill').forEach(c=>c.onclick=()=>ask(c.textContent));

/* =================== RESIZE =================== */
let rT=0, lastW=W;
function onResize(){W=innerWidth;H=innerHeight;fitHero();if(Math.abs(W-lastW)>40){lastW=W;kit.build&&kit.build();}}
addEventListener('resize',()=>{clearTimeout(rT);rT=setTimeout(onResize,150);});
fitHero(); if(document.fonts&&document.fonts.ready)document.fonts.ready.then(fitHero);
}
// Matter.js (physics for the hero kit) loads first; the page still works without it.
if(window.Matter)boot();else{const s=document.createElement('script');s.src='/vendor/matter.min.js';s.onload=boot;s.onerror=boot;document.head.appendChild(s);}
