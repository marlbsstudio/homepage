/* MARLBS — cinematic portfolio behaviour: chapters, 3D dot field, soundtrack, design-system playground, assistant.
   Projects: the WORK list. Scripted demo answers: const K=[ . */
(function(){
'use strict';
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches, fine=matchMedia('(pointer:fine)').matches;
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v, lerp=(a,b,t)=>a+(b-a)*t, eo=t=>1-Math.pow(1-t,3), eio=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const rnd=Math.random, EMAIL='mhkapadiya@gmail.com';
let W=innerWidth,H=innerHeight; const DPR=Math.min(devicePixelRatio||1,2);
let mx=W/2,my=H/2; addEventListener('pointermove',e=>{mx=e.clientX;my=e.clientY;},{passive:true});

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
  const b=$('#snd'); b.classList.toggle('on',on); b.setAttribute('aria-pressed',on); $('#sndL').textContent=on?'Music on':'Music off';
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

/* =================== CHAPTERS =================== */
const SCN=[
 {id:'s0',n:'00',t:'Intro',bg:'#111114',light:false,chord:[36,48,55,59,62,64],hint:'Scroll, swipe or press ↓ to begin'},
 {id:'s1',n:'01',t:'Craft',bg:'#FFD23F',light:true,chord:[33,45,52,55,59,60],hint:'Press & hold anywhere to build'},
 {id:'s2',n:'02',t:'System',bg:'#2D5BFF',light:false,chord:[29,41,48,52,57,59],hint:'Click anywhere to bring order'},
 {id:'s3',n:'03',t:'Luxury',bg:'#111114',light:false,chord:[38,50,57,61,64,66],hint:'Click to open the next room'},
 {id:'s4',n:'04',t:'Work',bg:'#F7F6F2',light:true,chord:[36,48,55,59,62,64],hint:'Scroll'},
 {id:'s5',n:'05',t:'Now & contact',bg:'#111114',light:false,chord:[28,40,47,50,54,55],hint:'Scroll'}
];
const scenes=SCN.map(s=>$('#'+s.id));
const scW=$('#scW'), scN=$('#scN'), nowblk=$('#nowblk'), topbg=$('#topbg');
SCN[4].sc=scW; SCN[5].sc=scN;
let cur=-1, navBusy=false;
const chordNow=()=>cur===3?lux.chord():SCN[Math.max(0,cur)].chord;
$('#dots').innerHTML=SCN.map((s,i)=>`<button data-go="${i}"><span>${s.n} — ${s.t}</span><i></i></button>`).join('');
const inContact=()=>cur===5&&scN.scrollTop>nowblk.offsetHeight-80;
function hud(){
  const s=SCN[cur];
  document.body.classList.toggle('light',cur===3?lux.isLight():cur===5?inContact():s.light);
  $$('#dots button').forEach((b,i)=>b.setAttribute('aria-current',i===cur));
  $('#count').textContent=`${s.n} / 05`; $('#prog').style.transform=`scaleX(${cur/5})`;
  $('#hintT').textContent=cur===3?lux.hint():s.hint;
  $('#nextL').textContent=cur<5?`Next — ${SCN[cur+1].t}`:'Back to start';
  $('#nextB .arr svg').style.transform=cur<5?'':'rotate(180deg)';
  topState();
}
// a solid strip behind the header while a long chapter scrolls, so the logo never sits on text
function topState(){const sc=SCN[cur]&&SCN[cur].sc;const on=!!(sc&&sc.scrollTop>12);topbg.classList.toggle('on',on);
  if(on)topbg.style.background=document.body.classList.contains('light')?'#F7F6F2':'#111114';}
[scW,scN].forEach(s=>s.addEventListener('scroll',()=>{if(cur===5){document.body.classList.toggle('light',inContact());orb.view({alpha:inContact()?0:1});}topState();},{passive:true}));
function activate(i){
  const prevI=cur;
  if(prevI>=0){const o=scenes[prevI];o.classList.remove('on','entering');SCN[prevI].leave&&SCN[prevI].leave();
    if(!reduce){o.classList.add('leaving');setTimeout(()=>{o.classList.remove('leaving');o.setAttribute('aria-hidden','true');},700);}else o.setAttribute('aria-hidden','true');}
  cur=i; document.body.dataset.s=i; const n=scenes[i]; n.classList.add('on'); if(!reduce){n.classList.remove('entering');void n.offsetWidth;n.classList.add('entering');}
  n.removeAttribute('aria-hidden'); SCN[i].enter&&SCN[i].enter(); hud(); pad();
  $('#bd').style.background=SCN[i].bg; document.body.classList.toggle('in-lux',i===3); chapterView(i);
}
function go(i,after){
  if(navBusy||i===cur||i<0||i>=SCN.length)return;
  navBusy=true; whoosh(); activate(i); after&&setTimeout(after,500);
  setTimeout(()=>{navBusy=false;},reduce?50:1100);
}
function next(e){if(navBusy)return;const s=SCN[cur];if(s.next&&s.next(e))return;go(cur<5?cur+1:0);}
function prev(){if(navBusy)return;const s=SCN[cur];if(s.prev&&s.prev())return;go(cur-1);}
document.addEventListener('click',e=>{const b=e.target.closest('[data-go]');if(b){e.preventDefault();e.stopPropagation();go(+b.dataset.go);}},true);
$('#nextB').addEventListener('click',e=>{e.stopPropagation();next();});
const toContact=()=>{const f=()=>scN.scrollTo({top:nowblk.offsetHeight,behavior:reduce?'auto':'smooth'});cur===5?f():go(5,f);};
$('#ctaContact').addEventListener('click',e=>{e.stopPropagation();toContact();});
$('#toContact').addEventListener('click',toContact);
$('#toNow').addEventListener('click',()=>go(5));
// wheel / keys / swipe — long chapters scroll natively, then hand over at their edges
const atTop=sc=>sc.scrollTop<=1, atBot=sc=>sc.scrollTop+sc.clientHeight>=sc.scrollHeight-2;
let wAcc=0,wLock=0,edgeT=0;
addEventListener('wheel',e=>{
  if(!gateDone)return; const sc=SCN[cur].sc, now=performance.now();
  if(sc){const up=e.deltaY<0; if((up&&!atTop(sc))||(!up&&!atBot(sc))){edgeT=now;return;} if(now-edgeT<450)return;}
  e.preventDefault(); if(now<wLock){wAcc=0;return;}
  wAcc+=e.deltaY; if(Math.abs(wAcc)>45){const dir=wAcc>0;wAcc=0;if(cur===5&&dir)return;(dir?next:prev)();wLock=now+1300;}
},{passive:false});
addEventListener('keydown',e=>{
  if(!gateDone||/INPUT|TEXTAREA/.test(document.activeElement.tagName))return;
  if(cur===1&&(e.key===' '||e.key==='Enter')){e.preventDefault();craft.hold(true);return;}
  const sc=SCN[cur].sc;
  if(['ArrowDown','PageDown',' '].includes(e.key)){if(sc&&!atBot(sc))return;if(cur===5)return;e.preventDefault();next();}
  else if(['ArrowUp','PageUp'].includes(e.key)){if(sc&&!atTop(sc))return;e.preventDefault();prev();}
});
addEventListener('keyup',e=>{if(cur===1&&(e.key===' '||e.key==='Enter'))craft.hold(false);});
let ts=null;
addEventListener('touchstart',e=>{const sc=SCN[cur]&&SCN[cur].sc;ts={x:e.touches[0].clientX,y:e.touches[0].clientY,top:sc?atTop(sc):true,bot:sc?atBot(sc):true};},{passive:true});
addEventListener('touchend',e=>{if(!ts||!gateDone)return;const dx=e.changedTouches[0].clientX-ts.x,dy=ts.y-e.changedTouches[0].clientY,st=ts;ts=null;
  if(Math.abs(dy)<60||Math.abs(dy)<Math.abs(dx)*1.3)return;
  if(document.activeElement&&/INPUT/.test(document.activeElement.tagName))return;
  if(SCN[cur].sc){if(dy<0&&st.top)prev();else if(dy>0&&st.bot&&cur<5)next();return;}
  dy>0?next():prev();},{passive:true});

/* =================== CURSOR =================== */
const curEl=$('.cur'), curR=$('#curR'), curL=$('#curL'); const CIRC=163.4;
let cx_=mx,cy_=my;
function cursorFrame(){
  if(!fine||reduce)return; cx_+=(mx-cx_)*.24; cy_+=(my-cy_)*.24; curEl.style.transform=`translate(${cx_}px,${cy_}px)`;
  let label='',ring=false,prog=0; const over=document.elementFromPoint(mx,my), ui=over&&over.closest('button,a,input,.copy p');
  if(!ui){if(cur===1&&!craft.done){label=craft.holding?'Building…':'Hold';ring=true;prog=craft.P;}
    else if(cur===1)label=craft.grabbing?'Stretch':'Drag';
    else if(cur===2&&!sys.ordered)label='Click';
    else if(cur===2&&over&&over.closest('#sheet .cmp'))label=sys.dragging?'Drop to swap':'Drag';
    else if(cur===3&&!(over&&over.closest('.rbar')))label=lux.atEnd()?'Next chapter':'Open';
    else if(cur===5&&over&&over.id==='pcv')label='Drag · Click';}
  curEl.classList.toggle('lab',!!label); curL.textContent=label; curEl.classList.toggle('ring',ring); curR.style.strokeDashoffset=CIRC*(1-prog);
}
if(!fine||reduce)curEl.remove();

/* =================== 00 INTRO =================== */
const wm=$('#wordmark'), wl=$$('#wordmark span');
function fitWM(){wm.style.fontSize='100px';const w=wl.reduce((s,l)=>s+l.getBoundingClientRect().width,0);const gut=parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--gut'))||30;wm.style.fontSize=Math.min((W-2*gut)/w*100*.98,H*.42)+'px';}
const intro={frame(now){
  wl.forEach((l,i)=>{const r=l.getBoundingClientRect(),cxl=r.left+r.width/2,cyl=r.top+r.height/2,d=Math.hypot(mx-cxl,(my-cyl)*1.4);
    const near=Math.exp(-(d*d)/(2*Math.pow(W*.12,2))), idle=Math.sin(now/900-i*.7)*.5+.5;
    const w=fine?260+near*640+idle*80:300+idle*500; l.style.setProperty('--w',w.toFixed(0));});
}};
SCN[0].enter=()=>{$$('#s0 [data-f]').forEach((el,i)=>{el.classList.remove('show');setTimeout(()=>el.classList.add('show'),900+i*140);});};
/* =================== ONE VISUAL LANGUAGE — a single 3D dot field that travels through every chapter =================== */
const orb=(function(){
  const cv=$('#gl'); let gl=null; try{gl=cv.getContext('webgl',{premultipliedAlpha:true,alpha:true,antialias:false});}catch(e){}
  const N=W<760?2800:5200;
  const P3=new Float32Array(N*3),TG=new Float32Array(N*3),spd=new Float32Array(N),seed=new Float32Array(N),acc=new Uint8Array(N),
        dx=new Float32Array(N),dy=new Float32Array(N),vx=new Float32Array(N),vy=new Float32Array(N),SX=new Float32Array(N),SY=new Float32Array(N),GW=new Float32Array(N),GX=new Float32Array(N),GY=new Float32Array(N),
        data=new Float32Array(N*7);
  for(let i=0;i<N;i++){spd[i]=.035+rnd()*.06;seed[i]=rnd()*6.283;acc[i]=rnd()<.12?1+((rnd()*3)|0):0;}
  for(let i=0;i<N*3;i++)P3[i]=(rnd()-.5)*5;
  /* ---------- shape helpers ---------- */
  const seg=[], put=(a,i,x,y,z)=>{a[i*3]=x;a[i*3+1]=y;a[i*3+2]=z;};
  function fromParts(parts){ // parts: [{w:weight, f:()=>[x,y,z]}]
    const a=new Float32Array(N*3), tot=parts.reduce((s,p)=>s+p.w,0); let i=0;
    parts.forEach((p,k)=>{const n=k===parts.length-1?N-i:Math.round(N*p.w/tot);for(let j=0;j<n&&i<N;j++,i++){const v=p.f();put(a,i,v[0],v[1],v[2]);}});
    return a;
  }
  function edges(segs){const L=segs.map(s=>Math.hypot(s[3]-s[0],s[4]-s[1],s[5]-s[2])),T=L.reduce((a,b)=>a+b,0);
    return()=>{let r=rnd()*T,k=0;while(r>L[k]&&k<L.length-1){r-=L[k];k++;}const s=segs[k],t=rnd(),j=.006;return[s[0]+(s[3]-s[0])*t+(rnd()-.5)*j,s[1]+(s[4]-s[1])*t+(rnd()-.5)*j,s[2]+(s[5]-s[2])*t+(rnd()-.5)*j];};}
  function box(x0,y0,z0,x1,y1,z1){return[[x0,y0,z0,x1,y0,z0],[x1,y0,z0,x1,y0,z1],[x1,y0,z1,x0,y0,z1],[x0,y0,z1,x0,y0,z0],[x0,y1,z0,x1,y1,z0],[x1,y1,z0,x1,y1,z1],[x1,y1,z1,x0,y1,z1],[x0,y1,z1,x0,y1,z0],[x0,y0,z0,x0,y1,z0],[x1,y0,z0,x1,y1,z0],[x1,y0,z1,x1,y1,z1],[x0,y0,z1,x0,y1,z1]];}
  function arc(cx,cy,z,r,a0,a1,n=12){const s=[];for(let k=0;k<n;k++){const t0=a0+(a1-a0)*k/n,t1=a0+(a1-a0)*(k+1)/n;s.push([cx+Math.cos(t0)*r,cy+Math.sin(t0)*r,z,cx+Math.cos(t1)*r,cy+Math.sin(t1)*r,z]);}return s;}
  const rect=(x0,y0,x1,y1,z)=>[[x0,y0,z,x1,y0,z],[x1,y0,z,x1,y1,z],[x1,y1,z,x0,y1,z],[x0,y1,z,x0,y0,z]];
  /* ---------- the forms ---------- */
  const SH={};
  SH.sphere=(()=>{const a=new Float32Array(N*3);for(let i=0;i<N;i++){const q=i+.5,ph=Math.acos(1-2*q/N),th=Math.PI*(1+Math.sqrt(5))*q;put(a,i,Math.cos(th)*Math.sin(ph),Math.sin(th)*Math.sin(ph),Math.cos(ph));}return a;})();
  SH.think=fromParts([{w:1,f:()=>{const u=rnd()*6.283,v=rnd()*6.283,R=.78,r=.2+rnd()*.05;return[(R+r*Math.cos(v))*Math.cos(u),r*Math.sin(v)*1.4,(R+r*Math.cos(v))*Math.sin(u)];}}]);
  const nx=W<760?70:104, nz=Math.ceil(N/nx);
  SH.wave=(()=>{const a=new Float32Array(N*3);for(let i=0;i<N;i++){const gx=i%nx,gz=(i/nx)|0;put(a,i,(gx/(nx-1)-.5)*3.6,0,(gz/(nz-1)-.5)*2.2);}return a;})();
  // design-system lattice: a 3D grid of lines, like spacing tokens made physical
  SH.lattice=(()=>{const s=[],n=4,h=.9;for(let i=0;i<=n;i++)for(let j=0;j<=n;j++){const a=-h+2*h*i/n,b=-h+2*h*j/n;s.push([-h,a,b,h,a,b],[a,-h,b,a,h,b],[a,b,-h,a,b,h]);}return fromParts([{w:1,f:edges(s)}]);})();
  SH.skyline=(()=>{const T=[[-.95,.14,.62],[-.76,.12,.98],[-.58,.18,.5],[-.36,.13,1.25],[-.16,.2,.8],[.06,.1,1.72],[.24,.17,.92],[.44,.13,1.18],[.63,.19,.58],[.84,.13,.78]],s=[];
    T.forEach(([x,w,h])=>{s.push(...box(x-w/2,-.86,-.08,x+w/2,-.86+h,.08));for(let y=-.76;y<-.86+h-.05;y+=.12)s.push([x-w/2,y,.08,x+w/2,y,.08]);});
    s.push([.06,.86,0,.06,1.06,0]);
    const water=()=>{const x=(rnd()-.5)*2.2;return[x,-.98-rnd()*.05,(rnd()-.5)*.6];};
    return fromParts([{w:.86,f:edges(s)},{w:.14,f:water}]);})();
  SH.pages=(()=>{const s=[];[[-.36,.3,-.5],[-.18,.15,-.25],[0,0,0]].forEach(([ox,oy,z])=>s.push(...rect(-.55+ox,-.8+oy,.55+ox,.8+oy,z)));
    s.push(...arc(0,.2,0,.24,0,Math.PI,16),[-.24,.2,0,-.24,-.12,0],[.24,.2,0,.24,-.12,0],[-.45,.62,0,.45,.62,0],[-.4,-.28,0,.4,-.28,0],[-.32,-.4,0,.32,-.4,0],[-.36,-.52,0,.36,-.52,0]);
    s.push(...rect(-.18,-.72,.18,-.62,0));return fromParts([{w:1,f:edges(s)}]);})();
  SH.villa=(()=>{const s=[...box(-.95,-.62,-.45,.95,-.02,.45),...box(-.55,-.02,-.32,.75,.42,.32),...box(-1.05,-.04,-.52,1.05,.02,.52),...box(-.65,.42,-.4,.85,.47,.4)];
    for(let k=0;k<5;k++){const cx=-.72+k*.36;s.push(...arc(cx,-.24,.45,.11,0,Math.PI,8),[cx-.11,-.24,.45,cx-.11,-.62,.45],[cx+.11,-.24,.45,cx+.11,-.62,.45]);}
    s.push(...[[-.7,-.62,.65,.7,-.62,.65],[.7,-.62,.65,.7,-.62,1.05],[.7,-.62,1.05,-.7,-.62,1.05],[-.7,-.62,1.05,-.7,-.62,.65]]);
    return fromParts([{w:1,f:edges(s)}]);})();
  SH.lead=(()=>{const bubble=()=>{const u=rnd()*6.283,v=Math.acos(2*rnd()-1);return[-.42+Math.sin(v)*Math.cos(u)*.5,.36+Math.cos(v)*.34,Math.sin(v)*Math.sin(u)*.3];};
    const ring=()=>{const u=rnd()*6.283,v=rnd()*6.283,R=.38,r=.06;return[.5+(R+r*Math.cos(v))*Math.cos(u),-.42+(R+r*Math.cos(v))*Math.sin(u),r*Math.sin(v)];};
    const link=()=>{const t=rnd();return[-.2+t*.4+(rnd()-.5)*.01,.05-t*.3+Math.sin(t*Math.PI)*.12,0];};
    const tick=edges([[.38,-.42,0,.47,-.52,0],[.47,-.52,0,.64,-.3,0]]);
    return fromParts([{w:.5,f:bubble},{w:.36,f:ring},{w:.06,f:link},{w:.08,f:tick}]);})();
  SH.plan=(()=>{const W_=[[-1,-.7,1,-.7],[1,-.7,1,.7],[1,.7,-1,.7],[-1,.7,-1,-.7],[-.1,-.7,-.1,-.15],[-.1,.15,-.1,.7],[-1,0,-.45,0],[-.25,0,-.1,0],[.4,.1,.4,.7],[-.1,.1,.55,.1],[.75,.1,1,.1]];
    const wall=()=>{const w=W_[(rnd()*W_.length)|0],t=rnd();return[w[0]+(w[2]-w[0])*t,rnd()*.16,w[1]+(w[3]-w[1])*t];};
    const doors=edges([...arc(-.45,0,0,.2,0,Math.PI/2,6).map(s=>[s[0],0,s[1],s[3],0,s[4]])]);
    const terrace=()=>{const x=(rnd()-.5)*2;return[x,0,.95+(rnd()-.5)*.02];};
    return fromParts([{w:.82,f:wall},{w:.06,f:doors},{w:.12,f:terrace}]);})();
  // CRAFT: letters sampled from the word, ordered bottom-up so holding builds it layer by layer
  SH.craft=new Float32Array(N*3); const LOOSE=new Float32Array(N*3);
  function buildCraft(){
    const c=document.createElement('canvas'),o=c.getContext('2d'),w=1200,h=360;c.width=w;c.height=h;o.font='800 300px Montserrat';o.textAlign='center';o.textBaseline='middle';o.fillStyle='#000';
    const mw=o.measureText('CRAFT').width,fs=300*Math.min(1,(w*.96)/mw);o.font=`800 ${fs}px Montserrat`;o.fillText('CRAFT',w/2,h/2);
    const d=o.getImageData(0,0,w,h).data,pts=[];let guard=0;
    while(pts.length<N&&guard<N*80){guard++;const x=(rnd()*w)|0,y=(rnd()*h)|0;if(d[(y*w+x)*4+3]>128)pts.push([(x/w-.5)*2,-(y/h-.5)*2*(h/w),(rnd()-.5)*.06]);}
    while(pts.length<N)pts.push(pts[(rnd()*pts.length)|0]||[0,0,0]);
    pts.sort((a,b)=>a[1]-b[1]);
    pts.forEach((p,i)=>put(SH.craft,i,p[0],p[1],p[2]));
    for(let i=0;i<N;i++)put(LOOSE,i,(rnd()-.5)*3.2,(rnd()-.5)*1.6,(rnd()-.5)*1.4);
  }
  /* ---------- chapter views ---------- */
  const C=h=>[parseInt(h.slice(1,3),16)/255,parseInt(h.slice(3,5),16)/255,parseInt(h.slice(5,7),16)/255];
  const WH='#F7F6F2',INK='#111114',Y='#FFD23F',B='#2D5BFF',CO='#FF5A36',MI='#22D3A0',LI='#B9A6FF';
  const v={cx:.5,cy:.5,R:.3,rx:-.3,ry:0,alpha:0,base:C(WH),acc:[C(Y),C(B),C(CO)],size:1};
  let tgt={...v}, shape='sphere', spin=.003, rotY=0, rotX=-.3, vRot=0, vTilt=0, dragR=null;
  function view(o){tgt=Object.assign({},tgt,o);if(o.base)tgt.base=C(o.base);if(o.acc)tgt.acc=o.acc.map(C);if(o.shape)shape=o.shape;if(o.spin!=null)spin=o.spin;if(o.rx!=null)tgt.rx=o.rx;}
  /* ---------- craft state ---------- */
  const craft={P:0,holding:false,done:false,doneT:0,grab:null,last:0,step:-1};
  /* ---------- GL ---------- */
  let buf,U;
  if(gl){try{
    const vs='attribute vec2 p;attribute float s;attribute vec4 c;uniform vec2 R;varying vec4 vc;void main(){gl_Position=vec4(p.x/R.x*2.-1.,1.-p.y/R.y*2.,0.,1.);gl_PointSize=s;vc=c;}';
    const fs='precision mediump float;varying vec4 vc;void main(){float r=length(gl_PointCoord-.5);float a=smoothstep(.5,.3,r)*vc.a;gl_FragColor=vec4(vc.rgb*a,a);}';
    const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw gl.getShaderInfoLog(o);return o;};
    const pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,vs));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,fs));gl.linkProgram(pr);gl.useProgram(pr);
    buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,data.byteLength,gl.DYNAMIC_DRAW);
    const L=n=>gl.getAttribLocation(pr,n);
    gl.enableVertexAttribArray(L('p'));gl.vertexAttribPointer(L('p'),2,gl.FLOAT,false,28,0);gl.enableVertexAttribArray(L('s'));gl.vertexAttribPointer(L('s'),1,gl.FLOAT,false,28,8);gl.enableVertexAttribArray(L('c'));gl.vertexAttribPointer(L('c'),4,gl.FLOAT,false,28,12);
    U=gl.getUniformLocation(pr,'R');gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.clearColor(0,0,0,0);
  }catch(e){console.warn(e);gl=null;}}
  function size(){if(!gl)return;cv.width=W*DPR;cv.height=H*DPR;gl.viewport(0,0,cv.width,cv.height);gl.uniform2f(U,cv.width,cv.height);}
  /* ---------- interaction ---------- */
  function grabStart(x,y){const R=Math.max(110,Math.min(W,H)*.16);craft.grab={x,y};for(let i=0;i<N;i++){const d=Math.hypot(SX[i]-x,SY[i]-y);GW[i]=d<R?Math.pow(1-d/R,1.5):0;GX[i]=dx[i];GY[i]=dy[i];}pluck(67,.6,true);}
  function grabEnd(){if(!craft.grab)return;craft.grab=null;GW.fill(0);arp([72,67,64],.06,.5);}
  function burst(){for(let i=0;i<N;i++){const a=rnd()*6.283,f=12+rnd()*34;vx[i]+=Math.cos(a)*f;vy[i]+=Math.sin(a)*f;}arp([76,79,83],.06,.5);}
  function rotStart(x){dragR={x,m:0};} function rotMove(x,y){if(!dragR)return;const d=x-dragR.x;dragR.m+=Math.abs(d);vRot=d*.0024;dragR.x=x;} function rotEnd(){const m=dragR?dragR.m:99;dragR=null;return m<6;}
  /* ---------- frame ---------- */
  let lastT=0;
  function frame(now){
    const dt=Math.min(.05,(now-(lastT||now))/1000); lastT=now;
    for(const k of ['cx','cy','R','rx','alpha','size'])v[k]+=(tgt[k]-v[k])*.06;
    for(let k=0;k<3;k++){v.base[k]+=(tgt.base[k]-v.base[k])*.06;for(let j=0;j<3;j++)v.acc[j][k]+=(tgt.acc[j][k]-v.acc[j][k])*.05;}
    // craft progress
    if(shape==='craft'&&cur===1){
      if(craft.holding&&!craft.done){craft.P=Math.min(1,craft.P+dt/(reduce?.3:3.4));const st=Math.floor(craft.P*24);if(st>craft.step){craft.step=st;pluck(PENTA[st%PENTA.length],.45,true);}}
      if(craft.P>=1&&!craft.done){craft.done=true;craft.doneT=now;craft.holding=false;$('#craftP').classList.add('show');$('#holdui').style.opacity=0;arp([60,64,67,71,72,76],.11,.9);if(cur===1)$('#hintT').textContent='Built. Hover to push the letters · drag to stretch them';}
      $('#holdR').style.strokeDashoffset=163.4*(1-craft.P);if(!craft.done)$('#holdT').textContent=craft.P>0?`Building · ${Math.round(craft.P*100)}%`:'Press & hold to build';
    }
    if(!gl)return;
    if(!dragR){vRot+=((busyAI?.03:spin)-vRot)*.03;} rotY+=vRot; rotX+=(v.rx+(cur===2||cur===1?(my/H-.5)*-.25:0)-rotX)*.05;
    const ry=rotY+(cur===1||cur===2?(mx/W-.5)*.5:0);
    const cY=Math.cos(ry),sY=Math.sin(ry),cX=Math.cos(rotX),sX=Math.sin(rotX),T=now/1000,CAM=3.4,F=CAM*.92;
    const narrow=W<760, Rp=Math.min(W,H)*v.R*(shape==='craft'?(narrow?1.15:1.9):1), ccx=W*v.cx, ccy=H*v.cy;
    const src=shape==='craft'?SH.craft:SH[shape]||SH.sphere, RR=Math.max(70,Math.min(W,H)*.1), gdx=craft.grab?mx-craft.grab.x:0, gdy=craft.grab?my-craft.grab.y:0;
    let o=0;
    for(let i=0;i<N;i++){const i3=i*3,k=spd[i];
      let tx=src[i3],ty=src[i3+1],tz=src[i3+2];
      if(shape==='craft'&&cur===1&&i/N>craft.P){tx=LOOSE[i3]+Math.sin(T*.5+seed[i])*.04;ty=LOOSE[i3+1]+Math.cos(T*.4+seed[i])*.04;tz=LOOSE[i3+2];}
      if(shape==='wave'){ty=Math.sin(tx*2.1+T*.9)*.1+Math.cos(tz*3.1-T*.7)*.08+Math.sin((tx+tz)*1.3+T*.4)*.05;}
      P3[i3]+=(tx-P3[i3])*k;P3[i3+1]+=(ty-P3[i3+1])*k;P3[i3+2]+=(tz-P3[i3+2])*k;
      const br=1+(shape==='sphere'||shape==='think'?.03*Math.sin(T*1.3+seed[i]+P3[i3+1]*3)+(busyAI?.05*Math.sin(T*9+seed[i]*3):0):0);
      const X=P3[i3]*br,Y=P3[i3+1]*br,Z=P3[i3+2]*br,x1=X*cY+Z*sY,z1=-X*sY+Z*cY,y1=Y*cX-z1*sX,z2=Y*sX+z1*cX,per=F/(CAM-z2);
      let sx=ccx+x1*per*Rp, sy=ccy-y1*per*Rp;
      if(craft.grab&&GW[i]>0&&shape==='craft'&&cur===1){vx[i]+=(GX[i]+gdx*GW[i]-dx[i])*.3;vy[i]+=(GY[i]+gdy*GW[i]-dy[i])*.3;}
      else{const ex=sx+dx[i]-mx,ey=sy+dy[i]-my,d2=ex*ex+ey*ey;if(fine&&!reduce&&d2<RR*RR&&d2>.01){const d=Math.sqrt(d2),f=(1-d/RR)*2.8;vx[i]+=ex/d*f;vy[i]+=ey/d*f;}
        vx[i]+=-dx[i]*.035;vy[i]+=-dy[i]*.035;}
      vx[i]*=.86;vy[i]*=.86;dx[i]+=vx[i];dy[i]+=vy[i];sx+=dx[i];sy+=dy[i];SX[i]=sx;SY[i]=sy;
      const depth=clamp((z2+1.2)/2.4),a=acc[i],c=a?v.acc[a-1]:v.base;
      let al=(a?.6+depth*.4:.18+depth*.72)*v.alpha;
      if(shape==='craft'&&cur===1&&i/N>craft.P)al*=.35;
      if(shape==='craft'&&cur===1&&craft.done){const w=((now-craft.doneT)/1600)-((sx/W));if(w>0&&w<.3){const cc=v.acc[Math.floor(w/.3*3)%3];data[o++]=sx*DPR;data[o++]=sy*DPR;data[o++]=(1.4+depth*2)*per*DPR*v.size;data[o++]=cc[0];data[o++]=cc[1];data[o++]=cc[2];data[o++]=al;continue;}}
      data[o++]=sx*DPR;data[o++]=sy*DPR;data[o++]=(1.1+depth*1.9+(a?.8:0))*per*DPR*v.size;data[o++]=c[0];data[o++]=c[1];data[o++]=c[2];data[o++]=al;}
    gl.clear(gl.COLOR_BUFFER_BIT);gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferSubData(gl.ARRAY_BUFFER,0,data);gl.drawArrays(gl.POINTS,0,N);
  }
  return{size,frame,view,buildCraft,craft,grabStart,grabEnd,burst,rotStart,rotMove,rotEnd,get shape(){return shape},set shape(s){shape=s;}};
})();
let busyAI=false, aiTheme='sphere';
const AISHAPE={sphere:'sphere',craft:'craft',system:'lattice',lux:'villa'};
// per-chapter forms (light text chapters get ink dots, dark ones get light dots)
function chapterView(i){
  const n=W<760;
  if(i===0)orb.view({shape:'wave',cx:.5,cy:n?.72:.7,R:n?.5:.62,rx:-.62,spin:0,alpha:1,base:'#F7F6F2',acc:['#FFD23F','#2D5BFF','#FF5A36'],size:1});
  if(i===1)orb.view({shape:'craft',cx:.5,cy:n?.3:.4,R:.3,rx:0,spin:0,alpha:1,base:'#111114',acc:['#2D5BFF','#FF5A36','#111114'],size:1.25});
  if(i===2)orb.view({shape:'lattice',cx:n?.5:.68,cy:n?.3:.52,R:n?.32:.36,rx:-.42,spin:.0022,alpha:.75,base:'#FFFFFF',acc:['#FFD23F','#22D3A0','#FFFFFF'],size:1});
  if(i===3)lux.applyView();
  if(i===4)orb.view({alpha:0});
  if(i===5){orb.view({shape:busyAI?'think':AISHAPE[aiTheme]||'sphere',rx:-.25,spin:.004,alpha:inContact()?0:1,base:'#F7F6F2',acc:['#FFD23F','#2D5BFF','#FF5A36'],size:1});nowLayout();}
}

