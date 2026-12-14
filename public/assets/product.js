{
/* The product page's motion. site.js runs first and lends its moves through window.afSite: the line reveal, the fade and rise,
   the buttons' icons, and the mover that plays the flow curve from rest and hands over to a spring when it is caught. */
const A=window.afSite,d=document,$=(s,r=d)=>r.querySelector(s),$$=(s,r=d)=>[...r.querySelectorAll(s)];
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),lerp=(a,b,p)=>a+(b-a)*p;
const barH=()=>$('.bar').offsetHeight,ready=d.fonts&&d.fonts.ready||Promise.resolve();
/* the small viewport: what is left when a phone browser shows all its bars */
const sv=d.createElement('i');sv.style.cssText='position:fixed;top:0;left:0;width:0;height:100svh;visibility:hidden;pointer-events:none';d.body.appendChild(sv);
const vh=()=>sv.offsetHeight||innerHeight;
const scrollToY=y=>{if(A.lenis)A.lenis.scrollTo(y);else scrollTo({top:y,behavior:RM?'auto':'smooth'})};
/* the floor's film, in seconds: its opening, then one loop of two runs (today, then with the agent) */
const T0=1.3,LOOP=17.4,K={IN:1.8,BACK:10.2};

/* ---------- the opening: the floor plays by itself, one request today and then the same request with Afterflow. The track
   shows which run is on, and choosing an option jumps the film to that run. ---------- */
{const v=$('#pp-film'),opts=$$('#pp-mode button');let on=null;
  const mark=x=>{if(x===on)return;on=x;opts.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.on===String(x))))};
  const watch=()=>{const t=v._t||0;mark(t>=T0&&(t-T0)%LOOP>=K.BACK);requestAnimationFrame(watch)};requestAnimationFrame(watch);
  /* with Reduce Motion the scene stands still, so an option shows that run's last moment */
  opts.forEach(b=>b.addEventListener('click',()=>{const w=b.dataset.on==='true';v.currentTime=T0+(RM?(w?16:9.7):(w?K.BACK:K.IN-.3))}))}

