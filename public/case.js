/* MARLBS — case-study pages (/work/uae-design-system, /work/mohre).
   Hero animation, chapter index, reveal, EN/AR compare slider, 60/40 split, screen gallery, lightbox. */
(()=>{
'use strict';
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const RM=matchMedia('(prefers-reduced-motion:reduce)').matches;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));

/* reveal */
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}}),{threshold:.12});
$$('.rv,.up').forEach(el=>io.observe(el));

/* chapter index: highlight + progress */
const links=$$('.idx a[href^="#"]');
if(links.length){const io2=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)links.forEach(a=>a.classList.toggle('on',a.getAttribute('href')==='#'+e.target.id));}),{rootMargin:'-40% 0px -55% 0px'});$$('.ch').forEach(s=>io2.observe(s));}
const bar=$('.idx .bar i');
if(bar)addEventListener('scroll',()=>{const d=document.documentElement;bar.style.width=Math.min(100,scrollY/(d.scrollHeight-innerHeight)*100)+'%';},{passive:true});

/* EN/AR compare */
const c=$('#cmpr');
if(c){const top=$('.top',c),h=$('.hdl',c);let drag=false;
  const set=x=>{const r=c.getBoundingClientRect();const p=Math.max(0,Math.min(100,(x-r.left)/r.width*100));top.style.clipPath=`inset(0 0 0 ${p}%)`;h.style.left=p+'%';};
  c.addEventListener('pointerdown',e=>{drag=true;c.setPointerCapture(e.pointerId);set(e.clientX);});
  c.addEventListener('pointermove',e=>{if(drag)set(e.clientX);});
  c.addEventListener('pointerup',()=>drag=false);}

/* 60/40 split */
$$('.split-bar button').forEach(b=>b.onclick=()=>{const on=b.getAttribute('aria-pressed')!=='true';
  $$('.split-bar button').forEach(x=>x.setAttribute('aria-pressed',x===b&&on));
  $$('.split-out [data-o]').forEach(o=>o.classList.toggle('dim',on&&o.dataset.o!==b.dataset.s));});

/* screen gallery */
$$('.gal-t button').forEach(b=>b.onclick=()=>{const g=b.closest('.gal');
  $$('.gal-t button',g).forEach(x=>x.setAttribute('aria-selected',x===b));
  $$('.fig',g).forEach((f,i)=>f.classList.toggle('on',i==b.dataset.g));});

/* lightbox */
const lb=$('#lb');
if(lb){document.addEventListener('click',e=>{const f=e.target.closest('.fig');if(f){const i=$('img',f);$('img',lb).src=i.currentSrc||i.src;$('p',lb).textContent=f.dataset.cap||'';lb.classList.add('on');}});
  lb.onclick=()=>lb.classList.remove('on');addEventListener('keydown',e=>{if(e.key==='Escape')lb.classList.remove('on');});}

/* ===== hero animations ===== */
const fit=st=>st.style.setProperty('--u',st.clientWidth/100+'px');
addEventListener('resize',()=>$$('.stage').forEach(fit));
const anim=(el,kf,o)=>el.animate(kf,Object.assign({duration:800,easing:'cubic-bezier(.2,.8,.2,1)',fill:'forwards'},o)).finished;
let runId=0;

async function playDls(st){
  const id=++runId;fit(st);st.classList.remove('done');
  st.getAnimations({subtree:true}).forEach(a=>a.cancel());
  const box=$('.box',st),lid=$('.lid',st),pcs=$$('.pc',st),fin=$('.fin',st),cap=$('#capDls');
  const u=st.clientWidth/100;
  const pos=el=>{const [x,y]=el.dataset.f.split(',').map(Number);return [(x-46)*u,(y-32)*u];};
  pcs.forEach(p=>{p.style.left=46*u+'px';p.style.top=32*u+'px';});
  if(RM){pcs.forEach(p=>p.style.opacity=0);box.style.opacity=0;fin.style.opacity=1;st.classList.add('done');return;}
  box.style.opacity=1;fin.style.opacity=0;
  await anim(box,[{transform:'translateY(6em) scale(.9)',opacity:0},{transform:'none',opacity:1}],{duration:700});
  if(id!==runId)return;
  await anim(lid,[{transform:'none'},{transform:'translate(-2em,-6em) rotate(-24deg)',opacity:0}],{duration:600,easing:'cubic-bezier(.34,1.56,.64,1)'});
  cap.textContent='Tokens · type · components';anim(cap,[{opacity:0},{opacity:1}],{duration:400});
  pcs.forEach((p,i)=>{const a=Math.random()*Math.PI-Math.PI,r=10+Math.random()*12;const sx=Math.cos(a)*r*1.9*u,sy=(Math.sin(a)*r*.9-4)*u;
    p.animate([{transform:'translate(0,0) scale(.2) rotate(0)',opacity:0},{transform:`translate(${sx}px,${sy}px) scale(.8) rotate(${(Math.random()*40-20).toFixed(0)}deg)`,opacity:1}],{duration:900,delay:i*55,easing:'cubic-bezier(.2,.8,.2,1)',fill:'forwards'});p._s=[sx,sy];});
  await sleep(900+pcs.length*55);if(id!==runId)return;
  anim(box,[{opacity:1},{opacity:0,transform:'translateY(4em)'}],{duration:500});
  pcs.forEach((p,i)=>{const [fx,fy]=pos(p);const [sx,sy]=p._s;
    p.animate([{transform:`translate(${sx}px,${sy}px) scale(.8) rotate(10deg)`,opacity:1},{transform:`translate(${fx}px,${fy}px) scale(1) rotate(0)`,opacity:1}],{duration:900,delay:i*45,easing:'cubic-bezier(.34,1.2,.64,1)',fill:'forwards'});});
  await sleep(900+pcs.length*45);if(id!==runId)return;
  cap.textContent='…assembled into one website';await sleep(900);if(id!==runId)return;
  anim(cap,[{opacity:1},{opacity:0}],{duration:300});
  pcs.forEach((p,i)=>p.animate([{opacity:1},{opacity:0}],{duration:500,delay:i*20,fill:'forwards'}));
  await anim(fin,[{transform:'translateY(60em)',opacity:1},{transform:'none',opacity:1}],{duration:1100,easing:'cubic-bezier(.2,.9,.2,1)'});
  st.classList.add('done');
}