/* craft facade: press & hold builds the word from the dot field; once built, drag to stretch */
const craft={hold(on){if(!orb.craft.done)orb.craft.holding=on;},get P(){return orb.craft.P},get done(){return orb.craft.done},get holding(){return orb.craft.holding},get grabbing(){return !!orb.craft.grab}};
$('#s1').addEventListener('pointerdown',e=>{if(e.target.closest('button,a'))return;if(!orb.craft.done)craft.hold(true);else orb.grabStart(e.clientX,e.clientY);});
addEventListener('pointerup',()=>{craft.hold(false);orb.grabEnd();});
addEventListener('pointercancel',()=>{craft.hold(false);orb.grabEnd();});
SCN[1].leave=()=>craft.hold(false);

/* =================== 02 SYSTEM — click to structure =================== */
const sys=(function(){
  const sc=$('#s2'), sheet=$('#sheet'), wrap=$('.sheet-wrap'); let ordered=false, sel=null, drag=null;
  const cmps=()=>$$('.cmp',sheet).filter(c=>c.offsetParent!==null);
  function scatter(){
    ordered=false; deselect(); sc.classList.remove('ordered'); $('#sysP').classList.remove('show'); $('#again').classList.remove('show');
    const els=cmps(); els.forEach(e=>{e.style.transition='none';e.style.transform='';});
    const rects=els.map(e=>e.getBoundingClientRect()), b=wrap.getBoundingClientRect();
    // chaos stays inside the sheet's own column, so the chapter text is never covered
    const L=b.left, T=Math.max(70,b.top-20), Wd=b.width, Ht=Math.min(H-170,b.height+40);
    els.forEach((e,i)=>{const r=rects[i],tx=L+rnd()*Math.max(10,Wd-r.width),ty=T+rnd()*Math.max(10,Ht-r.height),rot=(rnd()-.5)*36,s=.8+rnd()*.25;
      e.style.transform=`translate3d(${tx-r.left}px,${ty-r.top}px,${((rnd()-.5)*320).toFixed(0)}px) rotateX(${((rnd()-.5)*40).toFixed(1)}deg) rotateY(${((rnd()-.5)*50).toFixed(1)}deg) rotate(${rot}deg) scale(${s})`;
      const inn=e.firstElementChild;inn.style.setProperty('--fd',(-rnd()*6)+'s');inn.style.setProperty('--fx',((rnd()-.5)*20)+'px');inn.style.setProperty('--fy',((rnd()-.5)*20)+'px');inn.style.setProperty('--fr',((rnd()-.5)*5)+'deg');});
    if(cur===2)$('#hintT').textContent=SCN[2].hint;
  }
  function order(){
    if(ordered)return; ordered=true; sc.classList.add('ordered');
    cmps().forEach((e,i)=>{e.style.transition=`transform ${reduce?.01:1.3}s cubic-bezier(.19,1,.22,1) ${reduce?0:i*45+rnd()*120}ms`;e.style.transform='';});
    arp([53,57,60,64,65,69,72],.085,.85);
    setTimeout(()=>{$('#sysP').classList.add('show');$('#again').classList.add('show');$('#hintT').textContent='Select & drag any component to rearrange · switch LTR ↔ RTL';},700);
  }
  function flip(fn,dur=1){const els=cmps(),f=els.map(e=>e.getBoundingClientRect());fn();const l=els.map(e=>e.getBoundingClientRect());
    els.forEach((e,i)=>{e.style.transition='none';e.style.transform=`translate(${f[i].left-l[i].left}px,${f[i].top-l[i].top}px)`;});
    requestAnimationFrame(()=>requestAnimationFrame(()=>els.forEach((e,i)=>{e.style.transition=`transform ${reduce?.01:dur}s cubic-bezier(.19,1,.22,1) ${i*20}ms`;e.style.transform='';})));}
  function select(c){if(sel&&sel!==c)sel.classList.remove('sel');sel=c;c.classList.add('sel');}
  function deselect(){if(sel)sel.classList.remove('sel');sel=null;}
  function swap(a,b){const tmp=document.createElement('i');a.before(tmp);b.before(a);tmp.replaceWith(b);}
  // scattered: a click anywhere brings order
  sc.addEventListener('click',e=>{if(e.target.closest('button,a'))return;if(!ordered)order();else if(!e.target.closest('.cmp'))deselect();});
  // ordered: select & drag to swap places
  sheet.addEventListener('pointerdown',e=>{
    if(!ordered)return; const c=e.target.closest('.cmp'); if(!c||e.target.closest('.ctl button'))return;
    e.preventDefault(); select(c); drag={c,x:e.clientX,y:e.clientY,moved:false,t:null}; try{c.setPointerCapture(e.pointerId);}catch(_){}
  });
  sheet.addEventListener('pointermove',e=>{
    if(!drag)return; const dx=e.clientX-drag.x, dy=e.clientY-drag.y;
    if(!drag.moved&&Math.hypot(dx,dy)<5)return;
    if(!drag.moved){drag.moved=true;drag.c.classList.add('lifted');pluck(67,.4,true);}
    drag.c.style.transition='none'; drag.c.style.transform=`translate(${dx}px,${dy}px) rotate(${clamp(dx/40,-3,3)}deg) scale(1.03)`;
    drag.c.style.pointerEvents='none'; const under=document.elementFromPoint(e.clientX,e.clientY); drag.c.style.pointerEvents='';
    const t=under&&under.closest('#sheet .cmp'); const nt=t&&t!==drag.c?t:null;
    if(nt!==drag.t){drag.t&&drag.t.classList.remove('target');drag.t=nt;nt&&(nt.classList.add('target'),pluck(72,.25));}
  });
  const end=()=>{
    if(!drag)return; const {c,t,moved}=drag; drag=null; c.classList.remove('lifted');
    if(moved&&t){t.classList.remove('target');flip(()=>swap(c,t),.8);arp([64,69],.07,.6);}
    else if(moved){c.style.transition='transform .7s cubic-bezier(.19,1,.22,1)';c.style.transform='';}
  };
  sheet.addEventListener('pointerup',end); sheet.addEventListener('pointercancel',end);
  $$('.focal [data-dir]').forEach(b=>b.addEventListener('click',e=>{e.stopPropagation();if(!ordered){order();return;}const d=b.dataset.dir;if(sheet.dir===d)return;
    flip(()=>{sheet.dir=d;sheet.lang=d==='rtl'?'ar':'en';$$('[data-en]',sheet).forEach(n=>n.textContent=n.dataset[d==='rtl'?'ar':'en']);$$('.focal [data-dir]').forEach(x=>x.setAttribute('aria-pressed',x===b));});
    arp(d==='rtl'?[72,69,65,62]:[62,65,69,72],.07,.7);}));
  $('#sBig').addEventListener('click',e=>{e.stopPropagation();if(!ordered){order();return;}const btn=e.currentTarget;flip(()=>btn.setAttribute('aria-pressed',sheet.classList.toggle('big')));pluck(67,.7,true);});
  $('#sHc').addEventListener('click',e=>{e.stopPropagation();if(!ordered){order();return;}e.currentTarget.setAttribute('aria-pressed',sheet.classList.toggle('hc'));pluck(64,.7,true);});
  $('#again').addEventListener('click',e=>{e.stopPropagation();scatter();pluck(55,.6,true);});
  addEventListener('pointermove',e=>{if(cur!==2||drag||reduce)return;const r=wrap.getBoundingClientRect();const x=(e.clientX-(r.left+r.width/2))/r.width,y=(e.clientY-(r.top+r.height/2))/r.height;sheet.style.setProperty('--ry',(x*10).toFixed(2)+'deg');sheet.style.setProperty('--rx',(-y*8).toFixed(2)+'deg');},{passive:true});
  return{scatter,order,get ordered(){return ordered},get dragging(){return !!(drag&&drag.moved)}};
})();
let sysInit=false;
SCN[2].enter=()=>{if(!sysInit){sysInit=true;sys.scatter();}};