/* ---------- how it works: the floor runs through the four steps. Find is the whole floor with its roads. Propose is one request
   today, then today's route with the proposed one beside it. Build is the agent arriving at the desk. Simulate replays the
   request once for each day of the week, and on Thursday the agent is wrong and a person catches it.
   Wide screens: one held scene, and the scroll position moves the floor and the week. Narrow screens hold the same way where
   the floor, a step's title and what it hands on fit on the screen together; the rows of each step are left out there. Where
   they do not fit, nothing is held: the floor and its choice of step sit in the page, choosing a step plays its part and changes
   the words under it in place, and the floor plays Find the first time it comes into view. ---------- */
{const how=$('#how'),stepsEl=$('.pp-steps',how),pinEl=$('.pp-steps-pin',how),film=$('#pp-floor'),tabs=$$('.pp-seg a[data-tab]',how),cards=$$('.pp-card',how),days=$$('#pp-week button'),
   poc=$('#pp-poc'),chart=$('.pp-chart',how),marks=$$('.pp-chart i',how),lines=$$('.pp-dayline span',how);
  /* the floor's time at each point of a step: the home page's film up to 30 seconds, then the scene's own two parts */
  const BOTH=30,DAYS=40,at=(n,f)=>n===1?T0+lerp(.3,1.75,f):n===2?(f<.68?T0+lerp(1.8,10,f/.68):BOTH+(f-.68)/.32):n===3?(f<.18?BOTH+1+f/.18:T0+lerp(10.95,12.7,(f-.18)/.82)):DAYS+Math.min(4.999,f*5);
  /* without the scroll each step is a run of parts: from, to, and how many of the floor's seconds pass in one of ours */
  const SEQ={1:[[T0+.3,T0+1.75,1]],2:[[T0+1.8,T0+10,1.6],[BOTH,BOTH+1,.6]],3:[[BOTH+1,BOTH+2,1.4],[T0+10.95,T0+12.7,1]],4:[[DAYS,DAYS+.999,.3]]},dayOf=k=>[[DAYS+k,DAYS+k+.999,k===3?.2:.3]];
  const pinHow=matchMedia('(min-width:1160px) and (min-height:700px)');let cur=0,first=true;
  let hold=false;const scrub=()=>!RM&&(pinHow.matches||hold);
  /* a floor plays a run of parts and holds on the last moment */
  const play=(seq,f=film)=>{const id=f._run=(f._run||0)+1;if(RM){f.currentTime=seq[seq.length-1][1];return}let i=0,t=seq[0][0],last=performance.now();
    /* a part that does not follow on from the picture on show arrives through a short fade, so the floor never cuts */
    if(Math.abs((f._t||0)-t)>.3)f.animate([{opacity:0},{opacity:1}],{duration:380,easing:'cubic-bezier(.215,.61,.355,1)'});
    const tick=now=>{if(id!==f._run)return;t=Math.min(seq[i][1],t+Math.min(.05,(now-last)/1000)*seq[i][2]);last=now;f.currentTime=t;if(t>=seq[i][1]){if(++i>=seq.length)return;t=seq[i][0]}requestAnimationFrame(tick)};requestAnimationFrame(tick)};
  /* narrow screens: the floor plays the open step's part the first time the section comes into view */
  let seen=false;new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting&&!seen&&!scrub()){seen=true;play(SEQ[cur])}}),{threshold:.5}).observe($('.pp-stage',how));
  /* on a phone that holds the steps, the floor's picture turns over to show the open step's rows, and turns back. It turns about its
     upright axis to its edge, changes face there, and comes on round from the other edge: two flat turns, with no 3D space for
     Safari to keep. The back follows the open step while it shows. */
  const fig=$('.pp-stage figure',how),pic=$('.slot',fig),back=$('.pp-back',how),fb=$('.pp-flip .ib',how);let turned=false,turning=false;
  const fillBack=()=>{back.innerHTML=$('.pp-io',cards[Math.max(0,cur-1)]).outerHTML};
  const turn=on=>{if(turning||on===turned)return;turned=on;fb.classList.toggle('on',on);fb.setAttribute('aria-pressed',on);fb.setAttribute('aria-label',on?'Show the floor':'Show this step’s details');fb.title=fb.getAttribute('aria-label');
    const face=()=>{if(on)fillBack();fig.classList.toggle('back',on)};if(RM){face();return}turning=true;
    pic.animate([{transform:'perspective(1100px) rotateY(0deg)'},{transform:`perspective(1100px) rotateY(${on?90:-90}deg)`}],{duration:230,easing:'cubic-bezier(.55,0,1,.45)'}).onfinish=()=>{face();
      pic.animate([{transform:`perspective(1100px) rotateY(${on?-90:90}deg)`},{transform:'perspective(1100px) rotateY(0deg)'}],{duration:320,easing:'cubic-bezier(.215,.61,.355,1)'}).onfinish=()=>{turning=false}}};
  fb.addEventListener('click',()=>turn(!turned));
  const setStep=n=>{if(n===cur)return;cur=n;if(turned)fillBack();
    tabs.forEach(t=>{if(+t.dataset.tab===n)t.setAttribute('aria-current','step');else t.removeAttribute('aria-current')});
    cards.forEach(c=>c.classList.toggle('cur',+c.dataset.step===n));setDay(null);
    if(!first)A.riseLines($('h3',cards[n-1]),180);if(!scrub()&&!first)play(SEQ[n]);first=false};
  const setDay=b=>{const k=b?days.indexOf(b):-1;days.forEach(x=>x.setAttribute('aria-pressed',x===b));marks.forEach((m,i)=>m.classList.toggle('on',i===k));
    lines.forEach((l,i)=>{l.classList.toggle('on',i===k);l.classList.toggle('up',k>=0&&i<k)})};
  if(!RM)how.classList.add('pin');
  let pp=2;if(!RM)setInterval(()=>{if(scrub()||cur!==3)return;pp=(pp+1)%3;poc.dataset.p=pp},1400);
  /* the steps take unequal lengths of scroll: today's request is the longest part of the film, and the week has five days */
  const SEG=[.7,1.5,.9,2.4],SEGT=SEG.reduce((a,b)=>a+b);
  const uOf=p=>{let x=p*SEGT;for(let i=0;i<4;i++){if(x<=SEG[i]||i===3)return i+clamp(x/SEG[i],0,.9999);x-=SEG[i]}};
  const pOf=u=>{const i=Math.min(3,Math.floor(u));let x=0;for(let k=0;k<i;k++)x+=SEG[k];return(x+(u-i)*SEG[i])/SEGT};
  const trackTop=()=>stepsEl.getBoundingClientRect().top+scrollY-barH(),trackLen=()=>Math.max(1,stepsEl.offsetHeight-pinEl.offsetHeight);
  $('#pp-week').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
    if(scrub()){scrollToY(trackTop()+trackLen()*pOf(3+(days.indexOf(b)+.5)/5));return}
    if(b.getAttribute('aria-pressed')==='true')setDay(null);else{setDay(b);play(dayOf(days.indexOf(b)))}});
  let uNow=0,uGoal=0,running=false,lastDay=-1;
  const draw=u=>{const n=Math.min(4,Math.floor(u)+1),f=u-(n-1);setStep(n);film.currentTime=at(n,f);
    if(n===3){const p3=f<.3?0:f<.6?1:2;if(poc.dataset.p!=p3)poc.dataset.p=p3}
    if(n===4){const x=f*5,k=Math.min(4,Math.floor(x)),df=x-k;if(k!==lastDay||days[k].getAttribute('aria-pressed')!=='true'){lastDay=k;setDay(days[k])}
      chart.style.setProperty('--gp',((20*k+20*clamp(df*2.2)+2)/100).toFixed(4))}
    else{lastDay=-1;chart.style.setProperty('--gp',n<4?'0':'1')}};
  /* the scene glides toward where the scroll puts it, so a fast flick reads as a quick fast-forward, never a jump */
  const frame=()=>{const dl=uGoal-uNow;if(Math.abs(dl)<.0004){uNow=uGoal;draw(uNow);running=false;return}uNow+=dl*.16;draw(uNow);requestAnimationFrame(frame)};
  const where=()=>uOf(clamp((scrollY-trackTop())/trackLen()))||0;
  const howScroll=()=>{if(!scrub())return;uGoal=where();if(!running){running=true;requestAnimationFrame(frame)}};
  /* a narrow screen holds the section if the floor, the tallest step's title and what it hands on fit under the bar */
  /* on a shorter screen the floor gives up some of its height to make room, down to the height its back needs */
  const fits=()=>{how.style.removeProperty('--fh');if(RM||pinHow.matches)return false;how.classList.remove('tabs');how.classList.add('hold');const cs=$('.pp-cards',how),slot=$('.pp-stage .slot',how);
    /* the picture also has to hold its back: the tallest step's rows */
    const f=$('.pp-stage figure',how),bk=$('.pp-back',how),was=f.classList.contains('back');let min=128;f.classList.add('back');
    const pad=parseFloat(getComputedStyle(bk).paddingTop)*2;cards.forEach(c=>{bk.innerHTML=$('.pp-io',c).outerHTML;min=Math.max(min,Math.ceil($('.pp-io',bk).offsetHeight+pad+2))});if(!was){f.classList.remove('back');bk.innerHTML=''}
    const over=$('.pp-stage',how).offsetHeight+parseFloat(getComputedStyle(cs).marginTop)+cs.offsetHeight+6-(vh()-barH());if(over<=0&&slot.offsetHeight>=min)return true;
    const fh=slot.offsetHeight-Math.max(0,over);if(fh<min)return false;how.style.setProperty('--fh',fh+'px');return true};
  const howMode=()=>{film._run=(film._run||0)+1;if(turned){turned=false;fig.classList.remove('back');fb.classList.remove('on');fb.setAttribute('aria-pressed','false')}hold=fits();how.classList.toggle('hold',hold);how.classList.toggle('tabs',!scrub());
    if(scrub()){cur=0;first=true;uNow=uGoal=where();draw(uNow)}else{chart.style.removeProperty('--gp');cur=0;first=true;setStep(1);film.currentTime=RM?SEQ[1][0][1]:SEQ[1][0][0];if(seen)play(SEQ[1])}};
  /* a step is chosen: on a wide screen by scrolling to its place in the hold, on a narrow one in place */
  tabs.forEach(t=>t.addEventListener('click',e=>{e.preventDefault();const n=+t.dataset.tab;if(scrub())scrollToY(trackTop()+trackLen()*pOf(n-1+.3));else{seen=true;if(n===cur)play(SEQ[n]);else setStep(n)}}));
  addEventListener('scroll',howScroll,{passive:true});let w0=innerWidth;addEventListener('resize',()=>{if(innerWidth!==w0){w0=innerWidth;howMode()}});ready.then(howMode)}

