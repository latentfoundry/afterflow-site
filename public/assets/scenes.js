/* Product scenes drawn in the page. Each scene is a picture that is a function of time, so it can pause, restart and scale as one piece.
   Motion follows the style guide: the flow curve for large moves, lines rising from behind a mask, a masked swap of 160%, and springs for small state changes. */
(()=>{
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),lerp=(a,b,t)=>a+(b-a)*t;
const cbez=(x1,y1,x2,y2)=>x=>{if(x<=0)return 0;if(x>=1)return 1;const X=t=>3*x1*t*(1-t)*(1-t)+3*x2*t*t*(1-t)+t*t*t,Y=t=>3*y1*t*(1-t)*(1-t)+3*y2*t*t*(1-t)+t*t*t;let lo=0,hi=1,t=.5;for(let i=0;i<22;i++){t=(lo+hi)/2;if(X(t)<x)lo=t;else hi=t}return Y(t)};
const flow=cbez(.32,0,0,1);            /* --ease-flow: zooms, swaps, slides, 1.2s */
const state=cbez(.785,.135,.15,.86);   /* --ease-state: fill and shape, 0.3s */
const out=x=>1-Math.pow(1-clamp(x),3); /* --ease-out: line reveals and fades */
const seg=(t,a,d)=>clamp((t-a)/d);
const spring=(t,k=200,c=17)=>{if(t<=0)return 0;const w0=Math.sqrt(k),z=c/(2*w0),wd=w0*Math.sqrt(1-z*z);return 1-Math.exp(-z*w0*t)*(Math.cos(wd*t)+z*w0/wd*Math.sin(wd*t))};
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const h=(tag,cls,html)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(html!=null)e.innerHTML=html;return e};
const NS='http://www.w3.org/2000/svg';
const s=(tag,a={})=>{const e=document.createElementNS(NS,tag);for(const k in a)e.setAttribute(k,a[k]);return e};
/* a line of text behind a mask: p rises it in over 0.55s */
const line=(cls,text)=>{const m=h('span','m '+cls),l=h('span','l',text);m.appendChild(l);m.l=l;return m};
const put=(m,p,q=0)=>{m.l.style.transform=`translateY(${q>0?-125*q:(1-p)*125}%)`};
const lineIn=(m,t,at)=>put(m,out(seg(t,at,.55)));
/* a masked swap: the old text leaves upward as the new one arrives from below, each moving 160% of its height on the flow curve */
const swapBox=(cls,texts)=>{const m=h('span','sw '+cls);m.items=texts.map(x=>{const e=h('span','si',x);m.appendChild(e);return e});return m};
const setSwap=(m,pos)=>m.items.forEach((e,i)=>{const d=clamp(i-pos,-1,1);e.style.transform=m.full?`translateY(${d*(m._oh||(m._oh=m.offsetHeight))*1.1}px)`:`translateY(${d*160}%)`;e.style.visibility=Math.abs(d)>=1?'hidden':'visible'});
/* a swap box that moves by its own height reads that height once, and again after the window changes size */
addEventListener('resize',()=>document.querySelectorAll('af-scene .sw').forEach(m=>{m._oh=0}));
const swapPos=(t,T)=>{let pos=-1;T.forEach((at,k)=>{if(t>=at)pos=k-1+flow(seg(t,at,1.2))});return pos};
/* things fade in and rise, 0.72s on the flow curve */
const riseIn=(e,t,at,dist=3)=>{const p=flow(seg(t,at,.72));e.style.opacity=p;e.style.translate=`0 ${(1-p)*dist}em`};
/* hours and minutes, rounded to the minute first so 25.999 h reads 26 h, never 25 h 60 min */
const hm=v=>{const t=Math.round(v*60),H=Math.floor(t/60),M=t%60;return M?`${H} h ${M} min`:`${H} h`};
/* text has no exit move: the block it sits in fades out in 0.35s */
const fade=(el,t,dur)=>{el.style.opacity=1-seg(t,dur-.4,.35)};
const wrap=r=>{const p=h('div','panel'),i=h('div','in');p.appendChild(i);r.appendChild(p);return i};

const SCENES={};

/* ---------- the company: its floor, with the routes work takes across it coloured the way a map colours traffic.
   Then the camera moves in and follows one ticket, with the hours it has taken beside it. The desk sends it to the wrong team,
   where it waits, and it crawls on in red to the team that resolves it. The same ticket runs again with a routing agent at the desk,
   straight to the right team in green, and the camera pulls back. ---------- */