/* =================== 03 LUXURY — rooms revealed in colour =================== */
const lux=(function(){
  const sc=$('#s3'), rooms=$$('#s3 .room'), tabs=$$('#rtabs button'); let i=0;
  // room colours live on the backdrop (behind the dot field); text stays on top
  const bd=$('#bd'), layers=rooms.map(r=>{const d=document.createElement('div');d.className='bdr'+(r.classList.contains('first')?' first':'');d.style.background=r.style.background;d.style.setProperty('--glow',r.style.getPropertyValue('--glow'));d.style.setProperty('--gx',r.style.getPropertyValue('--gx')||'60%');d.style.setProperty('--gy',r.style.getPropertyValue('--gy')||'40%');bd.appendChild(d);r.dataset.bg=r.style.background;r.style.background='transparent';return d;});
  const FORMS=['skyline','pages','villa','lead','plan'];
  const DOTS=[['#F7F6F2',['#FFD23F','#2D5BFF','#FF5A36']],['#FFFFFF',['#FFD23F','#FFD23F','#FFFFFF']],['#111114',['#FFFFFF','#111114','#FFFFFF']],['#111114',['#2D5BFF','#FFFFFF','#2D5BFF']],['#111114',['#FFFFFF','#2D5BFF','#111114']]];
  function applyView(){const n=W<760;orb.view({shape:FORMS[i],cx:n?.5:.73,cy:n?.7:.54,R:n?.34:.3,rx:i===4?-.75:-.22,spin:i===4?.002:.0035,alpha:1,base:DOTS[i][0],acc:DOTS[i][1],size:1.1});}
  const CH=[[38,50,57,61,64,66],[43,50,55,59,62,66],[46,53,58,62,65,69],[41,53,57,60,64,67],[36,48,55,59,62,64]];
  const LIGHT=[false,false,true,true,true];
  function upd(){
    const ink=rooms[i].dataset.ink, bg=rooms[i].dataset.bg;
    sc.style.color=ink; sc.style.setProperty('--rbg',bg);
    rooms.forEach((r,k)=>r.classList.toggle('rcur',k===i));
    tabs.forEach((t,k)=>{t.setAttribute('aria-selected',k===i);t.tabIndex=k===i?0:-1;});
    $('#rcount').textContent=`Room ${i+1} / ${rooms.length}`;
    $('#rnextB span').textContent=i<rooms.length-1?'Next room →':'Continue to Now →';
    $('#rprog').style.transform=`scaleX(${(i+1)/rooms.length})`;
    if(cur===3)hud();
  }
  function show(k,e){
    if(k<0||k>=rooms.length||k===i)return false;
    const x=e&&e.clientX!=null?e.clientX/W*100:50,y=e&&e.clientY!=null?e.clientY/H*100:50;
    if(k>i){for(let j=i+1;j<=k;j++){[rooms[j],layers[j]].forEach(el=>{el.style.setProperty('--cx',x+'%');el.style.setProperty('--cy',y+'%');el.classList.add('open');});}}
    else{for(let j=i;j>k;j--){rooms[j].classList.remove('open');layers[j].classList.remove('open');}}
    i=k; arp([CH[i][3]+12,CH[i][4]+12,CH[i][5]+12],.12,.55); upd(); if(cur===3)applyView(); return true;
  }
  const next=e=>show(i+1,e), prev=()=>show(i-1);
  sc.addEventListener('click',e=>{if(e.target.closest('button,a,.rbar'))return;if(!next(e))go(4);});
  tabs.forEach(t=>t.addEventListener('click',e=>{e.stopPropagation();const r=t.getBoundingClientRect();show(+t.dataset.r,{clientX:r.left+r.width/2,clientY:r.top+r.height/2});}));
  $('#rtabs').addEventListener('keydown',e=>{if(e.key==='ArrowRight'){e.preventDefault();e.stopPropagation();show(i+1);tabs[i].focus();}if(e.key==='ArrowLeft'){e.preventDefault();e.stopPropagation();show(i-1);tabs[i].focus();}});
  $('#rnextB').addEventListener('click',e=>{e.stopPropagation();const r=e.currentTarget.getBoundingClientRect();if(!next({clientX:r.left+r.width/2,clientY:r.top+r.height/2}))go(4);});
  return{next,prev,applyView,chord:()=>CH[i],isLight:()=>LIGHT[i],atEnd:()=>i>=rooms.length-1,
    hint:()=>i<rooms.length-1?'Click anywhere, use the tabs, or scroll to open the next room':'Click or scroll to continue to Now',
    enter(){rooms[0].classList.add('lit');upd();}};
})();
SCN[3].next=e=>lux.next(e); SCN[3].prev=()=>lux.prev(); SCN[3].enter=()=>lux.enter();