async function playMohre(st){
  const id=++runId;fit(st);st.classList.remove('done');
  st.getAnimations({subtree:true}).forEach(a=>a.cancel());
  const src=$('.src-card',st),sk=$('.skel',st),ar=$('.arrow',st),t1=$('.t-src',st),t2=$('.t-dst',st),rs=$$('.ch2.r',st),ns=$$('.ch2.n',st),cnt=$('.count',st),cb=$('#cnt'),cl=$('#cntL'),fin=$('.fin2',st),ph=$('.phone',st);
  [...rs,...ns].forEach(el=>{const [x,y,w,h]=el.dataset.f.split(',').map(Number);el.style.left=x+'em';el.style.top=y+'em';el.style.width=w+'em';el.style.height=h+'em';});
  if(RM){[src,t1,ar,fin,ph].forEach(e=>e.style.opacity=1);st.classList.add('done');return;}
  [fin,ph].forEach(e=>e.style.opacity=0);cb.textContent='0%';cl.textContent='reused from DLS 2.0';
  anim(src,[{transform:'translateY(3em)',opacity:0},{transform:'none',opacity:1}],{duration:700});
  anim(t1,[{opacity:0},{opacity:1}],{duration:500,delay:300});
  await anim(sk,[{transform:'translateY(3em)',opacity:0},{transform:'none',opacity:1}],{duration:700,delay:200});
  anim(t2,[{opacity:0},{opacity:1}],{duration:400});anim(ar,[{opacity:0,transform:'translateX(-1em)'},{opacity:1,transform:'none'}],{duration:500});
  anim(cnt,[{opacity:0},{opacity:1}],{duration:400});
  if(id!==runId)return;
  rs.forEach((e,i)=>{const [x,y]=e.dataset.f.split(',').map(Number);const dx=19-x,dy=24-y;
    e.animate([{transform:`translate(${dx}em,${dy}em) scale(.3)`,opacity:0},{transform:`translate(${dx*.5}em,${dy*.5-8}em) scale(.7)`,opacity:1,offset:.5},{transform:'none',opacity:1}],{duration:1000,delay:i*150,easing:'cubic-bezier(.2,.8,.2,1)',fill:'forwards'});});
  const t0=performance.now(),dur=1000+rs.length*150;
  await new Promise(r=>{const f=()=>{const k=Math.min(1,(performance.now()-t0)/dur);cb.textContent=Math.round(60*k)+'%';k<1?requestAnimationFrame(f):r();};f();});
  if(id!==runId)return;
  cl.textContent='+ 40% designed new';
  ns.forEach((e,i)=>e.animate([{transform:'scale(.6)',opacity:0},{transform:'scale(1.06)',opacity:1,offset:.7},{transform:'none',opacity:1}],{duration:600,delay:i*160,easing:'cubic-bezier(.34,1.56,.64,1)',fill:'forwards'}));
  const t1s=performance.now(),d2=600+ns.length*160;
  await new Promise(r=>{const f=()=>{const k=Math.min(1,(performance.now()-t1s)/d2);cb.textContent=(60+Math.round(40*k))+'%';k<1?requestAnimationFrame(f):r();};f();});
  cl.textContent='one system, one product';
  await sleep(700);if(id!==runId)return;
  [...rs,...ns,sk].forEach(e=>e.animate([{opacity:1},{opacity:0}],{duration:500,fill:'forwards'}));
  anim(t2,[{opacity:1},{opacity:0}],{duration:300});
  await anim(fin,[{opacity:0,transform:'scale(.97)'},{opacity:1,transform:'none'}],{duration:800});
  await anim(ph,[{opacity:0,transform:'translateY(20em) rotate(6deg)'},{opacity:1,transform:'rotate(-3deg)'}],{duration:1000,easing:'cubic-bezier(.34,1.3,.64,1)'});
  st.classList.add('done');
}

const st=$('#stDls')||$('#stMohre');
if(st){const play=st.id==='stDls'?playDls:playMohre;
  const start=()=>setTimeout(()=>play(st),250);
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(start);else start();
  $('.replay',st).onclick=()=>play(st);}
})();
