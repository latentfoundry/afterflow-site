{
/* The product page's motion. site.js runs first and lends its moves through window.afSite: the line reveal, the fade and rise,
   the buttons' icons, and the mover that plays the flow curve from rest and hands over to a spring when it is caught. */
const A=window.afSite,d=document,$=(s,r=d)=>r.querySelector(s),$$=(s,r=d)=>[...r.querySelectorAll(s)];
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const FLOW='cubic-bezier(.32,0,0,1)',OUT='cubic-bezier(.215,.61,.355,1)';
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),lerp=(a,b,p)=>a+(b-a)*p;
const barH=()=>$('.bar').offsetHeight,ready=d.fonts&&d.fonts.ready||Promise.resolve();
/* the small viewport: what is left when a phone browser shows all its bars */
const sv=d.createElement('i');sv.style.cssText='position:fixed;top:0;left:0;width:0;height:100svh;visibility:hidden;pointer-events:none';d.body.appendChild(sv);
const vh=()=>sv.offsetHeight||innerHeight;
const scrollToY=y=>{if(A.lenis)A.lenis.scrollTo(y);else scrollTo({top:y,behavior:RM?'auto':'smooth'})};
/* the floor's film, in seconds: its opening, then one loop of two runs (today, then with the agent) */
const T0=1.3,LOOP=17.4,K={IN:1.8,BACK:10.2};
/* a scene plays to its complete picture and holds there */
const playOnce=v=>{if(RM)return;v._w=(v._w||0)+1;const id=v._w;v.play();const tick=()=>{if(v._w!==id||v.paused)return;if(v.currentTime>=v.poster){v.pause();v.currentTime=v.poster;return}requestAnimationFrame(tick)};requestAnimationFrame(tick)};
const stopScene=v=>{v._w=(v._w||0)+1;v.pause()};

/* ---------- the opening: the floor plays by itself, one request today and then the same request with Afterflow. The track
   shows which run is on, and choosing an option jumps the film to that run. ---------- */
{const v=$('#pp-film'),opts=$$('#pp-mode button');let on=null;
  const mark=x=>{if(x===on)return;on=x;opts.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.on===String(x))))};
  const watch=()=>{const t=v._t||0;mark(t>=T0&&(t-T0)%LOOP>=K.BACK);requestAnimationFrame(watch)};requestAnimationFrame(watch);
  /* with Reduce Motion the scene stands still, so an option shows that run's last moment */
  opts.forEach(b=>b.addEventListener('click',()=>{const w=b.dataset.on==='true';v.currentTime=T0+(RM?(w?16:9.7):(w?K.BACK:K.IN-.3))}))}