/* =================== 05 NOW — the same field gathers into the assistant =================== */
const ai={setTheme(th){aiTheme=th;if(cur===5)chapterView(5);},setBusy(b){busyAI=b;if(cur===5)chapterView(5);},get busy(){return busyAI},size(){}};
(function(){const blk=$('#nowblk');
  blk.addEventListener('pointerdown',e=>{if(e.target.closest('form,button,a,input'))return;orb.rotStart(e.clientX);});
  addEventListener('pointermove',e=>orb.rotMove(e.clientX,e.clientY));
  addEventListener('pointerup',e=>{if(orb.rotEnd()===true&&cur===5&&!e.target.closest('form,button,a,input'))orb.burst();});})();
// assistant: a scripted guide that only knows MARLBS. In production, route it to Claude.
const K=[
 {re:/marlbs|studio|name|brand/i,a:'MARLBS is the design practice of Mustafa Kapadiya, a Senior UI/UX Product Designer in Dubai. Its idea: articulation with logic — making complex things feel simple.',act:[['Watch the story',()=>go(0)]]},
 {re:/\b(who|about|mustafa|yourself|intro)\b/i,a:'Mustafa has designed for fifteen years: print in Pune, enterprise UX at Tech Mahindra, the UAE Government Design System 2.0, and now luxury real estate at Dubai Sotheby’s International Realty.',act:[['Chapter 01 — Craft',()=>go(1)],['Selected work',()=>go(4)]]},
 {re:/graphic|print|pune|craft|typograph|affinity|dct|health/i,a:'It started in 2011 in Pune — four years in creative at AffinityX, then leading design and managing healthcare products at DCT. Grids, type and production craft still shape every screen.',act:[['Replay Craft',()=>go(1)]],th:'craft'},
 {re:/gov|tdra|design system|uae|mohre|accessib|rtl|arabic|enterprise|at&t|t-mobile|\bey\b/i,a:'Enterprise UX for AT&T, T-Mobile and EY, then the UAE Government Design System 2.0 with TDRA — foundations, components, accessibility and designsystem.gov.ae — and MOHRE’s service journeys in Dubai.',act:[['Replay System',()=>go(2)]],th:'system'},
 {re:/luxury|sotheby|real estate|property|edm|hubspot|salesforce|uhnw|agent|website|campaign|marketing/i,a:'At Dubai Sotheby’s International Realty he manages the website, designs marketing campaigns and luxury EDMs, and designs the Salesforce Agent App for UHNW portfolios plus the HubSpot lead journeys around it — AI suggests, a person decides.',act:[['Replay Luxury',()=>go(3)]],th:'lux'},
 {re:/\bai\b|claude|process|how do you work|approach|tools?\b|figma/i,a:'Claude is a design partner, not a shortcut: research synthesis, UX writing and edge cases, prototypes in real code, and design QA. Day to day: Figma, Framer, Salesforce, HubSpot, HTML and CSS.'},
 {re:/work|project|portfolio|case/i,a:'Twelve projects across four eras, from the UAE Government Design System to the Sotheby’s Agent App. Full case studies are on their way.',act:[['Open the work',()=>go(4)]]},
 {re:/hire|contact|email|available|freelance|job|role|talk|phone/i,a:'Open to select collaborations. Email mhkapadiya@gmail.com or call +971 50 757 2153.',act:[['Contact',()=>toContact()]]},
 {re:/^(hi|hello|hey|salam|marhaba)/i,a:'Hello. Ask me about the craft, the systems, the luxury chapter, or how MARLBS designs with AI.'}
];
const CHIPS=['What is MARLBS?','Who is Mustafa?','The Government Design System','Luxury at Sotheby’s','How do you use AI?'];
const ans=$('#ans');
function ask(q){if(!q.trim())return;if(ai.busy){setTimeout(()=>ask(q),250);return;}if(liveAI){askLive(q.trim());return;}askScripted(q);}
function askScripted(q){
  const k=K.find(x=>x.re.test(q))||{a:'I only know MARLBS. Try asking about the craft chapter, the UAE Government Design System, the luxury work at Sotheby’s, or how AI fits in.'};
  if(k.th)ai.setTheme(k.th); ai.setBusy(true); arp([67,71,74],.08,.4);
  ans.innerHTML=`<span class="q m mu">${esc(q)}</span><span class="tx"></span>`; const tx=$('.tx',ans), words=k.a.split(/(\s+)/); let i=0;
  const step=()=>{i++;tx.innerHTML=esc(words.slice(0,i).join(''))+'<span class="caret"></span>';if(i<words.length)setTimeout(step,reduce?0:26+rnd()*28);
    else{tx.textContent=k.a;ai.setBusy(false);if(k.act){const d=document.createElement('div');d.className='acts';k.act.forEach(([l,f])=>{const b=document.createElement('button');b.className='pill';b.textContent=l+' →';b.onclick=f;d.appendChild(b);});ans.appendChild(d);}}};
  setTimeout(step,reduce?0:450);}