let floorN=0;
SCENES.company={dur:17.4,poster:17.6,free:true,
 /* the loop, in seconds: the camera moves in, the first run ends and the camera glides back, the second run starts, the camera pulls back */
 K:{IN:1.8,WAIT:6.1,LEAVE:7.9,BACK:10.2,R2:11.4,DESK2:12.5,OUT:14.9},
 /* the hours on the ticket at each moment of the two runs */
 H:[[[2.8,0],[4,1],[4.4,1.5],[6.1,2.5],[7.9,19],[9.5,25]],[[11.4,0],[14.65,9]]],
 WIDE:{x:290,y:560,w:2090,h:1300},NEAR:{w:900,h:600},
 build(root){const F=window.AF_FLOOR,st={F,root},me=this;
  const svg=s('svg',{viewBox:'-770 -110 2240 1400',class:'floor','aria-hidden':'true'});root.appendChild(svg);st.svg=svg;
  const gG=s('g');svg.appendChild(gG);st.ground=gG;st.hot={};const col=[],byRoom=[];Object.entries(F.teams).forEach(([n,t])=>{col[t.room]=t.c;byRoom[t.room]=n});
  /* The slab has softly rounded corners and no walls on its outer edges. Its corners are rounded on the plan, so on screen each
     one is the quarter of an ellipse the floor's angle makes of a circle. The front of the slab is one shape, the lower outline
     and the same outline 28 units down, shaded from its left face's colour to its right face's across the front corner. The
     rooms and the corridor are clipped to the rounded top. */
  const sb=F.ground.find(g=>g.c==='slab').p,O=[sb[0],sb[1]],U=[sb[2]-sb[0],sb[3]-sb[1]],V=[sb[6]-sb[0],sb[7]-sb[1]],R=40,TH=28,id='afs'+(++floorN);
  const ra=R/Math.hypot(...U),rb=R/Math.hypot(...V),at=(a,b)=>[O[0]+a*U[0]+b*V[0],O[1]+a*U[1]+b*V[1]],top=[];
  [[1-ra,rb,-90],[1-ra,1-rb,0],[ra,1-rb,90],[ra,rb,180]].forEach(([ca,cb,a0])=>{for(let k=0;k<=10;k++){const t=(a0+9*k)*Math.PI/180;top.push(at(ca+ra*Math.cos(t),cb+rb*Math.sin(t)))}});
  const pts=q=>q.map(p=>p[0].toFixed(1)+' '+p[1].toFixed(1)).join(' ');
  let lo=0,hi=0;top.forEach((p,i)=>{if(p[0]<top[lo][0])lo=i;if(p[0]>top[hi][0])hi=i});
  const front=[];for(let i=hi;;i=(i+1)%top.length){front.push(top[i]);if(i===lo)break}
  const side=front.concat(front.slice().reverse().map(p=>[p[0],p[1]+TH])),fx=at(1,1)[0];
  const defs=s('defs');svg.insertBefore(defs,gG);const cp=s('clipPath',{id:id+'c'});cp.appendChild(s('polygon',{points:pts(top)}));
  const gr=s('linearGradient',{id:id+'g',gradientUnits:'userSpaceOnUse',x1:fx-R,y1:0,x2:fx+R,y2:0});gr.append(s('stop',{class:'sl',offset:0}),s('stop',{class:'sr',offset:1}));defs.append(cp,gr);
  {const sh=s('g',{class:'shade',transform:'translate(0 64)'});for(let k=0;k<5;k++){const p=s('polygon',{points:pts(side)});p.style.setProperty('--k',k);sh.appendChild(p)}gG.appendChild(sh)}
  gG.appendChild(s('polygon',{class:'slab-side',points:pts(side),fill:`url(#${id}g)`}));gG.appendChild(s('polygon',{class:'slab',points:pts(top)}));
  const gIn=s('g',{'clip-path':`url(#${id}c)`});gG.appendChild(gIn);
  F.ground.filter(g=>!/^slab/.test(g.c)).forEach(g=>gIn.appendChild(s('polygon',{class:g.c,points:g.p.join(' ')})));
  F.ground.filter(g=>g.c==='room-floor').forEach((g,i)=>{const p=s('polygon',{class:'hot c-'+col[i],points:g.p.join(' ')});gIn.appendChild(p);st.hot[byRoom[i]]=p});
  /* roads: a white casing, a colour for how freely work moves, and white marks that travel faster where it is free */
  const layers=par=>{const o={};['case','col','dash'].forEach(k=>{o[k]=s('g');par.appendChild(o[k])});return o};
  const road=(L,d,sev)=>{const o={sev};o.case=s('path',{class:'case',d,pathLength:1});o.col=s('path',{class:'col s-'+sev,d,pathLength:1});o.dash=s('path',{class:'dash',d});L.case.appendChild(o.case);L.col.appendChild(o.col);L.dash.appendChild(o.dash);o.len=o.dash.getTotalLength();return o};
  const T=i=>F.trunk[i].d,gNet=st.gNet=s('g',{class:'net'});svg.appendChild(gNet);const NL=layers(gNet);
  st.net=[[T(1),'g'],[T(2),'g'],[T(3),'g'],[T(4),'g'],[T(5),'g'],['M-149 236L-19 311','g'],['M-19 311L977 886','o'],[T(6),'g'],[T(7),'r'],[T(8),'g'],[T(9),'r'],[T(10),'o'],[T(11),'r'],[T(12),'g'],[T(13),'o'],[T(14),'o'],[T(15),'o']].map(([d,v])=>road(NL,d,v));
  /* the ticket's two runs, each a list of roads with the second it sets off on that road and the seconds it takes.
     Today: in to the desk, on to the wrong team, then in red to the right one. With the agent: in to the desk, then straight to the right team. */
  const route=parts=>{const g=s('g',{class:'route'});svg.appendChild(g);const L=layers(g);return{g,parts:parts.map(([d,v,at,dur])=>Object.assign(road(L,d,v),{at,dur}))}};
  const IN=T(3)+'L-19 311L-113 365';
  st.runs=[route([[IN,'g',2.8,1.2],['M-113 365L-19 311L500.6 611L594.1 557','g',4.4,1.7],['M594.1 557L500.6 611L647.8 696L554.3 750','r',7.9,1.6]]),
   route([[IN,'g',11.4,1.1],['M-113 365L-19 311L647.8 696L554.3 750','g',12.75,1.9]])];
  const gB=s('g');svg.appendChild(gB);
  st.boxes=F.boxes.filter(b=>!(b.k==='wall'&&b.f[0][1]-b.f[0][7]>40)).map(b=>{const g=s('g',{class:b.k+(b.c?' c-'+b.c:'')});['f-left','f-right','f-top'].forEach((c,i)=>g.appendChild(s('polygon',{class:c,points:b.f[i].join(' ')})));gB.appendChild(g);return g});
  /* the names of the three teams the ticket meets, written the way a map names a place: grey, and ink while the ticket is there */
  /* each line is its own text, placed from the text size on every frame the size changes. An offset written in em would do, but
     Safari keeps the em from the size the text had when it was first drawn, and a second line then lands on the ticket's hours. */
  st.lines=[];
  const words=(cls,text)=>{const e=s('g',{class:cls}),two=text.length>16&&text.indexOf(' and ')>0,ls=two?[text.slice(0,text.indexOf(' and ')+4),text.slice(text.indexOf(' and ')+5)]:[text];
   ls.forEach((l,i)=>{const t=s('text');t.textContent=l;t._off=two?(i?.86:-.3):.3;t.setAttribute('y',(t._off*40).toFixed(1));e.appendChild(t);st.lines.push(t)});return e};
  const gL=st.gL=s('g',{class:'names'});svg.appendChild(gL);
  st.names=[['Desk and support',24,600],['Incident and continuity',570,394],['Operations and monitoring',530,866]].map(([n,x,y])=>{const g=s('g',{transform:`translate(${x} ${y})`}),on=words('on',n);g.append(words('off',n),on);gL.appendChild(g);return on});
  /* the routing agent: an ink mark at the desk, with its name, and a ring as it sends the ticket on */
  const ag=st.ag=s('g',{class:'agent',transform:'translate(-187 408)'});st.agRing=s('circle',{class:'ring',r:1});st.agDot=s('g');
  st.agDot.append(s('circle',{class:'body',r:30}),s('path',{class:'spark',d:'M0-17C1.8-6.5 6.5-1.8 17 0 6.5 1.8 1.8 6.5 0 17-1.8 6.5-6.5 1.8-17 0-6.5-1.8-1.8-6.5 0-17Z'}));
  st.agName=s('g');st.agName.appendChild(words('on','Routing agent'));ag.append(st.agRing,st.agDot,st.agName);svg.appendChild(ag);
  /* the ticket: a dot on the road with the hours it has taken, and two rings that spread from it while it waits */
  const tk=st.tk=s('g',{class:'tk'});st.rings=[s('circle',{class:'ring',r:1}),s('circle',{class:'ring',r:1})];st.dot=s('g');st.dot.append(s('circle',{class:'rim',r:27}),s('circle',{class:'core',r:16}));
  st.hrs=s('text',{class:'hrs'});tk.append(...st.rings,st.dot,st.hrs);svg.appendChild(tk);
  /* the reading: what the floor shows and the three places work waits. On the run with the agent it swaps to the simulated result. */
  const box=st.box=h('div','co panel'),inn=h('div','in');box.appendChild(inn);root.appendChild(box);
  st.head=[swapBox('ct',['Where work waits','With a routing agent']),swapBox('cn num',['97%','9 h']),swapBox('cs',['of a case’s time is spent waiting','to resolve a misrouted ticket']),swapBox('cq',['2.1k cases a week, five teams','Was 25 h. Faster in every simulated week.'])];st.head.forEach(l=>inn.appendChild(l));
  st.rows=[['Ticket routing','12% go to the wrong team first'],['Change approval','4.8 days waiting for the weekly board'],['Incident routing','15% reach the wrong person first']]
   .map(([a,b])=>{const r=h('div','cr');r.append(line('ra',a),line('rb',b));inn.appendChild(r);return r});
  /* the part of the scene the reading leaves free: the camera frames the floor inside it */
  const measure=()=>{const W=root.clientWidth,H=root.clientHeight;if(!W||!H)return;const m=.03*Math.min(W,H)+8,shown=box.offsetParent&&box.offsetWidth;
   st.view=!shown?{W,H,x:m,y:m,w:W-2*m,h:H-2*m}:box.offsetWidth>.6*W?{W,H,x:m,y:m,w:W-2*m,h:box.offsetTop-2*m}:{W,H,x:m,y:m,w:box.offsetLeft-2*m,h:H-2*m};
   if(st.t!=null)me.render(st,st.t)};
  if(window.ResizeObserver)new ResizeObserver(measure).observe(root);measure();
  return st},
 /* a ticket travels at a steady speed and eases only as it leaves and arrives */
 go(x){x=clamp(x);const e=.18;return x<e?x*x/(2*e*(1-e)):x>1-e?1-(1-x)*(1-x)/(2*e*(1-e)):(x-e/2)/(1-e)},
 /* how much of a road the ticket has covered, and where that puts it on its run */
 done(p,tc){return this.go((tc-p.at)/p.dur)},
 on(run,tc){let last=run.parts[0],q=0;for(const p of run.parts){const d=this.done(p,tc);if(d>0||p===last){last=p;q=d}}return last.dash.getPointAtLength(q*last.len)},
 /* the ticket's place at a moment of the loop, and the place the camera aims at: the same, but for the glide back to the start */
 place(st,tc,aim){const K=this.K,[a,b]=st.runs;
  if(tc<K.BACK+(aim?0:.6))return this.on(a,tc);
  if(aim&&tc<K.R2){const p=this.on(a,K.BACK),q=this.on(b,0),f=flow(seg(tc,K.BACK,1.2));return{x:lerp(p.x,q.x,f),y:lerp(p.y,q.y,f)}}
  return this.on(b,tc)},
 hours(keys,tc){let v=keys[0][1];for(let i=1;i<keys.length;i++){const[a,x]=keys[i-1],[b,y]=keys[i];if(tc>=a)v=lerp(x,y,clamp((tc-a)/(b-a)))}return Math.round(v)+' h'},
 render(st,t){st.t=t;const N=st.boxes.length,A=1.3,D=this.dur,K=this.K,SP={g:150,b:150,o:55,r:16};
  st.ground.style.opacity=out(seg(t,0,.5));
  if(t<A+.2||!st.built){st.boxes.forEach((g,i)=>{const p=out(seg(t,.08+i/N*.6,.5));g.style.opacity=p;g.style.transform=`translateY(${(p-1)*90}px)`});st.built=t>=A+.2}
  const tt=Math.max(0,t-A),tc=tt%D,lap=Math.floor(tt/D),first=tc<K.BACK+.6,end=1-seg(tc,D-.4,.4);
  /* the floor stays muted from the moment the camera moves in until the loop ends, so it does not regain its colours between the two runs */
  const foc=Math.min(seg(tc,K.IN,.5),end);
  st.net.forEach((r,i)=>{const p=flow(seg(t,A-.7+i*.05,1.2));r.case.style.strokeDashoffset=r.col.style.strokeDashoffset=1.02-1.02*p;r.dash.style.strokeDashoffset=-t*SP[r.sev];r.dash.style.opacity=seg(t,A+.6,.5)*(1-foc)});
  st.gNet.style.setProperty('--mute',foc);
  /* each run's roads are drawn as far as the ticket has travelled */
  const [a,b]=st.runs,draw=p=>{const q=this.done(p,tc);p.case.style.strokeDashoffset=p.col.style.strokeDashoffset=1.02-1.02*q;p.dash.style.strokeDashoffset=-t*SP[p.sev];p.dash.style.opacity=q>=1?1:0};
  a.g.style.opacity=seg(tc,K.IN+.3,.3)*(1-seg(tc,K.BACK,.4));a.parts.forEach(draw);
  b.g.style.opacity=seg(tc,K.R2-.3,.3)*end;b.parts.forEach(draw);
  /* the camera: the whole floor, then close on the ticket and following it a little behind, then the whole floor again */
  const v=st.view;let z=0,k=0;if(v){z=flow(seg(tc,K.IN,1.2))-flow(seg(tc,K.OUT,1.2));const W=this.WIDE,Nr=this.NEAR,k0=Math.min(v.w/W.w,v.h/W.h),k1=Math.max(k0,Math.min(v.w/Nr.w,v.h/Nr.h));k=k0*Math.pow(k1/k0,z);
   let cx=W.x,cy=W.y;
   /* a scene built on this one may set the camera itself: st.cam is where it looks and how close. The view is then written once a frame. */
   if(st.cam){cx=st.cam.cx;cy=st.cam.cy;k=st.cam.k;z=k1>k0?clamp(Math.log(k/k0)/Math.log(k1/k0)):0}
   else if(z>0){const p=[0,.2,.4].map(d=>this.place(st,tc-d,true));cx=lerp(W.x,(p[0].x+p[1].x+p[2].x)/3,z);cy=lerp(W.y,(p[0].y+p[1].y+p[2].y)/3,z)}
   const vb=`${(cx-(v.x+v.w/2)/k).toFixed(1)} ${(cy-(v.y+v.h/2)/k).toFixed(1)} ${(v.W/k).toFixed(1)} ${(v.H/k).toFixed(1)}`;
   if(st.vb!==vb){st.vb=vb;st.svg.setAttribute('viewBox',vb)}
   /* roads thicken on screen as the camera moves in, though less than the floor grows. Names keep one size on screen, 14px or more. */
   st.svg.style.setProperty('--sw',Math.sqrt(k0/k).toFixed(3));const lf=(Math.max(14,.013*v.W)/k).toFixed(2);if(st.lf!==lf){st.lf=lf;st.svg.style.setProperty('--lf',lf+'px');st.lines.forEach(e=>e.setAttribute('y',(e._off*lf).toFixed(1)))}}
  const px=k?1/k:0,near=seg(z,.55,.4);
  /* the ticket: green while it moves freely, red from the moment it waits at the wrong team */
  const m=this.place(st,tc),red=first?state(seg(tc,K.WAIT,.3)):0,shown=Math.max(0,first?spring(tc-K.IN-.5,200,17)*(1-out(seg(tc,K.BACK,.3))):spring(tc-K.R2+.5,200,17)*end);
  st.tk.setAttribute('transform',`translate(${m.x.toFixed(1)} ${m.y.toFixed(1)})`);st.tk.style.setProperty('--red',red);st.dot.style.transform=`scale(${shown.toFixed(3)})`;
  const hrs=this.hours(this.H[first?0:1],tc);if(st.hr!==hrs){st.hr=hrs;st.hrs.textContent=hrs}
  st.hrs.setAttribute('y',(-34-10*px).toFixed(1));st.hrs.style.opacity=Math.min(1,shown)*near*(first?seg(tc,2.8,.3):seg(tc,K.R2,.3));
  const waiting=first?seg(tc,K.WAIT,.2)*(1-seg(tc,K.LEAVE-.2,.4)):0;
  st.rings.forEach((r,i)=>{const ph=((tc-K.WAIT)/1.1+i*.5)%1;r.setAttribute('r',(20+out(ph)*70).toFixed(1));r.style.opacity=waiting*(1-ph)*(tc>K.WAIT+i*.55?1:0)});
  /* the wrong team takes its colour while the ticket waits there, and each team's name turns to ink while the ticket is with it */
  const hot=first?.5*seg(tc,K.WAIT-.2,.5)*(1-seg(tc,K.LEAVE,.8)):0,on=hot>.25?'rose':'';
  for(const n in st.hot)st.hot[n].style.opacity=n==='Incident and continuity'?hot:0;
  if(st.on!==on){st.on=on;st.svg.dataset.f=on}
  st.gL.style.opacity=near;
  [first?seg(tc,3.8,.3)*(1-seg(tc,4.6,.4)):0,first?seg(tc,K.WAIT-.2,.3)*(1-seg(tc,K.LEAVE,.5)):0,first?seg(tc,9.3,.3)*(1-seg(tc,K.BACK,.4)):seg(tc,14.5,.3)].forEach((p,i)=>{st.names[i].style.opacity=p});
  /* the agent arrives at the desk before the second run, and a ring leaves it as it sends the ticket on */
  const agent=first?0:spring(tc-K.BACK-.9,200,17)*end,ph=seg(tc,K.DESK2-.05,.9);
  st.agDot.style.transform=`scale(${Math.max(0,agent).toFixed(3)})`;st.agName.setAttribute('transform',`translate(0 ${(46+17*px).toFixed(1)})`);st.agName.style.opacity=Math.min(1,Math.max(0,agent))*near;
  st.agRing.setAttribute('r',(30+out(ph)*62).toFixed(1));st.agRing.style.opacity=first||ph<=0?0:1-ph;
  /* the heading, the figure and its two lines swap behind their masks when the agent's result arrives, and swap back as the loop restarts */
  st.head.forEach((m,i)=>{const d=i*.055,pos=lap===0&&t<A+1?-1+out(seg(t,A-.7+d,.55)):tc>=K.BACK?flow(seg(tc-K.BACK,.1+d,1.2)):lap>0?1-flow(seg(tc,d,1.2)):0;setSwap(m,pos)});
  /* the row for ticket routing carries a red mark from the moment the ticket waits, and a green one once the agent's run arrives */
  const mark=first?seg(tc,K.WAIT,.35)*(1-seg(tc,K.BACK,.3)):seg(tc,14.4,.35)*end;
  st.rows.forEach((r,i)=>{const p=flow(seg(t,A-.35+i*.08,.72));r.style.setProperty('--on',i===0?mark:0);r.style.setProperty('--mk',first?'#E5484D':'var(--go)');
   if(t<A+1){r.style.opacity=p;r.style.translate=`0 ${(1-p)*2.4}em`}else{r.style.translate='';r.style.opacity=i===0?1:1-.6*foc}})}};

