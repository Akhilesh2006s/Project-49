// Steel haul: as you scroll, the crane lifts three HR coils off the rail wagon into the ANXA truck.
// When the truck pulls out, the camera rises to an aerial shot and follows it down the road
// while the story slides in from the sides.
(function(){
  const sec=document.querySelector('.haul'); if(!sec) return;
  const svg=sec.querySelector('svg'), q=s=>svg.querySelector(s), qa=s=>[...svg.querySelectorAll(s)], NS='http://www.w3.org/2000/svg';
  const side=q('.hside'), world=q('.hw'), far=q('.hfar'), boom=q('.hboom'), b2=q('.b2'), b3=q('.b3'), b4=q('.b4'), cyl=q('.hcy'), rope=q('.hrope'), hook=q('.hhook'),
        car=q('.hcar'), truck=q('.htruck'), count=q('.hcount'), wcs=qa('.wc'), wheels=qa('.htruck .hwh'), prog=sec.querySelector('.hprog i'),
        aer=q('.haer'), aw=q('.haw'), atr=q('.hatruck');
  const cards=[...sec.querySelectorAll('.hcard,.hbig')], head=sec.querySelector('.hhead');
  const rm=matchMedia('(prefers-reduced-motion: reduce)').matches;

  const PX=1330, PY=470, YT=110, REST=1000, HI=250;        // boom pivot, tip height, resting reach, carry height
  const SRC=[320,465,610], DST=[740,860,980], WY=490, LOW=600; // wagon coils -> spots in the truck
  const STOP=1115, START=-260;                               // side-view truck position (rear of cab)
  const T0=.1, CY=.17, DRIVE=.62, AIR=.66;                   // timeline (0..1 over the section)
  const cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)), lerp=(a,b,t)=>a+(b-a)*t, ease=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2, seg=(p,a,b)=>cl((p-a)/(b-a));

  // aerial road, built once: plots, roofs, trees, road with lane marks
  const el=(t,a,parent=aw)=>{ const e=document.createElementNS(NS,t); for(const k in a) e.setAttribute(k,a[k]); parent.appendChild(e); return e; };
  const LEN=9000;
  el('rect',{x:-400,y:330,width:LEN,height:240,fill:'#DCD8D1'});                       // verge
  el('rect',{x:-400,y:360,width:LEN,height:180,fill:'#4A4848'});                       // carriageway
  el('path',{d:`M-400 368H${LEN} M-400 532H${LEN}`,stroke:'#F5F4F2','stroke-width':4});
  el('path',{d:`M-400 450H${LEN}`,stroke:'#CDA17C','stroke-width':5,'stroke-dasharray':'70 60'});
  for(let i=0;i*230<LEN;i++){ const x=i*230-300;
    el('rect',{x:x,y:40+(i%3)*18,width:180,height:170-(i%3)*18,fill:i%4?'#E2DED8':'#D6D1C9'});
    el('rect',{x:x+10,y:52+(i%3)*18,width:160,height:12,fill:'#F5F4F2',opacity:.6});
    el('rect',{x:x+40,y:640,width:150,height:150+(i%2)*40,fill:i%3?'#E2DED8':'#D6D1C9'});
    el('circle',{cx:x+110,cy:300+(i%2)*8,r:24+(i%3)*5,fill:'#C9C2B5'});
    el('circle',{cx:x+20,cy:602-(i%2)*6,r:20+(i%2)*6,fill:'#C9C2B5'});
    if(i%2===0) el('rect',{x:x+180,y:338,width:8,height:16,fill:'#A8875F'});
  }
  el('text',{x:640,y:312,class:'hsign'}).textContent='GOODS SHED GATE';
  el('rect',{x:420,y:330,width:12,height:240,fill:'#A8875F'});

  function crane(p){
    if(p<T0) return {x:REST,y:HI,c:-1,n:0};
    const end=T0+3*CY;
    if(p>=end) return {x:lerp(DST[2],REST,ease(seg(p,end,DRIVE))),y:HI,c:-1,n:3};
    const i=Math.floor((p-T0)/CY), t=(p-T0-i*CY)/CY, prev=i?DST[i-1]:REST, s=SRC[i], d=DST[i];
    if(t<.15) return {x:lerp(prev,s,ease(t/.15)),y:HI,c:-1,n:i};
    if(t<.3)  return {x:s,y:lerp(HI,WY,ease((t-.15)/.15)),c:-1,n:i};
    if(t<.45) return {x:s,y:lerp(WY,HI,ease((t-.3)/.15)),c:i,n:i};
    if(t<.75){ const k=(t-.45)/.3; return {x:lerp(s,d,ease(k)),y:HI-Math.sin(Math.PI*k)*40,c:i,n:i}; }
    if(t<.9)  return {x:d,y:lerp(HI,LOW,ease((t-.75)/.15)),c:i,n:i};
    return {x:d,y:lerp(LOW,HI,ease((t-.9)/.1)),c:-1,n:i+1};
  }

  let vbX=null, vbW=1600, vbH=900;
  function fit(){ const r=svg.getBoundingClientRect(); const A=r.width/Math.max(1,r.height);
    vbW=Math.min(1600,900*A); vbH=vbW<1600?900:1600/A; svg.setAttribute('preserveAspectRatio','xMinYMax meet'); }

  function draw(p,smooth){
    // side view: truck arrives, is loaded, starts to pull out
    const tx=p<DRIVE?lerp(START,STOP,ease(seg(p,0,.085))):STOP+Math.pow(seg(p,DRIVE,AIR+.02),2)*260;
    truck.setAttribute('transform',`translate(${tx} 0)`);
    const rot=(tx*180/(Math.PI*26))%360; wheels.forEach(u=>u.setAttribute('transform',`rotate(${rot.toFixed(1)})`));
    const c=crane(p), dx=c.x-PX, dy=YT-PY, L=Math.hypot(dx,dy), a=Math.atan2(dy,dx);
    boom.setAttribute('transform',`translate(${PX} ${PY}) rotate(${a*180/Math.PI})`);
    const m=470+(L-470)*.5; b2.setAttribute('width',Math.max(40,m-470+40)); b3.setAttribute('x',m); b3.setAttribute('width',Math.max(10,L-m)); b4.setAttribute('cx',L);
    cyl.setAttribute('x2',PX+230*Math.cos(a)); cyl.setAttribute('y2',PY+230*Math.sin(a));
    const hy=c.y-90; rope.setAttribute('x1',c.x); rope.setAttribute('y1',YT+6); rope.setAttribute('x2',c.x); rope.setAttribute('y2',hy);
    hook.setAttribute('transform',`translate(${c.x} ${hy})`);
    car.setAttribute('opacity',c.c>=0?1:0); car.setAttribute('transform',`translate(${c.x} ${c.y})`);
    wcs.forEach((w,i)=>w.style.visibility=(i<c.n||i===c.c)?'hidden':'visible');
    count.textContent=c.n;

    // the camera rises: side view shrinks away, aerial shot comes in from above
    const k=ease(seg(p,DRIVE+.005,AIR+.03));
    side.setAttribute('opacity',1-k); side.setAttribute('transform',`translate(800 640) scale(${1-k*.35}) translate(-800 -640)`);
    aer.setAttribute('opacity',k); aer.setAttribute('transform',`translate(800 450) scale(${1.6-k*.6}) translate(-800 -450)`);
    side.style.visibility=k>=1?'hidden':'visible'; aer.style.visibility=k<=0?'hidden':'visible';

    // aerial: road streams past, truck holds the centre, then leaves the frame
    const u=seg(p,AIR-.04,1), off=Math.pow(u,1.08)*6800, ax=820+Math.pow(seg(p,.9,1),2)*1300, sway=Math.sin(u*14)*3;
    aw.setAttribute('transform',`translate(${-off} 0)`);
    atr.setAttribute('transform',`translate(${ax} ${492+sway})`);

    // viewBox: phones follow the action
    const fx=k>.5?ax-120:(p<.085?tx-255:(p<DRIVE?c.x:tx-200));
    const want=cl(fx-vbW/2,0,1600-vbW); vbX=(vbX===null||!smooth)?want:vbX+(want-vbX)*.14;
    svg.setAttribute('viewBox',`${vbX.toFixed(1)} ${900-vbH} ${vbW.toFixed(1)} ${vbH}`);

    // text
    head.style.opacity=1-seg(p,.07,.11); head.style.transform=`translateX(${-seg(p,.07,.11)*40}px)`;
    cards.forEach(el=>{ const a=+el.dataset.a, b=+el.dataset.b, s=el.classList.contains('r')?1:-1;
      const i=seg(p,a,a+.04), o=seg(p,b-.035,b), v=i*(1-o);
      el.style.opacity=v; el.style.transform=`translateX(${s*((1-i)*110+o*60)}%)`; el.style.visibility=v>0?'visible':'hidden'; });
    prog.style.width=(p*100)+'%';
  }

  const prog01=()=>{ const r=sec.getBoundingClientRect(); return cl(-r.top/Math.max(1,r.height-innerHeight)); };
  if(rm){ sec.classList.add('rm'); fit(); draw(.6,false); return; }
  fit(); draw(prog01(),false);
  // slow, eased motion: the scene glides toward where you have scrolled instead of jumping there
  let on=false, raf=0, sp=prog01();
  const loop=()=>{ const t=prog01(); sp+=(t-sp)*.045; if(Math.abs(t-sp)<.0004) sp=t; draw(sp,true); raf=(on||sp!==t)?requestAnimationFrame(loop):0; };
  new IntersectionObserver(es=>{ on=es[0].isIntersecting; if(on&&!raf) raf=requestAnimationFrame(loop); },{rootMargin:'100px'}).observe(sec);
  addEventListener('resize',()=>{ fit(); draw(sp,false); });
})();