/* ---------- live AI: answered by MARLBS's own server endpoint (/api/ask, your API key, server-side).
   No visitor sign-in and no link to any personal Claude account. Where the endpoint isn't there
   (this offline preview), the scripted answers take over. ---------- */
let liveAI=false; const turns=[]; let aiCtl=null;
function setMode(){$('#aiMode').textContent=liveAI?'Live AI':'Demo answers';$('#aiMode').classList.toggle('live',liveAI);}
if(location.protocol.startsWith('http'))fetch('/api/ask',{method:'GET',cache:'no-store'}).then(r=>r.ok?r.json():null).then(j=>{liveAI=!!(j&&j.live);setMode();}).catch(()=>{});
const TAG=/\[\[(go|form):([a-z0-9]+)\]\]/gi, cleanAI=s=>s.replace(TAG,'').replace(/\[\[[^\]]*$/,'').trim();
const CHAP=['','Craft','System','Luxury','Work','Contact'];
async function askLive(q){
  turns.push({role:'user',content:q}); while(turns.length>10)turns.shift(); while(turns.length&&turns[0].role!=='user')turns.shift();
  ans.innerHTML=`<span class="q m">${esc(q)}</span><span class="tx">Thinking…</span>`; const tx=$('.tx',ans);
  ai.setBusy(true); arp([67,71,74],.08,.4); aiCtl=new AbortController(); let text='';
  try{
    const res=await fetch('/api/ask',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({messages:turns}),signal:aiCtl.signal});
    if(!res.ok||!res.body)throw new Error('http '+res.status);
    const rd=res.body.getReader(), dec=new TextDecoder();
    for(;;){const {done,value}=await rd.read();if(done)break;text+=dec.decode(value,{stream:true});tx.textContent=cleanAI(text)||'Thinking…';}
    if(!cleanAI(text))throw new Error('empty');
    turns.push({role:'assistant',content:text}); tx.textContent=cleanAI(text);
    const acts=[];let m;TAG.lastIndex=0;
    while((m=TAG.exec(text))){if(m[1].toLowerCase()==='form'&&['craft','system','lux','sphere'].includes(m[2]))ai.setTheme(m[2]);if(m[1].toLowerCase()==='go'){const n=+m[2];if(n>=1&&n<=5)acts.push([n===5?'Contact →':`Chapter 0${n} — ${CHAP[n]} →`,()=>n===5?toContact():go(n)]);}}
    if(acts.length){const d=document.createElement('div');d.className='acts';acts.forEach(([l,f])=>{const b=document.createElement('button');b.className='pill';b.textContent=l;b.onclick=f;d.appendChild(b);});ans.appendChild(d);}
  }catch(e){
    turns.pop(); ai.setBusy(false);
    if(!text){liveAI=false;setMode();askScripted(q);return;}   // endpoint unavailable: fall back quietly
    tx.textContent=cleanAI(text)+' …';
  }finally{ai.setBusy(false);nowLayout();}
}
// keep the sphere in the free space above the text, whatever the screen or answer length
function nowLayout(){
  if(cur!==5)return; const a=$('.ask').getBoundingClientRect(), b=nowblk.getBoundingClientRect();
  const top=b.top+(W<760?72:86), bottom=a.top-18, avail=Math.max(40,bottom-top), Rpx=Math.max(26,Math.min(avail*.44,W*.2,260));
  orb.view({cx:.5,cy:((top+bottom)/2)/H,R:Rpx/Math.min(W,H)/.95});
}
if(window.ResizeObserver)new ResizeObserver(()=>nowLayout()).observe($('.ask'));
scN.addEventListener('scroll',()=>nowLayout(),{passive:true});