/* ---------- the systems' pause button: ink, a circle, a quarter turn, and the rows hold ---------- */
$$('[data-pp-pause]').forEach(b=>b.addEventListener('click',()=>{const sec=b.closest('section'),held=!sec.classList.contains('held');sec.classList.toggle('held',held);
  b.classList.toggle('on',held);b.innerHTML=A.icon(held?'play':'pause');b.setAttribute('aria-label',held?'Play the logos':'Pause the logos');b.setAttribute('aria-pressed',held)}));

/* ---------- questions: an accordion with one row open at a time. A row opens on the flow curve; caught part-way, a spring
   carries it on. Its answer's lines rise from behind a mask. ---------- */
{const rows=$$('.pp-q');if(rows.length){const body=rows.map(r=>$('.pp-a',r)),Hs=[];let cur=0;
  const movers=rows.map((li,j)=>new A.Mover(p=>{body[j].style.height=p*Hs[j]+'px';const o=clamp(p).toFixed(3);li.style.setProperty('--o',o);if(rows[j+1])rows[j+1].style.setProperty('--po',o)},to=>{body[j].style.height=to?'auto':'0px'}));
  const open=(i,first)=>{rows.forEach((li,j)=>{Hs[j]=$('p',body[j]).offsetHeight});cur=i;
    rows.forEach((li,j)=>{const on=j===i;li.classList.toggle('open',on);$('button',li).setAttribute('aria-expanded',on);if(first)movers[j].set(on?1:0);else movers[j].go(on?1:0)});
    if(!first&&i>=0)A.riseLines($('p',body[i]),220)};
  rows.forEach((li,i)=>$('button',li).addEventListener('click',()=>open(i===cur?-1:i)));
  /* show more: the waiting questions rise in one after another, the row that held them fades, and focus moves to the first */
  const more=$('.pp-more');if(more)more.addEventListener('click',()=>{const extra=$$('.pp-q.more');more.setAttribute('aria-expanded','true');
    const gone=()=>{more.style.display='none';extra.forEach((li,k)=>{li.classList.remove('more');A.rise(li,k*80)});$('button',extra[0]).focus({preventScroll:true})};
    if(RM)gone();else more.animate([{opacity:1},{opacity:0}],{duration:200,easing:'cubic-bezier(.215,.61,.355,1)'}).onfinish=gone});
  ready.then(()=>open(0,true))}}
}
