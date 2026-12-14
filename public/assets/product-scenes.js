/* The product page's scenes. They are drawn by the same engine as the home page's and use the same floor, so the two pages
   show one company. This file loads before scenes.js, which hands it the home page's scenes, curves and helpers. */
window.AF_MORE_SCENES=fx=>{
const {SCENES,lerp,flow,state,out,seg,spring,h,line,lineIn,swapBox,setSwap,swapPos,fade,wrap}=fx,base=SCENES.company,A=1.3;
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

/* ---------- floor: the same floor with no reading beside it, for a page that puts its words beside the card ---------- */
const floor=Object.assign(Object.create(base),{build(root){root.classList.add('nf');return base.build.call(this,root)}});

/* a row's mark: a ring that fills with its colour as the row lands, on the guide's spring */
const SIGN={won:'M6.5 12.5l3.7 3.5 7.3-7.5',slow:'M12 7.5V12l3 2M12 5a7 7 0 1 0 .01 0',caught:'M12 6a3 3 0 1 0 .01 0M6.5 18.5c.9-3.5 2.9-4.7 5.5-4.7s4.6 1.2 5.5 4.7',agent:'M12 5.5l1.7 4.8 4.8 1.7-4.8 1.7-1.7 4.8-1.7-4.8-4.8-1.7 4.8-1.7z'};
const node=k=>h('i','nd',`<svg viewBox="0 0 24 24"><path d="${SIGN[k]}"/></svg>`);
const land=(nd,t,on)=>{nd.style.setProperty('--on',state(seg(t,on,.3)));nd.style.scale=.86+.14*spring(t-on,200,17)};

/* ---------- poc: a proof of concept you can run. The card is the built agent: its name and a Run button over one line of
   flow. A request is on the left, the routing agent in the middle and the team it is sent to on the right; under them, the
   person who approves each one. Run is pressed and three requests go through. Places are in the scene's em. ---------- */
const poc={dur:9.2,poster:7.9,T:[1.3,3.4,5.5],
  build(root){root=wrap(root);const st={root},fw=h('div','fw abs'),at=(e,x,y)=>{e.style.setProperty('--x',x);e.style.setProperty('--y',y);return e};
    root.append(st.title=line('ttl abs','Proof of concept'),fw);
    st.run=h('i','wr','<svg viewBox="0 0 24 24"><path class="pl" d="M8 5.5v13l10.5-6.5z"/><rect class="sq" x="6.5" y="6.5" width="11" height="11" rx="2"/></svg><b>Run</b>');
    st.caps=[at(line('wc','Request'),2.8,9.1),at(line('wc c','Agent'),23.6,9.1),at(line('wc','Sent to'),29.4,9.1)];
    st.box=[at(h('i','wb rq'),2.8,0),at(h('i','wb to','<i></i>'),29.4,0)];st.sent=st.box[1].firstChild;
    st.lines=[17.8,25.8].map(x=>{const e=h('i','wl');e.style.cssText=`left:${x}em;top:17.32em;width:3.6em;height:.16em`;return e});
    /* the request in hand travels under the agent's mark, so it goes in and comes out */
    st.dot=h('i','wd');st.ag=at(node('agent'),23.6,17.4);st.ag.classList.add('on','big','k-agent');
    const two=(x,rows)=>[0,1].map(j=>at(swapBox('wq',rows.map(r=>r[j])),x,16.25+j*2.35));
    st.req=two(4.2,[['Bank portal','login fails'],['Payroll file','did not load'],['Card switch','is slow']]);
    st.to=two(30.8,[['Identity and','access'],['Payment','operations'],['Incident and','continuity']]);
    st.tick=at(node('won'),43,10.2);
    fw.append(st.run,...st.caps,...st.box,...st.lines,st.dot,st.ag,...st.req,...st.to,st.tick);
    st.row=h('div','krow ink abs');st.nd=node('caught');st.q=line('kq','A person approves each one');st.s=line('ks','The reason for each choice stays on record');st.row.append(st.nd,st.q,st.s);root.appendChild(st.row);
    return st},
  render(st,t){const T=this.T,e=x=>x*x*(3-2*x),end=T[2]+1.9,bump=x=>x>0&&x<.45?1+.14*Math.sin(Math.PI*x/.45):1;lineIn(st.title,t,.1);
    /* Run: it is pressed, and shows a stop mark for as long as the flow is running */
    const pr=t-.8;st.run.style.opacity=seg(t,.3,.3);st.run.style.scale=pr>0&&pr<.35?1-.08*Math.sin(Math.PI*pr/.35):1;st.run.style.setProperty('--run',seg(t,.95,.2)*(1-seg(t,end,.3)));
    st.caps.forEach((c,i)=>lineIn(c,t,.4+i*.08));st.box.forEach((b,i)=>{b.style.opacity=seg(t,.45+i*.16,.35)});st.lines.forEach(l=>{l.style.opacity=seg(t,.6,.4)});
    /* the request's words arrive first; the team's arrive as the request reaches it */
    const pos=swapPos(t,T),pto=swapPos(t,T.map(s=>s+1));st.req.forEach(m=>setSwap(m,pos));st.to.forEach(m=>setSwap(m,pto));
    let k=-1;T.forEach((s,i)=>{if(t>=s)k=i});const u=k<0?-1:t-T[k];
    if(k<0)st.dot.style.opacity=0;
    else{st.dot.style.left=(u<1?lerp(17.8,23.6,e(seg(u,.6,.35))):lerp(23.6,29.4,e(seg(u,1.1,.35))))+'em';st.dot.style.opacity=seg(u,.6,.1)*(1-seg(u,1.42,.1))}
    st.ag.style.opacity=seg(t,.5,.3);st.ag.style.scale=k<0?1:bump(u-.9);
    /* sent: the team's box takes its tint with the first request, and the mark beside it lands again with each one */
    st.sent.style.opacity=k<0?0:Math.max(k>0?1:0,state(seg(u,1.45,.3)));
    st.tick.style.opacity=seg(t,.7,.3);st.tick.style.setProperty('--on',k<0?0:Math.max(k>0?1-seg(u,.9,.2):0,state(seg(u,1.55,.3))));st.tick.style.scale=k<0||u<1.55?1:.86+.14*spring(u-1.55,200,17);
    st.row.style.opacity=seg(t,.8,.3);lineIn(st.q,t,.9);lineIn(st.s,t,.955);land(st.nd,t,1.2);if(k>=0&&u>1.25&&u<1.7)st.nd.style.scale=bump(u-1.25);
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
    st.paths.forEach((p,i)=>{const bad=i===4,at=bad?1.35:.6+i*.12;p.style.strokeDashoffset=1-flow(seg(t,at,bad?1.1:.9));st.ends[i].style.opacity=seg(t,at+(bad?1:.8),.2)});
    const on=2.55;st.mark.style.scale=spring(t-on,200,17);st.ring.style.scale=1+1.6*out(seg(t,on,.9));st.ring.style.opacity=t<on?0:.5*(1-seg(t,on,.9));
    st.row.style.opacity=seg(t,2.85,.3);lineIn(st.q,t,2.95);lineIn(st.s,t,3.005);land(st.nd,t,3.3);
    fade(st.root,t,this.dur)}};
return{request,floor,poc,review}};