/* ---------- find: what was found, then ranked by what it returns ---------- */
SCENES.find={dur:7.6,poster:5.2,
 build(root){root=wrap(root);const st={rows:[]};root.appendChild(st.title=line('ttl abs','Where to use agents'));
  const R=[{n:'Change approval',f:'4.8 days waiting for approval',v:96,pre:'up to ',to:1,c:'lilac'},{n:'Incident routing',f:'15% reach the wrong person first',v:59,pre:'',to:2,c:'pink'},{n:'Ticket routing',f:'12% go to the wrong team first',v:205,pre:'',to:0,c:'blue',best:'25 h to 9 h with a routing agent'}];
  for(let i=0;i<3;i++){const r=h('i','rule abs');r.style.setProperty('--i',i);root.appendChild(r)}
  R.forEach((r,i)=>{const e=h('div','frow abs c-'+r.c);e.appendChild(r.hl=h('i','hl'));e.append(r.rk=line('rk num',String(r.to+1)),r.nm=h('span','nm',r.n),r.fa=line('fa',r.f),r.vl=h('span','vl num'),r.yr=h('span','yr','a year'),r.tr=h('span','tr'));
   if(r.best){r.be=line('fa be',r.best);e.appendChild(r.be)}r.tr.appendChild(r.bar=h('i'));r.e=e;r.from=i;root.appendChild(e);st.rows.push(r)});st.root=root;return st},
 render(st,t){lineIn(st.title,t,.1);const k=flow(seg(t,2.5,1.2));
  st.rows.forEach((r,i)=>{const p=flow(seg(t,.5+i*.08,.72)),c=flow(seg(t,1+i*.08,1.2));
   r.e.style.opacity=p;r.e.style.setProperty('--pos',lerp(r.from,r.to,k));r.e.style.setProperty('--dy',(1-p)*3);
   r.vl.textContent=r.pre+'$'+Math.round(r.v*c)+'k';r.bar.style.transform=`scaleX(${r.v/205*c})`;
   lineIn(r.rk,t,3.6+r.to*.055);
   const sel=r.best?state(seg(t,4.4,.3)):0;r.bar.style.opacity=.62+.38*sel;r.hl.style.opacity=sel;
   if(r.best){r.fa.style.opacity=1-seg(t,4.4,.3);lineIn(r.be,t,4.58)}});
  fade(st.root,t,this.dur)}};

