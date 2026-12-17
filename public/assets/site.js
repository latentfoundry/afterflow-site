{
document.documentElement.classList.add('js');
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const FINE=matchMedia('(hover: hover) and (pointer: fine)').matches;
const PHONE=matchMedia('(max-width: 768px)');
const root=document.documentElement;
const css=n=>getComputedStyle(root).getPropertyValue(n).trim();
const FLOW=css('--ease-flow'),OUT=css('--ease-out');
const probe=document.createElement('i');probe.style.cssText='position:absolute;visibility:hidden;width:var(--unit)';document.body.appendChild(probe);
const unit=()=>probe.getBoundingClientRect().width;
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const lerp=(a,b,t)=>a+(b-a)*t;
const later=(ms,f)=>setTimeout(f,RM?0:ms);

const ICON={
 pause:'M15.75 5.25v13.5m-7.5-13.5v13.5',
 play:'M5.25 5.653c0-.856.917-1.398 1.667-.986l11.54 6.347a1.125 1.125 0 0 1 0 1.972l-11.54 6.347a1.125 1.125 0 0 1-1.667-.986V5.653Z',
 cal:'M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 0 1 2.25-2.25h13.5A2.25 2.25 0 0 1 21 7.5v11.25m-18 0A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75m-18 0v-7.5A2.25 2.25 0 0 1 5.25 9h13.5A2.25 2.25 0 0 1 21 11.25v7.5'};
const icon=k=>`<span class="icn"><svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="${ICON[k]}"/></svg></span>`;
$$('[data-act]').forEach(b=>b.innerHTML=icon(b.dataset.act));

/* the guide's springs written as CSS easings, so state changes keep their overshoot */
const springCSS=(name,k,c,D)=>{const w0=Math.sqrt(k),z=Math.min(.999,c/(2*w0)),wd=w0*Math.sqrt(1-z*z),pts=[];
 for(let i=0;i<=48;i++){const t=i/48*D;pts.push((1-Math.exp(-z*w0*t)*(Math.cos(wd*t)+z*w0/wd*Math.sin(wd*t))).toFixed(4))}
 pts[48]='1';root.style.setProperty(name,`linear(${pts.join(',')})`)};
springCSS('--spring-reveal',200,17,.9);   /* revealed things */
springCSS('--spring-turn',200,20,.8);     /* a button's quarter turn */
springCSS('--spring-step',190,18,1);      /* a card stepping in the stack */
springCSS('--spring-label',320,34,.7);    /* a label button's width */

/* ---------- one mover: the flow curve when it starts from rest, a spring when it is caught part-way ---------- */
const bez=x=>{if(x<=0)return 0;if(x>=1)return 1;const X=t=>3*.32*t*(1-t)*(1-t)+t*t*t,Y=t=>3*t*t*(1-t)+t*t*t;let lo=0,hi=1,t=.5;for(let i=0;i<26;i++){t=(lo+hi)/2;if(X(t)<x)lo=t;else hi=t}return Y(t)};
const K=(2*Math.PI/1.1)**2,C=4*Math.PI/1.1;   /* springs.zoom: response 1.1s, damping 1 */
class Mover{
  constructor(update,rest){this.x=0;this.v=0;this.to=0;this.raf=0;this.update=update;this.rest=rest}
  set(x){cancelAnimationFrame(this.raf);this.raf=0;this.x=this.to=x;this.v=0;this.update(x);this.rest&&this.rest(x)}
  hold(x){cancelAnimationFrame(this.raf);this.raf=-1;this.x=x;this.update(x)}            /* a finger has it */
  go(to,v){
    if(v===undefined&&to===this.to&&(this.raf>0||this.x===to))return;
    const moving=this.raf!==0||v!==undefined;cancelAnimationFrame(this.raf);this.to=to;if(v!==undefined)this.v=v;
    if(RM){this.set(to);return}
    const dur=parseFloat(css('--duration-flow'))||1.2;let last=performance.now();const x0=this.x,t0=last;
    const tick=now=>{const dt=Math.min(.05,(now-last)/1000)||1/120;last=now;
      if(moving){for(let s=dt;s>0;s-=1/240){const h=Math.min(s,1/240);this.v+=(-K*(this.x-to)-C*this.v)*h;this.x+=this.v*h}
        if(Math.abs(this.x-to)<5e-4&&Math.abs(this.v)<5e-3)this.x=to}
      else{const t=clamp((now-t0)/1000/dur),nx=lerp(x0,to,bez(t));this.v=(nx-this.x)/dt;this.x=t>=1?to:nx}
      this.update(this.x);
      if(this.x===to){this.raf=0;this.v=0;this.rest&&this.rest(to)}else this.raf=requestAnimationFrame(tick)};
    this.raf=requestAnimationFrame(tick)}
}

/* ---------- smooth scroll ---------- */
const lenis=(window.Lenis&&FINE&&!RM)?new Lenis({duration:1.2,easing:t=>Math.min(1,1.001-Math.pow(2,-10*t))}):null;
if(lenis){const raf=t=>{lenis.raf(t);requestAnimationFrame(raf)};requestAnimationFrame(raf)}

/* ---------- lines that rise from behind a mask ---------- */
/* The lines are read from the text as the browser has laid it out, so the reveal uses the same breaks the page will keep. */
const splitLines=el=>{
  if(el._src==null)el._src=el.innerHTML;else el.innerHTML=el._src;
  const blocks=el.children.length?[...el.children]:[el];const lines=[],rg=document.createRange();
  for(const b of blocks){const node=b.firstChild;if(!node||node.nodeType!==3)continue;const text=node.textContent,rows=[];let top=null;
    for(const m of text.matchAll(/\S+/g)){rg.setStart(node,m.index);rg.setEnd(node,m.index+m[0].length);const t=rg.getBoundingClientRect().top;
      if(top===null||Math.abs(t-top)>4){rows.push([]);top=t}rows[rows.length-1].push(m[0])}
    b.textContent='';for(const r of rows){const m=document.createElement('span');m.className='lm';const l=document.createElement('span');l.className='li';l.textContent=r.join(' ');m.appendChild(l);b.appendChild(m);lines.push(l)}}
  return lines};
const riseLines=(el,delay=0)=>{el.classList.add('on');if(RM){el.animate([{opacity:0},{opacity:1}],{duration:300,delay,fill:'backwards'});return}
  const lines=splitLines(el);let last;lines.forEach((l,i)=>{last=l.animate([{transform:'translateY(calc(100% + .22em))'},{transform:'translateY(0)'}],{duration:550,easing:OUT,delay:delay+i*55,fill:'backwards'})});
  if(last)last.finished.then(()=>{el.innerHTML=el._src}).catch(()=>{})};
/* fade and rise: 28px over 0.72s on the flow curve, each 0.08s after the one before */
const rise=(el,delay=0)=>{el.style.opacity=1;el.animate(RM?[{opacity:0},{opacity:1}]:[{opacity:0,transform:'translateY(28px)'},{opacity:1,transform:'translateY(0)'}],{duration:RM?300:720,easing:FLOW,delay,fill:'backwards'})};

/* ---------- the label button: its width rides one spring while the letters arrive 0.025s apart ---------- */
$$('.btn[data-label]').forEach(b=>{const text=b.textContent.trim();b.setAttribute('aria-label',text);
  b.innerHTML=`<span class="lbl" aria-hidden="true">${[...text].map((ch,i)=>`<i style="--i:${i}">${ch===' '?'&nbsp;':ch}</i>`).join('')}</span><span class="ic">${icon('cal')}</span>`;
  const fit=()=>{b.style.setProperty('--w',b.querySelector('.lbl').offsetWidth+b.querySelector('.ic').offsetWidth+'px')};fit();addEventListener('resize',fit);(document.fonts&&document.fonts.ready||Promise.resolve()).then(fit);
  b._open=()=>b.classList.add('open')});

/* ---------- scenes: play in view, pause out of it. The pause button is a toggle: ink, a circle, a quarter turn ---------- */
const films=$$('[data-film]');
const steps=$$('.step');let cur=0;
const groupOf=v=>v.closest('[data-controls]');
const wants=v=>{const g=groupOf(v);return v._seen&&!v._held&&!v._done&&!v._wait&&!v._scrub&&!(g.classList.contains('step')&&!g.classList.contains('open'))};
const sync=v=>{const on=RM?v._forced&&wants(v):wants(v);if(on)v.play();else v.pause();
  const b=$('[data-act=pause]',groupOf(v)),stopped=RM?!v._forced:!!(v._held||v._done);
  if(b._stopped!==stopped){b._stopped=stopped;b.classList.toggle('on',stopped);b.innerHTML=icon(stopped?'play':'pause');b.setAttribute('aria-label',stopped?'Play the scene':'Pause the scene');b.setAttribute('aria-pressed',stopped)}};
const seen=new IntersectionObserver(es=>es.forEach(e=>{const v=$('[data-film]',e.target);v._seen=e.isIntersecting;sync(v)}),{threshold:.3});
films.forEach(v=>seen.observe(v.closest('.slot')));
$$('[data-controls]').forEach(g=>{const v=$('[data-film]',g);
  $('[data-act=pause]',g).addEventListener('click',()=>{if(RM)v._forced=!v._forced;else if(v._done){v._done=false;v._held=false;v.currentTime=0}else v._held=!v._held;sync(v)})});

/* ---------- the steps: one open at a time. A scene that finishes holds its complete picture for a moment, then the next step
   opens: Find, Test, Approve, and there it stops. Pausing a scene stops this, and so does scrolling. ---------- */
/* a step's glass, its inset and the rules beside it follow how far it is open */
/* each step's open height, measured once when a step opens. Reading it on every frame of the move made the browser lay the page out
   again each frame, and Safari on a phone dropped frames. */
const stepH=[];
const movers=steps.map((li,j)=>{const body=$('.step-body',li),inn=$('.step-in',li),next=steps[j+1];
  return new Mover(p=>{body.style.height=p*stepH[j]+'px';inn.style.opacity=clamp((p-.2)/.6);const o=clamp(p).toFixed(3);li.style.setProperty('--o',o);if(next)next.style.setProperty('--po',o)},to=>{body.style.height=to?'auto':'0px'})});
/* stepGo is how a tap or a finished scene asks for a step. While the steps hold, the scroll position decides which step is open,
   so stepGo moves the scroll there; anywhere else it opens the step itself. */
let stepPlace=null,stepGo=null,spend=null;
/* quiet: the text does not rise line by line. swap: the steps change places at once and the open card fades in, with no height to
   animate; the held steps on a phone change this way, because a height that moves while the page scrolls stutters there. */
const openStep=(i,first,quiet,swap)=>{steps.forEach((li,j)=>{stepH[j]=$('.step-in',li).offsetHeight});cur=i;if(stepPlace)stepPlace();steps.forEach((li,j)=>{const on=j===i;li.classList.toggle('open',on);$('.step-head',li).setAttribute('aria-expanded',on);
    const v=$('[data-film]',li),pb=$('[data-act=pause]',li);pb.tabIndex=on?0:-1;pb.setAttribute('aria-hidden',!on);if(on){v._done=false;v._wait=false;if(!first){v._held=false;v.currentTime=0}$('.prog i',li).style.transform='scaleX(0)'}
    if(first||swap)movers[j].set(on?1:0);else movers[j].go(on?1:0);
    if(swap&&on&&!RM)[$('.step-in',li),$('.glass',li)].forEach(el=>el.animate([{opacity:0},{opacity:1}],{duration:260,easing:OUT}));sync(v)});
  if(!first&&!quiet&&!swap)$$('[data-step-lines]',steps[i]).forEach((el,k)=>riseLines(el,280+k*120))};
steps.forEach((li,i)=>{$('.step-head',li).addEventListener('click',()=>{if(i!==cur)stepGo(i)});
  const v=$('[data-film]',li),bar=$('.prog i',li);
  /* a scene that ends opens the next step only inside the hold, and never wraps back to Find. Anywhere else it keeps its last frame,
     and a step opens only when someone taps it, so the steps never cycle on their own */
  /* the bar is full when the scene's picture is complete, and the scene stops there instead of fading out. If a step follows, it
     opens 0.35s after the complete picture. The last scene is then done, its button plays it again, and the hold is spent. */
  const prog=()=>{if(cur===i&&v.duration){bar.style.transform=`scaleX(${clamp(v.currentTime/v.poster)})`;
      if(!v.paused&&v.currentTime>=v.poster){v.currentTime=v.poster;
        if(i<steps.length-1){v._wait=true;sync(v);
          setTimeout(()=>{if(!v._wait||cur!==i)return;v._wait=false;if(v._held){v._done=true;sync(v)}else{stepGo(i+1);if(spend)spend(i+1)}},350)}
        else{v._done=true;sync(v);if(spend)spend(steps.length)}}}
    requestAnimationFrame(prog)};requestAnimationFrame(prog)});
$$('[data-step-lines]').forEach(el=>el.classList.add('on'));
stepGo=openStep;
if(steps.length)openStep(0,true);

/* ---------- fast scrollers: the steps hold under the bar while scrolling moves through Find, Test and Approve, half a screen each.
   Scrolling also plays the open scene: how far through a step's stretch the scroll is sets how far through its film the scene is,
   so the bar fills as fast as the reader scrolls, and runs back when they scroll back. When the scroll rests, the scene plays on
   from there to its complete picture and stops.
   Where the whole list fits on screen it holds as it is. Where only the open card fits (a phone), the list holds with the open card
   at the top: the rows above it slide under the bar and the rows below it show as far as the screen allows.
   The track is as tall as the list at its tallest plus the stretch it holds for, so the list can stay put inside it. ---------- */
{const list=steps.length?steps[0].parentElement:null,track=list&&list.parentElement;
 if(track&&track.classList.contains('steps-track')){let run=0,zone=null,pinTop=0,rowH=0,byCard=false,width=0,t0=0,f0=0,rest=0,moving=false,lastY=0,lastT=0,speed=0,raf=0,tick=0,trackY=0,fPrev=0,first=0,prevD=null;
  /* the small viewport: what is left when a phone browser shows all its bars */
  const sv=document.createElement('i');sv.style.cssText='position:fixed;top:0;left:0;width:0;height:100svh;visibility:hidden;pointer-events:none';document.body.appendChild(sv);
  /* on a touch screen the held steps swap at once and fade; with a mouse or trackpad they keep the animated open and close */
  const swap=!FINE;
  const filmEl=steps.map(li=>$('[data-film]',li)),film=i=>filmEl[i],depth=()=>pinTop-(trackY-scrollY),held=d=>run&&d>=0&&d<=run;
  stepPlace=()=>{list.style.top=run&&byCard?pinTop-cur*rowH+'px':''};
  /* where the steps hold, the scroll decides the open step everywhere around them. A tap or a finished scene moves the scroll to
     the next step's stretch, which shows nothing moving because the list is held; outside the hold a finished scene stays put. */
  /* A tap or a finished scene opens a step. Inside the hold it does so by moving the scroll to that step's stretch, which shows
     nothing moving because the list is held; outside the hold it opens the step itself. */
  const segOf=()=>run/(steps.length-first);
  /* The hold keeps a stretch only for the steps still to watch. A step that played through by itself above the hold gives its stretch
     back, and once Approve has played the hold is gone, so the next scroll moves the page at once instead of scrolling through a
     held list that has nothing left to show. The scroll moves by whatever was taken away above the reader, so nothing on screen moves. */
  let tall=0;const share=()=>(sv.offsetHeight||innerHeight)*.5;
  spend=k=>{if(!run||k<=first)return;const d=depth();if(k<steps.length&&d>=0)return;
    const y0=list.getBoundingClientRect().top;first=k;run=(steps.length-k)*share();track.style.minHeight=tall+run+'px';stepPlace();
    for(let n=0;n<2;n++){const dy=list.getBoundingClientRect().top-y0;if(Math.abs(dy)<.5)break;const y=scrollY+dy;if(lenis)lenis.scrollTo(y,{immediate:true});else scrollTo(0,y)}
    zone=null;moving=false;prevD=depth();place()};
  stepGo=i=>{const d=depth();if(!held(d)){openStep(i);return}
    if(i<first)first=i;
    const y=scrollY+((i-first)*segOf()+2-d);if(lenis)lenis.scrollTo(y,{immediate:true});else scrollTo(0,y)};
  /* the scene's time glides toward where the scroll puts it, so a fast flick reads as a quick fast-forward or rewind, never a jump.
     It closes about nine tenths of the gap in a sixth of a second, so the scene stays under the finger. */
  const follow=now=>{raf=0;const v=film(cur),dt=Math.min(.05,(now-tick)/1000)||1/60;tick=now;if(v._goal==null)return;
    const gap=v._goal-v.currentTime;if(Math.abs(gap)<.01){v.currentTime=v._goal;if(v._after)finish(v);return}
    v.currentTime=v.currentTime+gap*(1-Math.exp(-dt*14));raf=requestAnimationFrame(follow)};
  /* when the scroll rests the scene first finishes its glide to where the scroll left it, then plays on */
  const finish=v=>{v._goal=null;v._after=false;if(v._scrub){v._scrub=false;sync(v)}};
  const glide=(v,t)=>{v._goal=t;v._after=false;if(!raf){tick=performance.now();raf=requestAnimationFrame(follow)}};
  const settle=()=>{place();moving=false;const v=film(cur);if(raf&&v._goal!=null)v._after=true;else finish(v)};
  /* Outside the hold nothing is decided by the scroll: the steps play on by themselves and open on a tap. Inside it, the hold's
     stretch is shared between the steps still to come. Coming in from above, that starts at whichever step is open, so a reader
     who watched Find finish and Test open is not sent back to Find. Coming in from below, it ends at Approve. */
  const onScroll=()=>{if(!run)return;const d=depth(),was=prevD;prevD=d;
    /* how fast the reader is scrolling, in screens a second: past one and a half, steps change without the text's line rise */
    const now=performance.now(),y=scrollY;if(now-lastT<200)speed=Math.abs(y-lastY)/Math.max(1,now-lastT)*1000/innerHeight;else speed=0;lastY=y;lastT=now;
    const quiet=speed>1.5;
    if(!held(d)){if(zone!==null){zone=null;if(moving)settle()}return}
    const above=zone===null&&was!==null&&was<0;if(above)first=cur;
    const seg=segOf(),i=Math.min(steps.length-1,first+Math.floor(d/seg)),f=clamp(d/seg-(i-first)),v=film(i);
    /* The scroll always carries the scene on from where it is, never from where the scroll alone would put it, so a scene that has
       been playing by itself is not pulled back. It reaches its complete picture at the end of its stretch and its start at the
       start. Coming into a stretch from above counts from the stretch's start, from below from its end; after a rest, from where
       the scroll rested. A scene the scroll has just opened starts empty going down and complete going up. */
    if(i!==zone||i!==cur){if(zone!==null&&zone!==i){const o=film(zone);o._scrub=false;o._goal=null;o._after=false}
      const up=zone===null?!above:i<zone;zone=i;if(i!==cur){openStep(i,false,quiet,swap);v.currentTime=up?v.poster:0}
      t0=Math.min(v.currentTime,v.poster);f0=up?1:0;moving=true}
    /* A smoothed scroll creeps on for about a second after the wheel stops, and a flick ends the same way. That tail counts as
       rest: the scene plays on through it. Scrubbing it instead held the scene almost still until the creep ended. */
    if(speed<.25){fPrev=f;if(moving){clearTimeout(rest);settle()}return}
    if(!moving){const t=Math.min(v.currentTime,v.poster),pt=Math.min(t/v.poster,.985);
      /* The scene may have played on by itself while the scroll rested. The held list shows nothing of where the scroll is, so
         the scroll moves on to where the scene has got to. What is left of the stretch is then what is left of the scene, and
         a reader who watched most of a scene is not left scrolling through a list where nothing moves. */
      if(pt>f+.04&&!RM&&!v._held){const to=scrollY+(pt-f)*seg;fPrev=pt;if(lenis)lenis.scrollTo(to,{immediate:true});else scrollTo(0,to);return}
      moving=true;t0=t;f0=fPrev}
    fPrev=f;
    if(!RM&&!v._held){v._done=false;v._wait=false;if(!v._scrub){v._scrub=true;sync(v)}
      glide(v,f>=f0?t0+(f0<1?(f-f0)/(1-f0):1)*(v.poster-t0):f0>0?t0*f/f0:0)}
    clearTimeout(rest);rest=setTimeout(settle,140)};
  /* where the track starts on the page, measured when the layout is set and again whenever the scroll rests. Measuring it inside the
     scroll handler made the browser lay the page out twice a frame. */
  const place=()=>{trackY=track.getBoundingClientRect().top+scrollY};
  const fit=()=>{track.style.minHeight='';list.style.top='';run=0;place();list.classList.add('pin');pinTop=parseFloat(getComputedStyle(list).top)||0;
    const room=(sv.offsetHeight||innerHeight)-pinTop,closed=steps.find((li,j)=>j!==cur);rowH=closed?closed.offsetHeight:0;
    const tallest=Math.max(...steps.map(li=>$('.step-in',li).offsetHeight)),body=$('.step-body',steps[cur]).offsetHeight;
    const h=list.offsetHeight-body+tallest,card=steps[cur].offsetHeight-body+tallest;
    byCard=h>room;
    if(card>room){list.classList.remove('pin');return}
    tall=h;run=(steps.length-first)*share();track.style.minHeight=h+run+'px';stepPlace();onScroll()};
  /* a phone's bars come and go as it scrolls, which changes the window's height but not its width: only a new width is a new layout */
  const refit=()=>{if(innerWidth!==width){width=innerWidth;fit()}};
  addEventListener('scroll',onScroll,{passive:true});addEventListener('resize',refit);(document.fonts&&document.fonts.ready||Promise.resolve()).then(()=>{width=innerWidth;fit()})}}

/* ---------- the field of 413 entries: the entries ahead are shaded, and ours is the 23rd ---------- */
{const f=$('#field');if(f){let h='';for(let i=0;i<413;i++)h+=`<i style="--i:${i}"${i===22?' class="us"':i<22?' class="top"':''}></i>`;f.innerHTML=h}}

/* ---------- the opening: the title rises line by line, the controls fade and rise, then the card ---------- */
const intro=()=>{const ctl=$$('[data-intro=ctl]'),cd=$('[data-intro=card]');
  ctl.forEach((b,i)=>{b.style.opacity=1;b.animate(RM?[{opacity:0},{opacity:1}]:[{opacity:0,transform:'translateY(28px)'},{opacity:1,transform:'translateY(0)'}],{duration:RM?300:720,easing:FLOW,delay:RM?0:360+i*80,fill:'backwards'});if(b._open)later(860,b._open)});
  if(cd){cd.style.opacity=1;cd.animate(RM?[{opacity:0},{opacity:1}]:[{opacity:0,transform:'translateY(28px)'},{opacity:1,transform:'translateY(0)'}],{duration:RM?300:720,easing:FLOW,delay:RM?0:500,fill:'backwards'})}};

/* ---------- reveals on scroll ---------- */
const count=el=>{if(RM)return;const n=+el.dataset.count,t0=performance.now();const f=now=>{const t=clamp((now-t0)/1200);el.textContent=Math.round(n*bez(t))+'%';if(t<1)requestAnimationFrame(f)};requestAnimationFrame(f)};
const io=new IntersectionObserver(es=>{let k=0;es.forEach(e=>{if(!e.isIntersecting)return;const el=e.target;io.unobserve(el);
  if(el.hasAttribute('data-lines'))riseLines(el,+el.dataset.at||0);
  if(el.hasAttribute('data-rise'))rise(el,(k++)*80);
  if(el.hasAttribute('data-in')){el.classList.add('in');$$('[data-count]',el).forEach(count)}
  })},{threshold:.15,rootMargin:'0px 0px -6% 0px'});
/* a label button opens once most of it is on screen, a beat after: waiting for the text's reveal line left it showing as a
   bare square while the page scrolled slowly */
const bo=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;bo.unobserve(e.target);later(150,e.target._open)}),{threshold:.6});
(document.fonts&&document.fonts.ready||Promise.resolve()).then(()=>{intro();$$('[data-lines],[data-rise],[data-in]').forEach(el=>io.observe(el));$$('.btn[data-label]:not([data-intro])').forEach(el=>bo.observe(el))});

