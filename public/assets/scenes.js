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
const setSwap=(m,pos)=>m.items.forEach((e,i)=>{const d=clamp(i-pos,-1,1);e.style.transform=m.full?`translateY(${d*m.offsetHeight*1.1}px)`:`translateY(${d*160}%)`;e.style.visibility=Math.abs(d)>=1?'hidden':'visible'});
const swapPos=(t,T)=>{let pos=-1;T.forEach((at,k)=>{if(t>=at)pos=k-1+flow(seg(t,at,1.2))});return pos};
/* things fade in and rise, 0.72s on the flow curve */
const riseIn=(e,t,at,dist=3)=>{const p=flow(seg(t,at,.72));e.style.opacity=p;e.style.translate=`0 ${(1-p)*dist}em`};
const hm=v=>{const H=Math.floor(v+1e-6),M=Math.round((v-H)*60);return M?`${H} h ${M} min`:`${H} h`};
/* text has no exit move: the block it sits in fades out in 0.35s */
const fade=(el,t,dur)=>{el.style.opacity=1-seg(t,dur-.4,.35)};
const wrap=r=>{const p=h('div','panel'),i=h('div','in');p.appendChild(i);r.appendChild(p);return i};

const SCENES={};

/* ---------- the company: its floor, the routes work takes across it coloured the way a map colours traffic,
   the three places work waits, and then the same floor with an AI agent on the worst of them ---------- */