/* ---------- test: one typical week, today against the agent, reviewed the way a chess app reviews a game.
   Each day is one move: its moment is marked on the week, the sentence swaps, and both bars travel together. ---------- */
SCENES.test={dur:11,poster:9.5,
 build(root){root=wrap(root);const st={root};
  const SIGN={won:'M6.5 12.5l3.7 3.5 7.3-7.5',slow:'M12 7.5V12l3 2M12 5a7 7 0 1 0 .01 0',even:'M7 10h10M7 14h10',caught:'M12 6a3 3 0 1 0 .01 0M6.5 18.5c.9-3.5 2.9-4.7 5.5-4.7s4.6 1.2 5.5 4.7'};
  const D=st.D=[['Mon','won','Wrong team avoided, 19 h 36 min sooner.',26,6.4],['Tue','slow','Queue avoided, 3 h 20 min sooner.',30.67,7.73],['Wed','even','No difference.',36.67,13.73],['Thu','caught','The agent was wrong, and a person caught it.',36.77,13.83],['Fri','won','Wrong team avoided, 14 h sooner.',59.77,22.83]];
  st.T=D.map((_,k)=>1.2+k*1.55);
  root.append(st.title=line('ttl abs','A typical week'));
  const lane=(cls,name)=>{const w=h('div','lane abs '+cls),hd=h('div','hd'),v=h('span','v num'),tr=h('span','tr'),f=h('i');hd.append(h('span','n',name),v);tr.appendChild(f);w.append(hd,tr);root.appendChild(w);return{w,f,v}};
  st.a=lane('a','Today');st.b=lane('b','With the agent');
  /* the week, with one mark for each moment that mattered */
  const tk=st.track=h('div','wk abs');tk.appendChild(st.tf=h('i','tf'));root.appendChild(tk);
  st.marks=D.map((d,k)=>{const m=h('span','mk k-'+d[1],`<i class="nd"><svg viewBox="0 0 24 24"><path d="${SIGN[d[1]]}"/></svg></i><b>${d[0]}</b>`);m.style.left=k*25+'%';tk.appendChild(m);return m.firstChild});
  st.note=swapBox('note abs',D.map(d=>d[2]));st.note.full=true;root.appendChild(st.note);
  const sv=h('div','saved abs');sv.append(st.sv1=line('big num','36 h 56 min'),st.sv2=line('c2','saved this week'));root.appendChild(sv);return st},
 render(st,t){const D=st.D,T=st.T;lineIn(st.title,t,.1);riseIn(st.a.w,t,.5);riseIn(st.b.w,t,.58);riseIn(st.track,t,.66);
  const pos=swapPos(t,T);setSwap(st.note,swapPos(t-.08,T));
  const k=Math.floor(pos+1e-9),f=pos-k,at=(i,j)=>i<0?0:D[Math.min(i,4)][j],a=lerp(at(k,3),at(k+1,3),f),b=lerp(at(k,4),at(k+1,4),f);
  st.a.f.style.transform=`scaleX(${a/60})`;st.b.f.style.transform=`scaleX(${b/60})`;st.a.v.textContent=hm(a);st.b.v.textContent=hm(b);
  st.tf.style.transform=`scaleX(${clamp(pos/4)})`;
  /* a mark turns on as its day arrives: it fills in 0.3s and settles on the guide's spring */
  st.marks.forEach((m,i)=>{const on=T[i]+.55;m.style.setProperty('--on',state(seg(t,on,.3)));m.style.scale=.86+.14*spring(t-on,200,17)});
  const end=T[4]+1.45;lineIn(st.sv1,t,end);lineIn(st.sv2,t,end+.055);
  fade(st.root,t,this.dur)}};