/* a page with motion of its own uses the same moves: the line reveal, the fade and rise, the buttons' icons, and the mover
   that plays the flow curve from rest and hands over to a spring when it is caught */
window.afSite={riseLines,rise,icon,lenis,Mover,unit};

/* ---------- a title beside its content holds in view only where the content is long enough to scroll past it.
   Beside short content the hold lasts a few lines of scrolling and reads as a stutter, so that title scrolls with its rows. ---------- */
{const titles=$$('.sec>.t:not(.wide)'),hold=()=>titles.forEach(t=>t.classList.toggle('still',t.parentElement.offsetHeight-t.offsetHeight<200));
  hold();addEventListener('resize',hold);(document.fonts&&document.fonts.ready||Promise.resolve()).then(hold)}

/* ---------- the cursor pulls a button 15% of the way toward it from 40px away, on a spring (150 / 12, mass 0.1) ---------- */
if(FINE&&!RM){const mags=$$('.btn,.ib').map(el=>({el,x:0,y:0,vx:0,vy:0,tx:0,ty:0}));let raf=0,last=0;
  const tick=now=>{const dt=Math.min(.032,(now-last)/1000)||1/60;last=now;let live=false;
    for(const m of mags){for(let s=dt;s>0;s-=1/240){const h=Math.min(s,1/240);m.vx+=(-1500*(m.x-m.tx)-120*m.vx)*h;m.x+=m.vx*h;m.vy+=(-1500*(m.y-m.ty)-120*m.vy)*h;m.y+=m.vy*h}
      const rest=Math.abs(m.x-m.tx)+Math.abs(m.y-m.ty)<.05&&Math.abs(m.vx)+Math.abs(m.vy)<.5;if(rest){m.x=m.tx;m.y=m.ty}else live=true;
      m.el.style.translate=m.x||m.y?`${m.x.toFixed(2)}px ${m.y.toFixed(2)}px`:''}
    raf=live?requestAnimationFrame(tick):0};
  addEventListener('pointermove',e=>{for(const m of mags){const r=m.el.getBoundingClientRect();if(!r.width)continue;const cx=r.left+r.width/2-m.x,cy=r.top+r.height/2-m.y;
      const dx=Math.max(Math.abs(e.clientX-cx)-r.width/2,0),dy=Math.max(Math.abs(e.clientY-cy)-r.height/2,0),near=Math.hypot(dx,dy)<40;
      m.tx=near?(e.clientX-cx)*.15:0;m.ty=near?(e.clientY-cy)*.15:0}
    if(!raf){last=performance.now();raf=requestAnimationFrame(tick)}},{passive:true})}
}