SCENES.company={dur:8.8,poster:7.6,free:true,
 build(root){const F=window.AF_FLOOR,st={F,root};
  const svg=s('svg',{viewBox:'-770 -110 2240 1400',class:'floor','aria-hidden':'true'});root.appendChild(svg);st.svg=svg;
  svg.innerHTML='<defs><filter id="af-blur" x="-20%" y="-20%" width="140%" height="160%"><feGaussianBlur stdDeviation="34"/></filter></defs>';
  const gG=s('g');svg.appendChild(gG);st.ground=gG;st.hot={};const col=[],byRoom=[];Object.entries(F.teams).forEach(([n,t])=>{col[t.room]=t.c;byRoom[t.room]=n});
  {const sh=s('g',{class:'shade',transform:'translate(0 64)'});F.ground.filter(g=>/slab-(left|right)/.test(g.c)).forEach(g=>sh.appendChild(s('polygon',{points:g.p.join(' ')})));gG.appendChild(sh)}
  F.ground.forEach(g=>gG.appendChild(s('polygon',{class:g.c,points:g.p.join(' ')})));
  F.ground.filter(g=>g.c==='room-floor').forEach((g,i)=>{const p=s('polygon',{class:'hot c-'+col[i],points:g.p.join(' ')});gG.appendChild(p);st.hot[byRoom[i]]=p});
  /* roads: a white casing, a colour for how freely work moves, and white marks that travel faster where it is free */
  const layers=par=>{const o={};['case','col','dash'].forEach(k=>{o[k]=s('g');par.appendChild(o[k])});return o};
  const road=(L,d,sev)=>{const o={sev};o.case=s('path',{class:'case',d,pathLength:1});o.col=s('path',{class:'col s-'+sev,d,pathLength:1});o.dash=s('path',{class:'dash',d});L.case.appendChild(o.case);L.col.appendChild(o.col);L.dash.appendChild(o.dash);o.len=o.dash.getTotalLength();return o};
  const T=i=>F.trunk[i].d,gNet=st.gNet=s('g',{class:'net'});svg.appendChild(gNet);const NL=layers(gNet);
  st.net=[[T(1),'g'],[T(2),'g'],[T(3),'g'],[T(4),'g'],[T(5),'g'],['M-149 236L-19 311','g'],['M-19 311L977 886','o'],[T(6),'g'],[T(7),'r'],[T(8),'g'],[T(9),'r'],[T(10),'o'],[T(11),'r'],[T(12),'g'],[T(13),'o'],[T(14),'o'],[T(15),'o']].map(([d,v])=>road(NL,d,v));
  /* one route per finding: blue while work moves, red where it waits. The last route is the first one again with an agent on it. */
  const route=(n,parts)=>{const g=s('g',{class:'route'});svg.appendChild(g);const L=layers(g),ps=parts.map(([d,v])=>road(L,d,v));return{name:n,c:F.teams[n].c,g,parts:ps,tot:ps.reduce((a,p)=>a+p.len,0)}};
  st.focus=[route('Desk and support',[[T(3)+'L-19 311L-113 365','b'],['M-113 365L-19 311L977 886','r']]),route('Desk and support',[[T(3)+'L-19 311L-113 365','b'],['M-113 365L-19 311L977 886','g']])];
  const gB=s('g');svg.appendChild(gB);
  st.boxes=F.boxes.map(b=>{const g=s('g',{class:b.k+(b.c?' c-'+b.c:'')});['f-left','f-right','f-top'].forEach((c,i)=>g.appendChild(s('polygon',{class:c,points:b.f[i].join(' ')})));gB.appendChild(g);return g});
  /* the reading: what the floor shows and the three places work waits. On the last route it swaps to the simulated result. */
  const box=h('div','co panel'),inn=h('div','in');box.appendChild(inn);root.appendChild(box);
  st.head=[swapBox('ct',['Where work waits','With a routing agent']),swapBox('cn num',['97%','9 h']),swapBox('cs',['of a case’s time is spent waiting','to resolve a misrouted ticket']),swapBox('cq',['2.1k cases a week, five teams','Was 25 h. Faster in every simulated week.'])];st.head.forEach(l=>inn.appendChild(l));
  st.rows=[['Ticket routing','12% go to the wrong team first'],['Change approval','4.8 days waiting for the weekly board'],['Incident routing','15% reach the wrong person first']]
   .map(([a,b])=>{const r=h('div','cr');r.append(line('ra',a),line('rb',b));inn.appendChild(r);return r});
  return st},
 render(st,t){const N=st.boxes.length,A=1.3,D=this.dur,SP={g:150,b:150,o:55,r:16};
  st.ground.style.opacity=out(seg(t,0,.5));
  if(t<A+.2||!st.built){st.boxes.forEach((g,i)=>{const p=out(seg(t,.08+i/N*.6,.5));g.style.opacity=p;g.style.transform=`translateY(${(p-1)*90}px)`});st.built=t>=A+.2}
  const tt=Math.max(0,t-A),tc=tt%D,lap=Math.floor(tt/D),bounds=[[0,2.4],[2.4,4.8],[4.8,D]],W=bounds.map(()=>0),L=bounds.map(()=>0);
  bounds.forEach(([a,b],f)=>{L[f]=tc-a;W[f]=tc>=a&&tc<b?Math.min(seg(tc,a,.5),1-seg(tc,b-.4,.4)):0});
  /* the floor stays muted from the first route until the loop ends, so it does not regain its colours while one route hands over to the next */
  const foc=tc>=bounds[1][0]?Math.min(seg(tc,bounds[1][0],.5),1-seg(tc,D-.4,.4)):0;let on='';
  st.net.forEach((r,i)=>{const p=flow(seg(t,A-.7+i*.05,1.2));r.case.style.strokeDashoffset=r.col.style.strokeDashoffset=1.02-1.02*p;r.dash.style.strokeDashoffset=-t*SP[r.sev];r.dash.style.opacity=seg(t,A+.6,.5)*(1-foc)});
  st.gNet.style.setProperty('--mute',foc);
  const hot={},rowOn=[0,0,0],rowW=[0,0,0];
  st.focus.forEach((f,i)=>{const w=W[i+1],l=L[i+1],row=0;if(foc>.5)on=f.c;hot[f.name]=Math.max(hot[f.name]||0,.5*foc);f.g.style.opacity=w;
   const drawn=flow(seg(l,.1,1.2))*f.tot;let before=0;
   f.parts.forEach(p=>{const q=clamp((drawn-before)/p.len);before+=p.len;p.case.style.strokeDashoffset=p.col.style.strokeDashoffset=1.02-1.02*q;p.dash.style.strokeDashoffset=-t*SP[p.sev];p.dash.style.opacity=q>=1?1:0});
   rowOn[row]=Math.max(rowOn[row],w*seg(l,.9,.35));rowW[row]=Math.max(rowW[row],foc)});
  for(const n in st.hot)st.hot[n].style.opacity=hot[n]||0;
  if(st.on!==on){st.on=on;st.svg.dataset.f=on}
  /* the heading, the figure and its two lines swap behind their masks when the agent's result arrives, and swap back as the loop restarts */
  st.head.forEach((m,k)=>{const d=k*.055,pos=lap===0&&t<A+1?-1+out(seg(t,A-.7+d,.55)):tc>=4.8?flow(seg(tc-4.8,.1+d,1.2)):lap>0?1-flow(seg(tc,d,1.2)):0;setSwap(m,pos)});
  st.rows.forEach((r,k)=>{const p=flow(seg(t,A-.35+k*.08,.72));r.style.setProperty('--on',rowOn[k]);r.style.setProperty('--mk',k===0&&W[2]>0?'var(--go)':'#E5484D');
   if(t<A+1){r.style.opacity=p;r.style.translate=`0 ${(1-p)*2.4}em`}else{r.style.translate='';r.style.opacity=1-.6*(foc-rowW[k])}})}};