/* ---------- the stage, as the style guide builds it. A stack of cards, each a product scene: scrolling steps through it, and
   every card springs to its next place while the headline beside it swaps behind a mask. The centre card opens on the 1.2s
   curve with its scene still playing: it grows, its corners double, the other cards leave by the top and bottom, the headline
   rises, the button drops and a back button slides in. Caught part-way, a spring carries it on at the speed it had. In the open
   card the button shows the details: the scene fades and the text rises line by line. ---------- */
{const stage=$('#st');if(stage){
  const hold=$('#st-hold'),ul=$('#st-ul'),zoom=$('#st-zoom'),hd=$('#st-hd'),t1=$('#st-t1'),t2=$('#st-t2'),btns=$('#st-btns'),bki=$('#st-bki'),dots=$('#st-dots'),ruler=[...$('.st-ruler',stage).children];
  const b1=$('#st-b1'),bk=$('#st-bk'),lis=$$('li',ul),films=lis.map(li=>$('af-scene',li)),Q=JSON.parse(stage.dataset.q),N=Q.length;
  const INFO='<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="m11.25 11.25.041-.02a.75.75 0 0 1 1.063.852l-.708 2.836a.75.75 0 0 0 1.063.853l.041-.021M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9-3.75h.008v.008H12V8.25Z"/></svg>';
  let W=0,H=0,u=10,cur=0,mode='home',info=false,PH=false,geo={},seg=1,width=0,seen=false,gs=1;
  /* tween from the current computed value to a target; the target stays as the inline style */
  const tw=(el,to,dur,ease,delay=0)=>{const cs=getComputedStyle(el),from={};for(const k in to)from[k]=cs[k];Object.assign(el.style,to);el.animate([from,to],{duration:(RM?.3:dur)*1000,delay:RM?0:delay*1000,easing:ease,fill:'backwards'})};
  /* a card's place in the stack: the centre card faces you, the others tilt away above and below it */
  const pose=D=>{if(D===0)return{y:0,rotateX:0,scale:1};const s=D>0?1:-1;return{y:s*(PH?.37:.4)*H+(D-s)*3.5*u,rotateX:s*(PH?93:98),scale:PH?.76:.8}};
  const css=p=>`translateY(${p.y}px) scale(${p.scale}) rotateX(${p.rotateX}deg)`;
  /* the centre card on a wide screen, in units; gs is how far the stack has grown */
  /* AR is the height a card needs for its 5:4 scene and the same margin all round */
  const CW=56,CH=45.6,PCH=27.3,AR=.8144;
  const slot=()=>PH?{left:2*u,top:H/2-PCH/2*u,width:33.5*u,height:PCH*u,r:3.2*u}:{left:geo.sx+CW*u*(1-gs)/2,top:H/2-CH*u*gs/2,width:CW*u*gs,height:CH*u*gs,r:3.2*u*gs};
  const full=()=>{if(PH)return{left:2*u,top:9*u,width:33.5*u,height:H-22.4*u,r:3.2*u};const w=Math.min(geo.zw,(H-4*u)/AR),hh=w*AR;return{left:geo.zx+(geo.zw-w)/2,top:(H-hh)/2,width:w,height:hh,r:6.4*u}};
  const setDots=()=>{[...dots.children].forEach((x,i)=>x.classList.toggle('on',i===cur));lis.forEach((li,i)=>li.classList.toggle('act',i===cur))};
  /* the centre card's scene plays from its start to its complete picture; the others wait */
  const playCentre=()=>{films.forEach((f,i)=>{if(i!==cur)stopScene(f)});if(!seen||RM)return;films[cur].currentTime=0;playOnce(films[cur])};
  /* masked swap: the old line leaves while the new one arrives, each moving 160% of its height. On a phone the line fades. */
  const swapLine=(ln,text,dir)=>{const mask=ln.parentElement;$$('.old',mask).forEach(o=>o.remove());const old=ln.cloneNode(true);old.removeAttribute('id');old.classList.add('old');old.style.cssText='position:absolute;left:0;top:0;width:100%';mask.appendChild(old);ln.textContent=text;
    ln.getAnimations().forEach(a=>a.cancel());
    if(RM||PH){const f={duration:RM?300:600,easing:OUT,fill:'both'};old.animate([{opacity:1},{opacity:0}],f).onfinish=()=>old.remove();ln.animate([{opacity:0},{opacity:1}],f);return}
    const o={duration:1200,easing:FLOW,fill:'both'};old.animate([{transform:'translateY(0)'},{transform:`translateY(${-160*dir}%)`}],o).onfinish=()=>old.remove();ln.animate([{transform:`translateY(${160*dir}%)`},{transform:'translateY(0)'}],o)};
  /* one step in the stack */
  const place=()=>lis.forEach((li,i)=>{li.style.transform=css(pose(i-cur))});
  const step=to=>{if(to===cur)return;const dir=to>cur?1:-1;cur=to;place();setDots();swapLine(t1,Q[cur].ink,dir);swapLine(t2,Q[cur].grey,dir);playCentre()};
  /* where the stage holds, the scroll position decides the centre card: half a screen for each */
  const holdTop=()=>hold.getBoundingClientRect().top+scrollY-barH();
  /* on a wide screen the stack arrives at the guide's size and grows to its full size as the stage comes to rest */
  const lead=()=>PH||RM?0:.3*vh();
  const goTo=i=>{i=clamp(i,0,N-1);if(i!==cur)scrollToY(holdTop()+lead()+(i+.5)*seg)};
  const onScroll=()=>{const dd=scrollY-holdTop(),g=lead(),i=clamp(Math.floor((dd-g)/seg),0,N-1);
    if(mode==='home'){const k=g?clamp((dd+.45*H)/(.45*H+g)):1,s=lerp(.67,1,k*k*(3-2*k));if(s!==gs){gs=s;ul.style.scale=s}}
    if(mode!=='home'&&(i!==cur||dd<-.3*H||dd>g+N*seg+.3*H))goOut();
    if(i!==cur&&mode==='home')step(i)};

  /* in the open card the button's icon is its details icon: the two wait one above the other and slide together */
  const twins=on=>{$$('.pdup',stage).forEach(e=>e.remove());$$('.icn',b1).forEach(i=>{i.style.transform=''});if(!on)return;
    const i=d.createElement('span');i.className='icn pdup';i.innerHTML=INFO;i.style.transform='translateY(135%)';$('.st-ic',b1).appendChild(i)};
  /* text set in the lines the browser breaks it into, each behind its own mask */
  const splitLines=(el,segs)=>{el.textContent='';for(const s of segs)for(const w of s.t.split(/(\s+)/)){if(!w)continue;const e=d.createElement('span');e.textContent=w;if(s.g)e.className='g';el.appendChild(e)}
    const rows=[];let top=null;for(const w of [...el.children]){if(/^\s+$/.test(w.textContent)){if(rows.length)rows[rows.length-1].push(w);continue}if(top===null||Math.abs(w.offsetTop-top)>1){rows.push([]);top=w.offsetTop}rows[rows.length-1].push(w)}
    el.textContent='';return rows.map(r=>{const row=d.createElement('span');row.className='st-row';const inn=d.createElement('span');r.forEach(w=>inn.appendChild(w));row.appendChild(inn);el.appendChild(row);return inn})};
  const reveal=(inners,base)=>inners.forEach((r,i)=>{if(RM){r.animate([{opacity:0},{opacity:1}],{duration:300,delay:base*1000,easing:OUT,fill:'backwards'});return}
    r.animate([{transform:'translateY(1.15em)'},{transform:'translateY(0)'}],{duration:550,delay:(base+.055*i)*1000,easing:OUT,fill:'backwards'})});
  /* details: the scene fades out, then the text rises one line at a time, so the two never cross */
  const setInfo=on=>{if(info===on||mode!=='project')return;info=on;b1.classList.toggle('on',on);b1.setAttribute('aria-pressed',on);zoom.setAttribute('aria-pressed',on);
    const md=$('.slot',zoom),ov=$('.st-ov',zoom),q=Q[cur];
    if(on){tw(md,{opacity:0},.3,OUT);tw(ov,{opacity:1},.35,OUT,.18);reveal(splitLines($('h4',ov),[{t:q.ink}]),.18);reveal(splitLines($('p',ov),[{t:q.af+' '},{t:q.today,g:1}]),.18)}
    else{tw(ov,{opacity:0},.25,OUT);tw(md,{opacity:1},.4,OUT,.18)}};

  /* every moving part of the zoom reads the same progress p, so the whole screen reverses together */
  const render=p=>{const s0=slot(),f=full(),q=clamp(p),up=Math.max(0,p-1)*.5*H;
    Object.assign(zoom.style,{left:lerp(s0.left,f.left,q)+'px',top:lerp(s0.top,f.top,q)-up+'px',width:lerp(s0.width,f.width,q)+'px',height:lerp(s0.height,f.height,q)+'px',borderRadius:lerp(s0.r,f.r,q)+'px'});
    lis.forEach((li,i)=>{if(i===cur)return;const ps=pose(i-cur);li.style.transform=css({...ps,y:lerp(ps.y,(i<cur?-1:1)*.6*H,q)})});
    hd.style.transform=PH?'':`translateY(${-6.5*u*q}px)`;btns.style.transform=PH?`translateX(${(2*u-btns.offsetLeft)*q}px)`:`translateY(${6.5*u*q}px)`;
    bki.style.transform=`translateX(${150*(1-q)}%)`;dots.style.transform=`translateX(${Math.max(.6*W,420)*q}px)`;
    if(PH)hd.style.opacity=clamp(1-2*q);
    $$('.icn',b1).forEach(i=>{i.style.transform=i.classList.contains('pdup')?`translateY(${135*(1-q)}%)`:`translateY(${-135*q}%)`});
    /* the open card's scene is one picture that grows with the card: anything it measured in pixels is measured again */
    const z=$('af-scene',zoom);if(z){$$('.sw',z).forEach(m=>{m._oh=0});if(z.paused&&z.poster)z.currentTime=z.currentTime}};
  const names=t=>{zoom.tabIndex=t?0:-1;bk.tabIndex=t?0:-1;b1.setAttribute('aria-label',t?'Show details':'Open the centre card');b1.title=b1.getAttribute('aria-label')};
  const P=new A.Mover(render,to=>{if(to===1)mode='project';else{lis[cur].style.visibility='';zoom.style.display='none';zoom.innerHTML='';stage.classList.remove('zooming');hd.style.opacity='';twins(false);mode='home'}});
  const physTo=t=>{if(t===1&&mode==='home'){const src=films[cur],at=src.currentTime;stopScene(src);
      /* the copy takes the card and an empty scene, which then draws itself: the card's drawn picture stays behind */
      const cp=$('.st-media',lis[cur]).cloneNode(true),cs=$('af-scene',cp);if(cs)cs.replaceChildren();
      zoom.replaceChildren(cp);zoom.insertAdjacentHTML('beforeend','<div class="st-ov"><h4></h4><p></p></div>');zoom.style.display='block';lis[cur].style.visibility='hidden';
      /* the open card's scene carries on from where the card's was */
      const z=$('af-scene',zoom);if(z&&z.poster){z.currentTime=RM?z.poster:at;if(at<z.poster)playOnce(z)}
      stage.classList.add('zooming');twins(true);render(0)}
    if(t===0&&info){const m=mode;mode='project';setInfo(false);mode=m}
    if(t===0){const z=$('af-scene',zoom);if(z){films[cur].currentTime=Math.min(z.currentTime,z.poster);stopScene(z)}}
    mode='phys';names(t);P.go(t)};
  const goIn=()=>{if(mode==='home')physTo(1)},goOut=()=>{if(mode!=='home')physTo(0)};
  /* drag the open card: down closes it, up meets the rubber band; on release it keeps the finger's speed */
  const rubber=(x,dd,c=.55)=>(1-1/(c*x/dd+1))*dd;let drag=null;
  zoom.addEventListener('pointerdown',e=>{if(mode!=='project'&&mode!=='phys')return;drag={y0:e.clientY,p0:P.x,moved:0,held:false,s:[[performance.now(),P.x]]};try{zoom.setPointerCapture(e.pointerId)}catch(_){}});
  zoom.addEventListener('pointermove',e=>{if(!drag)return;const dy=e.clientY-drag.y0;drag.moved=Math.max(drag.moved,Math.abs(dy));if(drag.moved<5)return;
    if(info){mode='project';setInfo(false)}mode='phys';drag.held=true;const span=.5*H;let p=drag.p0-dy/span;if(p>1)p=1+rubber((p-1)*span,H)/span;if(p<0)p=-rubber(-p*span,H)/span;
    P.hold(p);drag.s.push([performance.now(),p]);if(drag.s.length>6)drag.s.shift()});
  const endDrag=()=>{if(!drag)return;const g=drag;drag=null;
    if(!g.held){if(P.to===1&&mode==='project')setInfo(!info);else if(P.to===0)physTo(1);return}
    const a=g.s[0],z=g.s[g.s.length-1],dt=Math.max(.016,(z[0]-a[0])/1000),v=(z[1]-a[1])/dt,t=P.x+v*.2>.5?1:0;
    if(t===0&&info){mode='project';setInfo(false)}mode='phys';names(t);P.go(t,v)};
  zoom.addEventListener('pointerup',endDrag);zoom.addEventListener('pointercancel',endDrag);
  zoom.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();setInfo(!info)}});
  ul.addEventListener('click',e=>{const li=e.target.closest('li');if(!li)return;if(mode==='phys'&&P.to===0){physTo(1);return}if(mode!=='home')return;const c=+li.dataset.c;if(c===cur)goIn();else goTo(c)});
  b1.addEventListener('click',()=>{if(mode==='home')goIn();else if(mode==='project')setInfo(!info);else physTo(1)});
  bk.addEventListener('click',goOut);
  stage.addEventListener('keydown',e=>{if(e.key==='Escape'){goOut();return}if(e.target!==stage)return;
    if(e.key==='ArrowDown'||e.key==='ArrowRight'){goTo(cur+1);e.preventDefault()}else if(e.key==='ArrowUp'||e.key==='ArrowLeft'){goTo(cur-1);e.preventDefault()}else if(e.key==='Enter'){goIn();e.preventDefault()}});

  /* the stage's sizes: the page's unit and columns on a wide screen, a 37.5-unit phone stage under 1160px */
  const build=()=>{PH=innerWidth<1160;stage.classList.toggle('ph',PH);W=stage.clientWidth;u=PH?W/37.5:A.unit();H=Math.min(81*u,vh()-barH());
    stage.style.setProperty('--u',u+'px');stage.style.height=H+'px';
    const sr=stage.getBoundingClientRect(),r=ruler.map(x=>x.getBoundingClientRect());geo={tx:r[0].left-sr.left,zx:r[1].left-sr.left,zw:r[1].width,sx:PH?r[2].left-sr.left:r[1].left-sr.left+(r[1].width-CW*u)/2};
    stage.style.setProperty('--tx',geo.tx+'px');stage.style.setProperty('--sx',geo.sx+'px');stage.style.setProperty('--bx',full().left-7.4*u+'px');
    seg=.5*vh();hold.style.height=H+lead()+N*seg+'px';
    /* back to the stack, with nothing mid-move */
    if(info){info=false;b1.classList.remove('on')}
    P.set(0);[hd,bki,dots,btns].forEach(e=>{e.style.transform=''});
    stage.classList.add('zooming');place();setDots();ul.offsetHeight;stage.classList.remove('zooming');onScroll()};
  /* a phone's bars come and go as it scrolls, which changes the window's height but not its width: only a new width is a new layout */
  const refit=()=>{if(innerWidth!==width){width=innerWidth;build()}};
  new IntersectionObserver(es=>es.forEach(e=>{const was=seen;seen=e.isIntersecting;if(seen&&!was&&mode==='home')playCentre();if(!seen)films.forEach(stopScene)}),{threshold:.3}).observe(stage);
  addEventListener('scroll',onScroll,{passive:true});addEventListener('resize',refit);ready.then(()=>{width=innerWidth;build()})}}