$('#askF').addEventListener('submit',e=>{e.preventDefault();const v=$('#askI').value;$('#askI').value='';ask(v);});
$('#chips').innerHTML=CHIPS.map(c=>`<button class="pill" type="button">${c}</button>`).join('');
$$('#chips .pill').forEach(c=>c.onclick=()=>ask(c.textContent));
SCN[5].leave=()=>{$('#askI').blur();};
SCN[5].enter=()=>{scN.scrollTop=0;requestAnimationFrame(nowLayout);};

/* =================== 04 WORK — grouped by the story's chapters =================== */
// Edit this list to publish projects. ch: 1 craft · 2 system · 3 luxury
const GROUPS=[[1,'Craft','Graphic & brand · 2011 —'],[2,'System','Enterprise & government · 2016 — 2025'],[3,'Luxury','Dubai Sotheby’s · 2025 — now']];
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
$('#wgroups').innerHTML=GROUPS.map(([ch,name,sub])=>`<section class="wg"><div class="wg-h"><b><i style="background:${['','#FFD23F','#2D5BFF','#FF5A36'][ch]}"></i><span>0${ch}</span><span class="tt">${name}</span></b><span class="m mu">${sub}</span><button class="m" data-go="${ch}">Replay chapter</button></div>
<ul class="wl">${WORK.map((w,i)=>w.ch!==ch?'':`<li class="wr"><button aria-expanded="false" aria-controls="wb${i}"><span class="t">${esc(w.t)}</span><span class="c">${esc(w.c)}</span><span class="y m">${w.y}</span><span class="pl" aria-hidden="true"></span></button>
<div class="body" id="wb${i}"><div><div class="inner"><ul>${w.b.map(x=>'<li>'+esc(x)+'</li>').join('')}</ul><div class="soon"><span class="tagsoon m">Case study soon</span><a class="m" style="text-decoration:underline;text-underline-offset:4px" href="mailto:${EMAIL}?subject=${encodeURIComponent('Walkthrough: '+w.t)}">Request a walkthrough</a></div></div></div></div></li>`).join('')}</ul></section>`).join('');
$('#wgroups').addEventListener('click',e=>{const b=e.target.closest('.wr>button');if(!b)return;const li=b.parentElement,o=!li.classList.contains('open');$$('.wr').forEach(r=>{r.classList.remove('open');r.firstElementChild.setAttribute('aria-expanded','false');});li.classList.toggle('open',o);b.setAttribute('aria-expanded',o);pluck(o?69:62,.5,true);});
$('#mail').onclick=async()=>{const c=$('#copied');try{await navigator.clipboard.writeText(EMAIL);c.textContent='Copied';}catch(e){location.href='mailto:'+EMAIL;}setTimeout(()=>c.textContent='',2000);};
const ck=$('#clock');const tick=()=>{try{ck.textContent=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Dubai',hour:'2-digit',minute:'2-digit'}).format(new Date());}catch(e){}};tick();setInterval(tick,20000);
SCN[4].enter=()=>{scW.scrollTop=0;};
/* =================== TITLES — letters thicken and lift as the cursor passes =================== */
const titles=(function(){
  const map=new Map();
  function split(el){
    const out=[];
    (function walk(n){[...n.childNodes].forEach(c=>{
      if(c.nodeType===3){const f=document.createDocumentFragment();c.textContent.split(/(\s+)/).forEach(w=>{if(!w)return;if(/^\s+$/.test(w)){f.appendChild(document.createTextNode(' '));return;}
        const wd=document.createElement('span');wd.className='wd';[...w].forEach(ch=>{const s=document.createElement('span');s.className='ch';s.textContent=ch;wd.appendChild(s);out.push(s);});f.appendChild(wd);});c.replaceWith(f);}
      else if(c.nodeType===1)walk(c);});})(el);
    out.forEach(s=>{s.dataset.b=s.closest('em')?700:300;});
    return out;
  }
  $$('.tt').forEach(el=>{const sc=el.closest('.scene,.gate');map.set(el,{sc,chars:split(el)});});
  function frame(){
    if(!fine||reduce)return;
    map.forEach(({sc,chars},el)=>{
      const live=sc.classList.contains('gate')?!sc.classList.contains('gone'):sc.classList.contains('on');
      if(!live)return; const r=el.getBoundingClientRect(); if(r.bottom<0||r.top>H)return;
      const near=my>r.top-140&&my<r.bottom+140&&mx>r.left-140&&mx<r.right+140;
      chars.forEach(c=>{
        let w=+c.dataset.b, ty=0;
        if(near){const cr=c.getBoundingClientRect(),d=Math.hypot(mx-(cr.left+cr.width/2),(my-(cr.top+cr.height/2))*1.2),k=Math.exp(-(d*d)/(2*90*90));w=w+(900-w)*k;ty=-k*.08;}
        const cw=+(c.dataset.w||c.dataset.b), nw=cw+(w-cw)*.22; c.dataset.w=nw;
        c.style.setProperty('--w',nw.toFixed(0)); c.style.setProperty('--ty',(ty).toFixed(3)+'em');
      });
    });
  }
  return{frame};
})();


/* =================== LOOP + RESIZE + GATE =================== */
function loop(now){
  requestAnimationFrame(loop);
  cursorFrame();
  titles.frame();
  orb.frame(now);
  if(cur===0)intro.frame(now);
}
let rT;addEventListener('resize',()=>{clearTimeout(rT);rT=setTimeout(()=>{W=innerWidth;H=innerHeight;fitWM();orb.size();if(cur>=0)chapterView(cur);if(cur===2&&!sys.ordered)sys.scatter();},180);});
let gateDone=false;
function begin(){if(gateDone)return;gateDone=true;activate(0);}
$('#heroSnd').addEventListener('click',e=>{e.stopPropagation();setSound(!SND.on);});
scenes.forEach(s=>s.setAttribute('aria-hidden','true'));
const ready=document.fonts?Promise.race([document.fonts.ready,new Promise(r=>setTimeout(r,2500))]):Promise.resolve();
ready.then(()=>{fitWM();orb.size();orb.buildCraft();requestAnimationFrame(loop);begin();document.body.classList.add('ready');
  const p=new URLSearchParams(location.search);if(p.has('ch')){const c=+p.get('ch');if(c>0)activate(c);}});
})();