/* ---------- find: what was found, then ranked by what it returns ---------- */
SCENES.find={dur:7.6,poster:6,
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
SCENES.test={dur:11,poster:10,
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
SCENES.approve={dur:9.4,poster:8.6,
 build(root){root=wrap(root);const st={root};
  const S=[['Found',['Problem statement']],['Simulated',['Business case','AI impact assessment']],['Build',['Solution design','Change request for CAB']],['Live',['Runbook and handover']]];
  st.T=S.map((_,k)=>1.1+k*1.7);
  root.append(st.title=line('ttl abs','Ticket routing agent'),st.stage=swapBox('stage abs',S.map(x=>x[0])),st.count=swapBox('count abs num',S.map((x,i)=>`Stage ${i+1} of 4`)));
  let n=0;st.docs=[];S.forEach(([name,ds],si)=>ds.forEach((d,j)=>{const e=h('div','doc abs');e.style.setProperty('--i',n++);
   const o={e,at:st.T[si]+.5+j*.3,nm:line('n',d),tg:h('i','tg','<svg viewBox="0 0 24 24"><path d="M6.5 12.5l3.6 3.5 7.4-7.5"/></svg>')};e.append(o.nm,o.tg);root.appendChild(e);st.docs.push(o)}));return st},
 render(st,t){lineIn(st.title,t,.1);setSwap(st.stage,swapPos(t,st.T));setSwap(st.count,swapPos(t-.075,st.T));
  st.docs.forEach(d=>{d.e.style.opacity=seg(t,d.at-.1,.3);lineIn(d.nm,t,d.at);
   /* the mark: it fills and becomes a circle in 0.3s, and turns a quarter turn on the guide's spring (200 / 20) */
   const on=d.at+.75,p=state(seg(t,on,.3)),r=spring(t-on,200,20);d.tg.style.setProperty('--on',p);d.tg.style.rotate=`${(r-1)*90*(t>=on?1:0)}deg`});
  fade(st.root,t,this.dur)}};

/* ---------- the element: it plays, pauses and ends the way a film would ---------- */
customElements.define('af-scene',class extends HTMLElement{
 connectedCallback(){if(this._d)return;const d=this._d=SCENES[this.getAttribute('name')];this._t=0;this.paused=true;this.preload='auto';
  const root=h('div','sc');this.appendChild(root);this._st=d.build(root);this._draw=()=>d.render(this._st,this._t);
  (document.fonts&&document.fonts.ready||Promise.resolve()).then(()=>{if(d.layout)d.layout(this._st);if(RM&&!this._ran)this._t=d.poster;this._draw()})}
 get duration(){return this._d.dur}
 get currentTime(){return this._d.free?this._t%this._d.dur:this._t}
 set currentTime(v){this._t=v;this._draw()}
 play(){if(!this.paused)return Promise.resolve();this.paused=false;if(RM&&!this._ran)this._t=0;this._ran=true;let last=performance.now();const D=this._d.dur;
  const tick=now=>{if(this.paused)return;this._t+=Math.min(.05,(now-last)/1000);last=now;
   if(!this._d.free&&this._t>=D){if(this.hasAttribute('loop'))this._t-=D;else{this._t=D;this._draw();this.paused=true;this.dispatchEvent(new Event('ended'));return}}
   this._draw();this._raf=requestAnimationFrame(tick)};this._raf=requestAnimationFrame(tick);return Promise.resolve()}
 pause(){this.paused=true;cancelAnimationFrame(this._raf)}});
})();