/* ---------- how it works: the floor's film runs through the four steps. Find is the whole floor with its roads; Propose is
   one request today; Build is the agent arriving at the desk; Simulate is the same request with the agent.
   Wide screens: one held scene, and the scroll position moves the film and the week. Narrow screens: the steps scroll past,
   and the film plays each step's part once. ---------- */
{const how=$('#how'),stepsEl=$('.pp-steps',how),pinEl=$('.pp-steps-pin',how),film=$('#pp-floor'),tabs=$$('.pp-seg a[data-tab]',how),cards=$$('.pp-card',how),days=$$('#pp-week button'),
   poc=$('#pp-poc'),chart=$('.pp-chart',how),marks=$$('.pp-chart i',how),lines=$$('.pp-dayline span',how);
  const PART=[[.3,1.75],[1.8,10.15],[10.2,12.7],[12.7,17]],pinHow=matchMedia('(min-width:1160px) and (min-height:700px)');let cur=0,first=true,run=0;
  const scrub=()=>!RM&&pinHow.matches;
  /* the film plays one step's part and holds on its last moment */
  const playPart=n=>{const [a,b]=PART[n-1],id=++run;if(RM){film.currentTime=T0+b;return}let t=a,last=performance.now();
    const tick=now=>{if(id!==run)return;t=Math.min(b,t+Math.min(.05,(now-last)/1000));last=now;film.currentTime=T0+t;if(t<b)requestAnimationFrame(tick)};requestAnimationFrame(tick)};
  const setStep=n=>{if(n===cur)return;cur=n;
    tabs.forEach(t=>{if(+t.dataset.tab===n)t.setAttribute('aria-current','step');else t.removeAttribute('aria-current')});
    cards.forEach(c=>c.classList.toggle('cur',+c.dataset.step===n));setDay(null);
    if(scrub()){if(!first)A.riseLines($('h3',cards[n-1]),180)}else playPart(n);first=false};
  const setDay=b=>{const k=b?days.indexOf(b):-1;days.forEach(x=>x.setAttribute('aria-pressed',x===b));marks.forEach((m,i)=>m.classList.toggle('on',i===k));
    lines.forEach((l,i)=>{l.classList.toggle('on',i===k);l.classList.toggle('up',k>=0&&i<k)})};
  const io=new IntersectionObserver(es=>{if(scrub())return;es.forEach(e=>{if(e.isIntersecting)setStep(+e.target.dataset.step)})},{rootMargin:'-55% 0px -45% 0px'});
  cards.forEach(c=>io.observe(c));
  if(!RM)how.classList.add('pin');
  let pp=2;if(!RM)setInterval(()=>{if(scrub()||cur!==3)return;pp=(pp+1)%3;poc.dataset.p=pp},1400);
  /* the steps take unequal lengths of scroll: today's request is the longest part of the film, and the week has five days */
  const SEG=[.7,1.3,.8,1.6],SEGT=SEG.reduce((a,b)=>a+b);
  const uOf=p=>{let x=p*SEGT;for(let i=0;i<4;i++){if(x<=SEG[i]||i===3)return i+clamp(x/SEG[i],0,.9999);x-=SEG[i]}};
  const pOf=u=>{const i=Math.min(3,Math.floor(u));let x=0;for(let k=0;k<i;k++)x+=SEG[k];return(x+(u-i)*SEG[i])/SEGT};
  const trackTop=()=>stepsEl.getBoundingClientRect().top+scrollY-barH(),trackLen=()=>Math.max(1,stepsEl.offsetHeight-pinEl.offsetHeight);
  $('#pp-week').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
    if(scrub()){scrollToY(trackTop()+trackLen()*pOf(3+(days.indexOf(b)+.5)/5));return}
    setDay(b.getAttribute('aria-pressed')==='true'?null:b)});
  let uNow=0,uGoal=0,running=false,lastDay=-1;
  const draw=u=>{const n=Math.min(4,Math.floor(u)+1),f=u-(n-1);setStep(n);film.currentTime=T0+lerp(PART[n-1][0],PART[n-1][1],f);
    if(n===3){const p3=f<.3?0:f<.6?1:2;if(poc.dataset.p!=p3)poc.dataset.p=p3}
    if(n===4){const x=f*5,k=Math.min(4,Math.floor(x)),df=x-k;if(k!==lastDay||days[k].getAttribute('aria-pressed')!=='true'){lastDay=k;setDay(days[k])}
      chart.style.setProperty('--gp',((20*k+20*clamp(df*2.2)+2)/100).toFixed(4))}
    else{lastDay=-1;chart.style.setProperty('--gp',n<4?'0':'1')}};
  /* the scene glides toward where the scroll puts it, so a fast flick reads as a quick fast-forward, never a jump */
  const frame=()=>{const dl=uGoal-uNow;if(Math.abs(dl)<.0004){uNow=uGoal;draw(uNow);running=false;return}uNow+=dl*.16;draw(uNow);requestAnimationFrame(frame)};
  const where=()=>uOf(clamp((scrollY-trackTop())/trackLen()))||0;
  const howScroll=()=>{if(!scrub())return;uGoal=where();if(!running){running=true;requestAnimationFrame(frame)}};
  const howMode=()=>{run++;if(scrub()){cur=0;first=true;uNow=uGoal=where();draw(uNow)}else{chart.style.removeProperty('--gp');cur=0;first=true;setStep(1)}};
  tabs.forEach(t=>t.addEventListener('click',e=>{if(!scrub())return;e.preventDefault();scrollToY(trackTop()+trackLen()*pOf(+t.dataset.tab-1+.3))}));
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
  ready.then(()=>open(0,true))}}
}