/* ---------- approve: each stage swaps in, its documents rise line by line, and each mark turns on the way a toggle does ---------- */
SCENES.approve={dur:9.4,poster:8.1,
 build(root){root=wrap(root);const st={root};
  const S=[['Found',['Problem statement']],['Simulated',['Business case','AI impact assessment']],['Build',['Solution design','Change request for CAB']],['Live',['Runbook and handover']]];
  st.T=S.map((_,k)=>1.1+k*1.7);
  root.append(st.title=line('ttl abs','Ticket routing agent'),st.stage=swapBox('stage abs',S.map(x=>x[0])),st.count=swapBox('count abs num',S.map((x,i)=>`Stage ${i+1} of 4`)));
  /* --k counts the first document of each stage: a small scene shows only those */
  let n=0,k=0;st.docs=[];S.forEach(([name,ds],si)=>ds.forEach((d,j)=>{const e=h('div','doc abs'+(j?' more':''));e.style.setProperty('--i',n++);if(!j)e.style.setProperty('--k',k++);
   const o={e,at:st.T[si]+.5+j*.3,nm:line('n',d),tg:h('i','tg','<svg viewBox="0 0 24 24"><path d="M6.5 12.5l3.6 3.5 7.4-7.5"/></svg>')};e.append(o.nm,o.tg);root.appendChild(e);st.docs.push(o)}));return st},
 render(st,t){lineIn(st.title,t,.1);setSwap(st.stage,swapPos(t,st.T));setSwap(st.count,swapPos(t-.075,st.T));
  st.docs.forEach(d=>{d.e.style.opacity=seg(t,d.at-.1,.3);lineIn(d.nm,t,d.at);
   /* the mark: it fills and becomes a circle in 0.3s, and turns a quarter turn on the guide's spring (200 / 20) */
   const on=d.at+.75,p=state(seg(t,on,.3)),r=spring(t-on,200,20);d.tg.style.setProperty('--on',p);d.tg.style.rotate=`${(r-1)*90*(t>=on?1:0)}deg`});
  fade(st.root,t,this.dur)}};

