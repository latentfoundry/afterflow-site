/* The product page's scenes. They are drawn by the same engine as the home page's and use the same floor, so the two pages
   show one company. This file loads before scenes.js, which hands it the home page's scenes, curves and helpers. */
window.AF_MORE_SCENES=fx=>{
const {SCENES,clamp,lerp,flow,state,out,seg,spring,h,s,line,lineIn,swapBox,setSwap,swapPos,fade,wrap}=fx,base=SCENES.company,A=1.3;
const words=(m,a)=>m.items.forEach((e,i)=>{e.textContent=a[i]});

/* ---------- request: the home page's floor and its two runs, read as one request. The reading sets today beside the same
   request with Afterflow: the row for the run in view carries its mark, red while the ticket waits and green when it arrives. ---------- */
const request=Object.assign(Object.create(base),{
  build(root){root.classList.add('rq');const st=base.build.call(this,root),inn=st.box.firstChild;
    words(st.head[0],['One request, start to finish','The same request, with Afterflow']);words(st.head[1],['25 h','9 h']);
    words(st.head[2],['from the desk to the team that resolves it','straight to the right team']);words(st.head[3],['It waits at the wrong team first.','Faster in every simulated week.']);
    st.rows.forEach(r=>r.remove());
    st.rows=[['Today','25 h, by way of the wrong team'],['With Afterflow','9 h, straight to the right team']].map(([a,b])=>{const r=h('div','cr');r.append(line('ra',a),line('rb',b));inn.appendChild(r);return r});
    return st},
  render(st,t){base.render.call(this,st,t);const K=this.K,D=this.dur,tt=Math.max(0,t-A),tc=tt%D,lap=Math.floor(tt/D),first=tc<K.BACK+.6,end=1-seg(tc,D-.4,.4);
    /* how far the reading has turned to the run with Afterflow */
    const a=tc>=K.BACK?flow(seg(tc-K.BACK,.1,1.2))*end:lap>0?1-flow(seg(tc,0,1.2)):0,on=[first?seg(tc,K.WAIT,.35)*(1-seg(tc,K.BACK,.3)):0,first?0:seg(tc,14.4,.35)*end];
    if(t>=A+1)st.rows.forEach((r,i)=>{r.style.opacity=i?.45+.55*a:1-.55*a;r.style.setProperty('--on',on[i]);r.style.setProperty('--mk',i?'var(--go)':'#E5484D')})}});

/* ---------- floor: the same floor with no reading beside it, for a page that puts its words beside the card. Up to 30 seconds
   it is the home page's film. Past that it draws two things the film has no moment for:
   30 to 32: today's route with the proposed one beside it (30 to 31 arriving, 31 to 32 leaving for the film at BACK);
   40 to 45: the request replayed once for each day of the simulated week, a second to a day. On four days the agent sends it
   straight to the right team, seen from above the whole floor. On Thursday the agent sends it the wrong way: the camera
   moves in, the request waits in red, and a person catches it.
   Each of these draws a moment of the film and then sets its own camera and marks over it. ---------- */
const E=x=>x*x*(3-2*x);
const floor=Object.assign(Object.create(base),{
  build(root){root.classList.add('nf');const st=base.build.call(this,root),g=s('g',{transform:'translate(594 557)'});
    st.caughtT=s('text');st.caughtT.textContent='A person caught it';st.caughtT.style.textAnchor='start';g.appendChild(st.caughtT);g.style.opacity=0;st.gL.appendChild(g);st.caught=g;return st},
  /* three cameras: the film's own at a moment, the whole floor, and the frame that holds both routes */
  camAt(st,tc){const v=st.view,K=this.K,W=this.WIDE,N=this.NEAR,z=flow(seg(tc,K.IN,1.2))-flow(seg(tc,K.OUT,1.2)),k0=Math.min(v.w/W.w,v.h/W.h),k1=Math.max(k0,Math.min(v.w/N.w,v.h/N.h));
    let cx=W.x,cy=W.y;if(z>0){const q=[0,.2,.4].map(d=>this.place(st,tc-d,true));cx=lerp(W.x,(q[0].x+q[1].x+q[2].x)/3,z);cy=lerp(W.y,(q[0].y+q[1].y+q[2].y)/3,z)}
    return{cx,cy,k:k0*Math.pow(k1/k0,z)}},
  wide(st){const v=st.view,W=this.WIDE;return{cx:W.x,cy:W.y,k:Math.min(v.w/W.w,v.h/W.h)}},
  both(st){const v=st.view;return{cx:240,cy:555,k:Math.max(this.wide(st).k,Math.min(v.w/1200,v.h/760))}},
  render(st,t){const K=this.K;
    if(t<30||!st.view){st.cam=null;st.caught.style.opacity=0;base.render.call(this,st,t);return}
    /* a camera part of the way from one to another. The film draws with it, so the view is set once a frame. */
    const b=st.runs[1],W=this.wide(st),mix=(a,c,f)=>({cx:lerp(a.cx,c.cx,f),cy:lerp(a.cy,c.cy,f),k:a.k*Math.pow(c.k/a.k,f)});let tc;
    if(t<40){
      /* today's route is the film's at the end of its first run; the proposed one is drawn over it, from the desk straight to the
         right team. Leaving, both routes fade as the film's camera glides back to the door, where the agent's run starts. */
      const x=clamp(t-30),o=clamp(t-31),show=E(seg(x,0,.25)),on=show*(1-E(seg(o,0,.6))),q=E(seg(x,.15,.75));tc=o>0?lerp(K.BACK+.02,K.BACK+.75,o):10;
      st.cam=mix(this.camAt(st,tc),this.both(st),E(seg(x,0,.6))*(1-E(o)));base.render.call(this,st,A+tc);st.caught.style.opacity=0;
      b.g.style.opacity=on;b.parts.forEach((r,i)=>{const d=i?clamp((q-.25)/.75):clamp(q/.25);r.case.style.strokeDashoffset=r.col.style.strokeDashoffset=1.02-1.02*d;r.dash.style.opacity=d>=1?1:0});
      /* the request itself steps back: what is on show is the two routes, the three teams' names and the team where today's waits */
      const tk=o>0?0:1-show;st.dot.style.transform=`scale(${tk.toFixed(3)})`;st.hrs.style.opacity=tk*st.hrs.style.opacity;
      st.gL.style.opacity=Math.max(on,+st.gL.style.opacity);st.names[0].style.opacity=st.names[1].style.opacity=on;st.names[2].style.opacity=Math.max(on,+st.names[2].style.opacity);
      st.hot['Incident and continuity'].style.opacity=.5*on;const f=on>.5?'rose':'';if(st.on!==f){st.on=f;st.svg.dataset.f=f}
      return}
    const d=t-40,k=clamp(Math.floor(d),0,4),df=clamp(d-k);
    if(k===3){tc=lerp(2.8,9.7,clamp(df/.86));st.cam=mix(W,this.camAt(st,tc),E(seg(df,.04,.22))*(1-E(seg(df,.84,.16))));base.render.call(this,st,A+tc);
      /* the agent is at the desk on this day as on the others, and its ring leaves it as it sends the request on */
      const ph=seg(tc,4.35,.9),lf=Math.max(14,.013*st.view.W)/st.cam.k;st.agDot.style.transform='scale(1)';st.agName.style.opacity=1;st.agRing.setAttribute('r',(30+out(ph)*62).toFixed(1));st.agRing.style.opacity=ph<=0?0:1-ph;
      /* the words sit beside the waiting request, clear of the team's name above it and of the road it leaves by */
      st.caughtT.setAttribute('x',(34+8/st.cam.k).toFixed(1));st.caughtT.setAttribute('y',(.35*lf).toFixed(1));st.caught.style.opacity=seg(tc,K.WAIT+.6,.3)*(1-seg(tc,9.3,.4));return}
    /* Monday carries on from where Build left the request, as the camera pulls back; the other days start it again at the door.
       From above the whole floor the teams' names give way, and the request keeps its hours and the agent its name. */
    tc=lerp(k?11.4:12.7,14.8,clamp(df/.82));st.cam=mix(this.camAt(st,tc),W,k?1:E(seg(df,0,.4)));base.render.call(this,st,A+tc);st.caught.style.opacity=0;
    st.hrs.style.opacity=Math.min(1,Math.max(0,spring(tc-K.R2+.5,200,17)))*seg(tc,K.R2,.3);st.agName.style.opacity=Math.min(1,Math.max(0,spring(tc-K.BACK-.9,200,17)))}});

/* a row's mark: a ring that fills with its colour as the row lands, on the guide's spring */
const SIGN={won:'M6.5 12.5l3.7 3.5 7.3-7.5',slow:'M12 7.5V12l3 2M12 5a7 7 0 1 0 .01 0',caught:'M12 6a3 3 0 1 0 .01 0M6.5 18.5c.9-3.5 2.9-4.7 5.5-4.7s4.6 1.2 5.5 4.7',agent:'M12 5.5l1.7 4.8 4.8 1.7-4.8 1.7-1.7 4.8-1.7-4.8-4.8-1.7 4.8-1.7z'};
const node=k=>h('i','nd',`<svg viewBox="0 0 24 24"><path d="${SIGN[k]}"/></svg>`);
const land=(nd,t,on)=>{nd.style.setProperty('--on',state(seg(t,on,.3)));nd.style.scale=.86+.14*spring(t-on,200,17)};

/* ---------- poc: a proof of concept you can run. The card is the built agent: its name and a Run button over one line of
   flow. A request is on the left, the routing agent in the middle and the team it is sent to on the right; under them, the
   person who approves each one. Run is pressed and three requests go through. Places are in the scene's em. ---------- */
const poc={dur:8.9,poster:7.6,T:[1,3.1,5.2],
  build(root){root=wrap(root);const st={root},fw=h('div','fw abs'),at=(e,x,y)=>{e.style.setProperty('--x',x);e.style.setProperty('--y',y);return e};
    root.append(st.title=line('ttl abs','Proof of concept'),fw);
    st.run=h('i','wr','<svg viewBox="0 0 24 24"><path class="pl" d="M8 5.5v13l10.5-6.5z"/><rect class="sq" x="6.5" y="6.5" width="11" height="11" rx="2"/></svg><b>Run</b>');
    st.rule=h('i','wh');
    st.caps=[at(line('wc','Request'),2.8,9.1),at(line('wc c','Agent'),23.6,9.1),at(line('wc','Sent to'),29.4,9.1)];
    st.box=[at(h('i','wb rq'),2.8,0),at(h('i','wb to','<i></i>'),29.4,0)];st.sent=st.box[1].firstChild;
    st.lines=[17.8,25.8].map(x=>{const e=h('i','wl');e.style.cssText=`left:${x}em;top:17.32em;width:3.6em;height:.16em`;return e});
    /* the request in hand travels under the agent's mark, so it goes in and comes out */
    st.dot=h('i','wd');st.ag=at(node('agent'),23.6,17.4);st.ag.classList.add('on','big','k-agent');
    const two=(x,rows)=>[0,1].map(j=>at(swapBox('wq',rows.map(r=>r[j])),x,16.25+j*2.35));
    st.req=two(4.2,[['Bank portal','login fails'],['Payroll file','did not load'],['Card switch','is slow']]);
    /* between two teams the box is empty: it clears as the next request comes in */
    st.to=two(30.8,[['Identity and','access'],['',''],['Payment','operations'],['',''],['Incident and','continuity']]);
    st.tick=at(node('won'),43,10.2);
    fw.append(st.rule,st.run,...st.caps,...st.box,...st.lines,st.dot,st.ag,...st.req,...st.to,st.tick);
    st.row=h('div','krow ink abs');st.nd=node('caught');st.q=line('kq','A person approves each one');st.s=line('ks','The reason for each choice stays on record');st.row.append(st.nd,st.q,st.s);root.appendChild(st.row);
    return st},
  render(st,t){const T=this.T,e=x=>x*x*(3-2*x),end=T[2]+1.9,bump=x=>x>0&&x<.45?1+.14*Math.sin(Math.PI*x/.45):1;lineIn(st.title,t,.1);
    /* Run: it is pressed, and shows a stop mark for as long as the flow is running */
    const pr=t-.6;st.rule.style.opacity=seg(t,.15,.4);st.run.style.opacity=seg(t,.3,.3);st.run.style.scale=pr>0&&pr<.35?1-.08*Math.sin(Math.PI*pr/.35):1;st.run.style.setProperty('--run',seg(t,.75,.2)*(1-seg(t,end,.3)));
    st.caps.forEach((c,i)=>lineIn(c,t,.4+i*.08));st.box.forEach((b,i)=>{b.style.opacity=seg(t,.45+i*.16,.35)});st.lines.forEach(l=>{l.style.opacity=seg(t,.6,.4)});
    /* the request's words arrive first; the team's arrive as the request reaches it */
    const pos=swapPos(t,T),pto=swapPos(t,[T[0]+1,T[1]+.05,T[1]+1,T[2]+.05,T[2]+1]);st.req.forEach(m=>setSwap(m,pos));st.to.forEach(m=>setSwap(m,pto));
    let k=-1;T.forEach((s,i)=>{if(t>=s)k=i});const u=k<0?-1:t-T[k];
    if(k<0)st.dot.style.opacity=0;
    else{st.dot.style.left=(u<1?lerp(17.8,23.6,e(seg(u,.6,.35))):lerp(23.6,29.4,e(seg(u,1.1,.35))))+'em';st.dot.style.opacity=seg(u,.6,.1)*(1-seg(u,1.42,.1))}
    st.ag.style.opacity=seg(t,.5,.3);st.ag.style.scale=k<0?1:bump(u-.9);
    /* sent: the team's box takes its tint as a request reaches it, and the mark beside it lands with each one */
    st.sent.style.opacity=k<0?0:Math.max(k>0?1-seg(u,.05,.3):0,state(seg(u,1.45,.3)));
    st.tick.style.opacity=seg(t,.7,.3);st.tick.style.setProperty('--on',k<0?0:Math.max(k>0?1-seg(u,.05,.25):0,state(seg(u,1.55,.3))));st.tick.style.scale=k<0||u<1.55?1:.86+.14*spring(u-1.55,200,17);
    st.row.style.opacity=seg(t,.6,.3);lineIn(st.q,t,.7);lineIn(st.s,t,.755);land(st.nd,t,1);if(k>=0&&u>1.25&&u<1.7)st.nd.style.scale=bump(u-1.25);
    fade(st.root,t,this.dur)}};

/* ---------- review: what if it goes wrong. Simulated weeks fan out from today towards rollout. One of them goes wrong: it is
   drawn in red, a mark lands where the risk was found, and the risk is set in words under the chart. The chart is 472 by 184,
   ten units to the scene's em. ---------- */
const review={dur:6.2,poster:4.6,
  build(root){root=wrap(root);const st={root},E=[20,56,92,128,164],d=y=>`M40 92C150 92 215 ${y} 385 ${y}`;root.append(st.title=line('ttl abs','Risks found in simulation'));
    const fan=h('div','fan abs',`<svg viewBox="0 0 472 184">${E.map((y,i)=>`<path class="fp${i===4?' bad':''}" pathLength="1" d="${d(y)}"/>`).join('')}<path class="roll" d="M424 6V178"/>${E.map((y,i)=>`<circle class="fe${i===4?' bad':''}" cx="385" cy="${y}" r="${i===4?5:4}"/>`).join('')}<circle class="now" cx="40" cy="92" r="6"/></svg>`);
    st.paths=[...fan.querySelectorAll('.fp')];st.ends=[...fan.querySelectorAll('.fe')];st.now=fan.querySelector('.now');st.roll=fan.querySelector('.roll');
    st.ring=h('i','fr');st.mark=h('i','fm');fan.append(st.ring,st.mark);
    st.cap=[line('fc abs','Simulated weeks'),line('fc r abs','Rollout')];
    st.row=h('div','krow abs');st.nd=node('caught');st.q=line('kq','The agent was wrong on Thursday');st.s=line('ks','A person caught it before it was sent');st.row.append(st.nd,st.q,st.s);
    root.append(fan,...st.cap,st.row);return st},
  render(st,t){lineIn(st.title,t,.1);st.now.style.opacity=seg(t,.35,.3);st.roll.style.opacity=seg(t,.5,.4);st.cap.forEach((c,i)=>lineIn(c,t,.5+i*.1));
    st.paths.forEach((p,i)=>{const bad=i===4,at=bad?1.35:.6+i*.12;p.style.strokeDashoffset=1.02-1.02*flow(seg(t,at,bad?1.1:.9));st.ends[i].style.opacity=seg(t,at+(bad?1:.8),.2)});
    const on=2.55;st.mark.style.scale=spring(t-on,200,17);st.ring.style.scale=1+1.6*out(seg(t,on,.9));st.ring.style.opacity=t<on?0:.5*(1-seg(t,on,.9));
    st.row.style.opacity=seg(t,2.85,.3);lineIn(st.q,t,2.95);lineIn(st.s,t,3.005);land(st.nd,t,3.3);
    fade(st.root,t,this.dur)}};
return{request,floor,poc,review}};