/* a page may add scenes of its own: it sets AF_MORE_SCENES before this file loads, and is handed these scenes, curves and helpers */
if(window.AF_MORE_SCENES)Object.assign(SCENES,window.AF_MORE_SCENES({SCENES,clamp,lerp,flow,state,out,seg,spring,RM,h,s,line,lineIn,swapBox,setSwap,swapPos,riseIn,fade,wrap}));

/* ---------- the element: it plays, pauses and ends the way a film would ---------- */
customElements.define('af-scene',class extends HTMLElement{
 connectedCallback(){if(this._d)return;const d=this._d=SCENES[this.getAttribute('name')];this._t=0;this.paused=true;this.preload='auto';
  const root=h('div','sc');this.appendChild(root);this._st=d.build(root);this._draw=()=>d.render(this._st,this._t);
  (document.fonts&&document.fonts.ready||Promise.resolve()).then(()=>{if(d.layout)d.layout(this._st);if(RM&&!this._ran)this._t=d.poster;this._draw()})}
 get duration(){return this._d.dur}
 /* the moment the scene is complete, before it fades out to end */
 get poster(){return this._d.poster}
 get currentTime(){return this._d.free?this._t%this._d.dur:this._t}
 set currentTime(v){this._t=v;this._draw()}
 play(){if(!this.paused)return Promise.resolve();this.paused=false;if(RM&&!this._ran)this._t=0;this._ran=true;let last=performance.now();const D=this._d.dur;
  /* a device that cannot keep up for about 45 frames running gets the lighter picture: no blur behind the panel */
  const tick=now=>{if(this.paused)return;const dt=(now-last)/1000;this._t+=Math.min(.05,dt);last=now;
   this._ema=this._ema==null?dt:this._ema*.9+dt*.1;this._slow=this._ema>.024?(this._slow||0)+1:0;if(this._slow>45)this.classList.add('lite');
   if(!this._d.free&&this._t>=D){if(this.hasAttribute('loop'))this._t-=D;else{this._t=D;this._draw();this.paused=true;this.dispatchEvent(new Event('ended'));return}}
   this._draw();this._raf=requestAnimationFrame(tick)};this._raf=requestAnimationFrame(tick);return Promise.resolve()}
 pause(){this.paused=true;cancelAnimationFrame(this._raf)}});
})();
