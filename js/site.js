{
const BRAND={product:'STX',brand:'Stockastix',company:'OptiChains Consulting',domain:'stockastix.io'};
document.querySelectorAll('[data-brand]').forEach(e=>{const v=BRAND[e.dataset.brand];if(v)e.textContent=v});

/* a photo file that is missing leaves a soft neutral panel, never a drawing */
document.querySelectorAll('figure.photo img').forEach(img=>{
  const gone=()=>{const card=img.closest('.pcard');if(card)card.classList.add('empty');img.remove()};
  img.addEventListener('error',gone);
  if(img.complete&&!img.naturalWidth)gone();
});

let seed=11;
const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
const pts=a=>a.map(p=>p[0].toFixed(1)+','+p[1].toFixed(1)).join(' ');
const watch=(el,fn)=>{const ro=new ResizeObserver(fn);ro.observe(el);return ro};

/* hero mini chart */
const HIST=20,FUT=9,N=HIST+FUT;
const dem=[];for(let i=0;i<HIST;i++)dem.push(Math.round(30+rnd()*22+(i%9<2?12:0)));
const mean=dem.reduce((a,b)=>a+b,0)/HIST,sd=Math.sqrt(dem.reduce((a,b)=>a+(b-mean)**2,0)/HIST);
const fan=[];for(let k=0;k<=FUT;k++){const w=sd*Math.sqrt(1+k*0.12);fan.push({m:mean,lo:mean-1.28*w,hi:mean+1.28*w})}
const mini=document.getElementById('mini');
function drawMini(){
  const W=mini.clientWidth,H=mini.clientHeight;if(!W||!H)return;
  const vmax=fan[FUT].hi*1.05,x=i=>W*(i+0.5)/N,y=v=>H-2-(H-6)*v/vmax,bw=Math.max(2,W/N*0.55);
  let s='';dem.forEach((d,i)=>{s+=`<rect x="${(x(i)-bw/2).toFixed(1)}" y="${y(d).toFixed(1)}" width="${bw.toFixed(1)}" height="${(y(0)-y(d)).toFixed(1)}" rx="1.5" fill="var(--f2)"/>`});
  const fx=k=>x(HIST-1+k);
  s+=`<polygon points="${pts([...fan.map((f,k)=>[fx(k),y(f.hi)]),...fan.map((f,k)=>[fx(k),y(f.lo)]).reverse()])}" fill="var(--f1)"/>`;
  s+=`<polyline points="${pts(fan.map((f,k)=>[fx(k),y(f.m)]))}" fill="none" stroke="var(--acc)" stroke-width="2.5"/>`;
  mini.innerHTML=s;
}
watch(mini,drawMini);

/* lead time demand distribution: negative binomial, mean 9, variance 30 */
const M=9,V=30,p=M/V,r=M*p/(1-p),pmf=[];{let f=Math.pow(p,r);for(let k=0;k<=34;k++){pmf.push(f);f=f*(k+r)/(k+1)*(1-p)}}
const cdf=[];{let c=0;pmf.forEach((v,i)=>{c+=v;cdf[i]=c})}
const ropFor=q=>{const i=cdf.findIndex(c=>c>=q/100);return i<0?pmf.length-1:i};
const dist=document.getElementById('dist'),sl=document.getElementById('sl');
function drawDist(){
  const S=+sl.value,R=ropFor(S);
  document.getElementById('slv').textContent=S+'%';
  document.getElementById('rop').textContent=R+' units';
  document.getElementById('avgrisk').textContent='and runs out in about '+Math.round((1-cdf[M])*100)+'% of cycles';
  const W=dist.clientWidth,H=dist.clientHeight;if(!W||!H)return;
  const ml=2,mr=2,mt=34,mb=22,n=pmf.length,pmax=Math.max(...pmf)*1.25;
  const step=(W-ml-mr)/n,x=k=>ml+step*k,y=v=>mt+(H-mt-mb)*(1-v/pmax);
  let s=`<line x1="${ml}" x2="${W-mr}" y1="${y(0)}" y2="${y(0)}" stroke="var(--line)"/>`;
  pmf.forEach((v,k)=>{s+=`<rect x="${(x(k)+step*0.14).toFixed(1)}" y="${y(v).toFixed(1)}" width="${(step*0.72).toFixed(1)}" height="${(y(0)-y(v)).toFixed(1)}" rx="3" fill="${k<=R?'var(--acc2)':'var(--f1)'}"/>`});
  const xr=x(R+1),xm=x(M+0.5),right=xr>W*0.7;
  s+=`<line x1="${xr}" x2="${xr}" y1="${mt-8}" y2="${y(0)}" stroke="var(--ink)" stroke-width="2"/>`;
  s+=`<text x="${xr+(right?-6:6)}" y="${mt+6}" text-anchor="${right?'end':'start'}" class="tk">Reorder point ${R}</text>`;
  s+=`<line x1="${xm}" x2="${xm}" y1="${mt+30}" y2="${y(0)}" stroke="var(--warm)" stroke-width="2" stroke-dasharray="4 4"/>`;
  s+=`<text x="${xm-6}" y="${mt+44}" text-anchor="end" class="wt">Average ${M}</text>`;
  for(let k=0;k<n;k+=(W<420?10:5))s+=`<text x="${x(k)+step/2}" y="${H-4}" text-anchor="middle">${k}</text>`;
  s+=`<text x="${ml}" y="${mt-20}">Chance of each demand level over the lead time, in units</text>`;
  dist.innerHTML=s;
}
sl.addEventListener('input',drawDist);
watch(dist,drawDist);
drawDist();

/* forecast chart for STX Forecast */
const fcEl=document.getElementById('fc');
const mh=[];for(let i=0;i<18;i++)mh.push(60+18*Math.sin(i/1.9)+rnd()*16);
function drawFc(){
  const W=fcEl.clientWidth,H=fcEl.clientHeight;if(!W||!H)return;
  const F=8,T=mh.length+F,vmax=130,x=i=>4+(W-8)*i/(T-1),y=v=>H-22-(H-34)*v/vmax;
  const last=mh.length-1,fv=k=>60+18*Math.sin((last+k)/1.9)+8,band=k=>6+k*3.2;
  let s=`<line x1="4" x2="${W-4}" y1="${y(0)}" y2="${y(0)}" stroke="var(--line)"/>`;
  const up=[],dn=[],md=[];for(let k=0;k<=F;k++){up.push([x(last+k),y(fv(k)+band(k))]);dn.push([x(last+k),y(fv(k)-band(k))]);md.push([x(last+k),y(fv(k))])}
  s+=`<polygon points="${pts([...up,...dn.reverse()])}" fill="var(--f1)"/>`;
  s+=`<polyline points="${pts(mh.map((v,i)=>[x(i),y(v)]))}" fill="none" stroke="var(--ink)" stroke-width="2" stroke-linejoin="round"/>`;
  s+=`<polyline points="${pts(md)}" fill="none" stroke="var(--acc2)" stroke-width="2.5" stroke-dasharray="5 4"/>`;
  s+=`<text x="4" y="${H-4}">History</text><text x="${W-4}" y="${H-4}" text-anchor="end" class="at">Forecast and range</text>`;
  fcEl.innerHTML=s;
}
watch(fcEl,drawFc);

/* service level vs cost curve */
const curve=document.getElementById('curve');
function drawCurve(){
  const W=curve.clientWidth,H=curve.clientHeight;if(!W||!H)return;
  const ml=4,mr=10,mt=20,mb=22,lo=80,hi=99.5;
  const z=q=>{const t=Math.sqrt(-2*Math.log(1-q/100));return t-(2.515517+0.802853*t+0.010328*t*t)/(1+1.432788*t+0.189269*t*t+0.001308*t*t*t)};
  const cost=q=>1+z(q)*0.55,c0=cost(lo),c1=cost(hi);
  const x=q=>ml+(W-ml-mr)*(q-lo)/(hi-lo),y=c=>H-mb-(H-mt-mb)*(c-c0)/(c1-c0);
  const a=[];for(let q=lo;q<=hi;q+=0.25)a.push([x(q),y(cost(q))]);
  let s=`<line x1="${ml}" x2="${W-mr}" y1="${H-mb}" y2="${H-mb}" stroke="var(--line)"/>`;
  s+=`<polygon points="${pts([...a,[x(hi),H-mb],[x(lo),H-mb]])}" fill="var(--f1)" opacity=".6"/>`;
  s+=`<polyline points="${pts(a)}" fill="none" stroke="var(--acc2)" stroke-width="3"/>`;
  s+=`<circle cx="${x(95)}" cy="${y(cost(95))}" r="6.5" fill="var(--card)" stroke="var(--ink)" stroke-width="2.5"/>`;
  s+=`<text x="${x(95)-12}" y="${y(cost(95))-8}" text-anchor="end" class="tk">95% service</text>`;
  s+=`<text x="${ml}" y="${mt-6}">Inventory cost</text><text x="${W-mr}" y="${H-4}" text-anchor="end">Service level</text>`;
  curve.innerHTML=s;
}
watch(curve,drawCurve);

/* lookback replay */
const W52=52,OVER=48,act=[];{let a=40;for(let i=0;i<W52;i++){a-=Math.round(4+rnd()*8);if(a<0)a=0;if(i%9===5)a+=Math.round(40+rnd()*45);act.push(a)}}
const replay=document.getElementById('replay');
function drawReplay(){
  const W=replay.clientWidth,H=replay.clientHeight;if(!W||!H)return;
  const ml=4,mr=8,mt=26,mb=26,vmax=Math.max(...act)*1.08;
  const x=i=>ml+(W-ml-mr)*i/(W52-1),y=v=>H-mb-(H-mt-mb)*v/vmax;
  let s=`<line x1="${ml}" x2="${W-mr}" y1="${y(0)}" y2="${y(0)}" stroke="var(--line)"/>`;
  /* shaded: stock above six weeks of the average demand of 8 a week */
  act.forEach((v,i)=>{if(v>OVER)s+=`<rect x="${(x(i)-(W-ml-mr)/W52/2).toFixed(1)}" y="${y(v).toFixed(1)}" width="${((W-ml-mr)/W52+.5).toFixed(1)}" height="${(y(OVER)-y(v)).toFixed(1)}" fill="var(--f2)" opacity=".7"/>`});
  s+=`<polyline points="${pts(act.map((v,i)=>[x(i),y(v)]))}" fill="none" stroke="#a9b6c2" stroke-width="2.5" stroke-linejoin="round"/>`;
  let outs=0;act.forEach((v,i)=>{if(v===0){outs++;s+=`<circle cx="${x(i)}" cy="${y(0)}" r="4.5" fill="var(--warm)"/>`}});
  s+=`<text x="${ml}" y="${mt-10}">Stock over the past 52 weeks</text>`;
  s+=`<text x="${W-mr}" y="${H-6}" text-anchor="end" class="wt">${outs} weeks out of stock in the sample</text>`;
  replay.innerHTML=s;
}
watch(replay,drawReplay);

/* animated year of one part */
{
let s2=67;const r2=()=>(s2=s2*16807%2147483647)/2147483647;
const W=52,L=3,BAND=5.6,fc=t=>12+5*Math.sin(2*Math.PI*(t-4)/26);
const d=[],oh=[],ip=[],rop=[],ord=[],arr=[];let OH=60;const pipe={};
for(let t=0;t<W;t++)d.push(Math.max(0,Math.round(fc(t)+(r2()-.5)*14)));
let outs=0;const outW=[],sl=[];
for(let t=0;t<W;t++){const a=pipe[t]||0;OH+=a;arr.push(a);const sv=Math.min(OH,d[t]);OH-=sv;sl.push(d[t]-sv);if(sv<d[t]){outs++;outW.push(t)}
 let r=0;for(let k=1;k<=L;k++)r+=fc(t+k);r=Math.round(r+1*3*Math.sqrt(L));rop.push(r);
 let open=0;for(const k in pipe)if(+k>t)open+=pipe[k];let q=0;if(OH+open<=r){q=Math.round(fc(t)*4);pipe[t+L]=(pipe[t+L]||0)+q;open+=q}
 ord.push(q);oh.push(OH);ip.push(OH+open)}
const UC=250,HW=UC*.25/52,LOSS=90,OC=40;
const foh=[],fl=[],fOut=[];{let F=60;const fp={};for(let t=0;t<W;t++){F+=fp[t]||0;const sv=Math.min(F,d[t]);F-=sv;fl.push(d[t]-sv);if(sv<d[t])fOut.push(t);
 let open=0;for(const k in fp)if(+k>t)open+=fp[k];if(F+open<=45){fp[t+L]=(fp[t+L]||0)+60}foh.push(F)}}
const fOrd=[];{let F=60,c=0;const fp={};for(let t=0;t<W;t++){F+=fp[t]||0;F-=Math.min(F,d[t]);let open=0;for(const k in fp)if(+k>t)open+=fp[k];if(F+open<=45){fp[t+L]=(fp[t+L]||0)+60;c++}fOrd.push(c)}}
const kpi=k=>{let dm=0,sS=0,sF=0,hS=0,hF=0,oS=0,lS=0;for(let t=0;t<=k;t++){dm+=d[t];sS+=d[t]-sl[t];lS+=sl[t];sF+=d[t]-fl[t];hS+=oh[t];hF+=foh[t];if(ord[t])oS++}
 const cS=hS*HW+lS*LOSS+oS*OC,cF=hF*HW+fl.slice(0,k+1).reduce((a,b)=>a+b,0)*LOSS+fOrd[k]*OC;
 return {slS:dm?sS/dm*100:100,slF:dm?sF/dm*100:100,vS:hS/(k+1)*UC,vF:hF/(k+1)*UC,cS,cF}};
const money=v=>'$'+Math.round(v).toLocaleString('en-US');
const el=document.getElementById('yr'),play=document.getElementById('y-play');
const out={};['wk','sl','sl2','sv','sv2','co','co2','sa','sa2','msg'].forEach(k=>out[k]=document.getElementById('y-'+k));
const PER=420;let pos=0,running=false,last=0,raf=0,lastMsg='',held=false;
const msgFor=w=>{for(let t=w;t>=Math.max(0,w-2);t--){if(sl[t])return `Week ${t+1}: demand was higher than planned for and the forecast plan missed ${sl[t]} units. A plan that never runs short would hold much more stock all year.`;if(fl[t])return `Week ${t+1}: the fixed plan ran out and missed ${fl[t]} units of demand. With the forecast plan there were ${oh[t]} units still on the shelf.`;if(ord[t])return `Week ${t+1}: the stock position reached the reorder point, so an order for ${ord[t]} units was placed.`;if(arr[t])return `Week ${t+1}: ${arr[t]} units arrived from the supplier.`}
 return fc(w)>14?'Demand is near its yearly peak, so the reorder point is higher.':fc(w)<10?'Demand is in its low season, so the reorder point drops and less stock is held.':'Each new week of demand is checked against the forecast and its likely range.'};
function draw(){
 const Wd=el.clientWidth,H=el.clientHeight;if(!Wd||!H)return;
 const ml=4,mr=8,t1=26,h1=Math.round(H*.3),t2=t1+h1+46,b2=H-24;
 const x=t=>ml+(Wd-ml-mr)*t/W,cw=(Wd-ml-mr)/W;
 const y1=v=>t1+h1-h1*v/26,vmax=Math.max(...ip,...rop,...foh)*1.08,y2=v=>b2-(b2-t2)*v/vmax;
 const w=Math.min(W,pos),wi=Math.floor(w),frac=w-wi;
 let g=`<text x="${ml}" y="${t1-10}">Weekly demand and forecast</text><text x="${ml}" y="${t2-12}">Stock, in units</text>`;
 g+=`<line x1="${ml}" x2="${Wd-mr}" y1="${y1(0)}" y2="${y1(0)}" stroke="var(--line)"/><line x1="${ml}" x2="${Wd-mr}" y1="${y2(0)}" y2="${y2(0)}" stroke="var(--line)"/>`;
 for(let t=0;t<wi;t++)g+=`<rect x="${(x(t)+cw*.18).toFixed(1)}" y="${y1(d[t]).toFixed(1)}" width="${(cw*.64).toFixed(1)}" height="${(y1(0)-y1(d[t])).toFixed(1)}" rx="1.5" fill="var(--f2)"/>`;
 {const up=[],dn=[],md=[];for(let t=0;t<=W;t++){const c=fc(t);up.push([x(t),y1(c+BAND)]);dn.push([x(t),y1(Math.max(0,c-BAND))]);md.push([x(t),y1(c)])}
  g=`<polygon points="${pts([...up,...dn.reverse()])}" fill="var(--f1)" opacity=".7"/>`+g+`<polyline points="${pts(md)}" fill="none" stroke="var(--acc2)" stroke-width="2.5" stroke-dasharray="5 4"/>`;
  const lx=x(W*.62);g+=`<text x="${lx}" y="${y1(fc(W*.62)+BAND)-6}" text-anchor="middle" class="at">Forecast and its likely range</text>`}
 g+=`<polyline points="${pts(rop.map((r,t)=>[x(t+.5),y2(r)]))}" fill="none" stroke="var(--warm)" stroke-width="2" stroke-dasharray="6 5" opacity=".9"/>`;
 const lab=rop[Math.min(W-1,Math.max(0,wi))];g+=`<text x="${Wd-mr}" y="${y2(rop[W-1])-8}" text-anchor="end" class="wt">Reorder point</text>`;
 if(wi>0||frac>0){const step=(arrv,upto)=>{const a=[[x(0),y2(60)]];for(let t=0;t<upto;t++){a.push([x(t),y2(arrv[t])],[x(t+1),y2(arrv[t])])}return a};
  const n=Math.min(W,wi+1),endX=x(Math.min(W,w));
  const fpp=step(foh,n).filter(p=>p[0]<=endX+.01);fpp.push([endX,fpp[fpp.length-1][1]]);
  g+=`<polyline points="${pts(fpp)}" fill="none" stroke="#a9b6c2" stroke-width="2.2" stroke-linejoin="round"/>`;
  fOut.forEach(t=>{if(x(t+1)<=endX)g+=`<circle cx="${x(t+.5)}" cy="${y2(0)}" r="5" fill="var(--warm)"/>`});
  const ohp=step(oh,n).filter(p=>p[0]<=endX+.01);ohp.push([endX,ohp[ohp.length-1][1]]);
  g+=`<polygon points="${pts([...ohp,[endX,y2(0)],[x(0),y2(0)]])}" fill="var(--tint)"/><polyline points="${pts(ohp)}" fill="none" stroke="var(--acc)" stroke-width="2.5" stroke-linejoin="round"/>`;
  const ipp=step(ip,n).filter(p=>p[0]<=endX+.01);ipp.push([endX,ipp[ipp.length-1][1]]);
  g+=`<polyline points="${pts(ipp)}" fill="none" stroke="var(--ink)" stroke-width="2" stroke-linejoin="round" opacity=".85"/>`;
  for(let t=0;t<Math.min(W,wi+1)&&x(t+1)<=endX+.01;t++){if(ord[t])g+=`<circle cx="${x(t+1)}" cy="${y2(ip[t])}" r="5" fill="var(--card)" stroke="var(--ink)" stroke-width="2"/>`;if(arr[t])g+=`<path d="M${x(t)} ${y2(oh[t])-12} l-5 -8 h10 z" fill="var(--acc2)"/>`}
  outW.forEach(t=>{if(x(t+1)<=endX)g+=`<circle cx="${x(t+.5)}" cy="${y2(0)-11}" r="4.5" fill="var(--card)" stroke="var(--acc)" stroke-width="2.5"/>`})
  if(w<W){const yo=ohp[ohp.length-1][1],yp=ipp[ipp.length-1][1],tx=endX+8,anc=endX>Wd*.78?'end':'start',ox=anc==='end'?endX-8:tx,gap=yo-yp<18;
   g+=`<text x="${ox}" y="${(gap?yp-8:yp+4).toFixed(1)}" text-anchor="${anc}" class="tk">Stock position</text><text x="${ox}" y="${(gap?yo+16:yo+4).toFixed(1)}" text-anchor="${anc}" class="at">On hand</text>`;
   const yf=fpp[fpp.length-1][1];if(Math.abs(yf-yo)>16&&Math.abs(yf-yp)>16)g+=`<text x="${ox}" y="${(yf+4).toFixed(1)}" text-anchor="${anc}">Fixed plan</text>`}}
 if(w<W){const xn=x(w);g+=`<line x1="${xn}" x2="${xn}" y1="${t1-4}" y2="${b2}" stroke="var(--ink)" stroke-width="1.5" opacity=".5"/><text x="${xn+(xn>Wd*.8?-6:6)}" y="${t1+12}" text-anchor="${xn>Wd*.8?'end':'start'}" class="tk">This week</text>`}
 [0,13,26,39,52].forEach(t=>{g+=`<text x="${x(t)}" y="${H-4}" text-anchor="${t===0?'start':t===52?'end':'middle'}">${t===0?'Week 1':'Week '+t}</text>`});
 el.innerHTML=g;
 const k=Math.min(W-1,wi),K=kpi(k),pc=v=>v.toFixed(1).replace('.0','')+'%';out.wk.textContent=Math.min(W,wi+1);
 out.sl.textContent=pc(K.slS);out.sl2.textContent='Fixed plan: '+pc(K.slF);out.sv.textContent=money(K.vS);out.sv2.textContent='Fixed plan: '+money(K.vF);
 out.co.textContent=money(K.cS);out.co2.textContent='Fixed plan: '+money(K.cF);const sv=K.cF-K.cS;out.sa.textContent=(sv<0?'-':'')+money(Math.abs(sv));const sh=K.cF?Math.round(sv/K.cF*100):0;out.sa2.textContent=sh>0?sh+'% lower than the fixed plan':sh<0?-sh+'% higher than the fixed plan':'About even so far';
 const m=w>=W?`One year of this example: ${money(K.cF-K.cS)} lower cost, ${pc(K.slS)} of demand served instead of ${pc(K.slF)}, and ${money(K.vF-K.vS)} less cash in stock on average. Press Replay to watch again.`:msgFor(k);if(m!==lastMsg){out.msg.textContent=m;lastMsg=m}
}
const tick=ts=>{if(!running)return;if(last)pos+=(ts-last)/PER;last=ts;if(pos>=W){pos=W;draw();running=false;play.textContent='Play';setTimeout(()=>{if(!running&&!held&&pos>=W&&!reduce){pos=0;start()}},2500);return}draw();raf=requestAnimationFrame(tick)};
const start=()=>{if(pos>=W)pos=0;running=true;last=0;play.textContent='Pause';cancelAnimationFrame(raf);raf=requestAnimationFrame(tick)};
const stop=()=>{running=false;play.textContent='Play';cancelAnimationFrame(raf)};
play.addEventListener('click',()=>{if(running){held=true;stop()}else{held=false;start()}});
document.getElementById('y-again').addEventListener('click',()=>{held=false;pos=0;start()});
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const yrRO=new ResizeObserver(draw);yrRO.observe(el);
if(reduce){pos=W;play.textContent='Play';draw()}
else{const io=new IntersectionObserver(es=>{es.forEach(e=>{if(e.isIntersecting&&!running&&!held&&pos<W)start();else if(!e.isIntersecting&&running)stop()})},{threshold:.35});io.observe(el);play.textContent='Play';draw()}
}

/* form: sends the request through Formspree; if that fails, opens the visitor's email app instead */
const form=document.getElementById('lead'),note=document.getElementById('formnote');
const TO=['info','optichainsconsulting.com'].join('@');
const FORMSPREE='https://formspree.io/f/xpqoqpbq';
form.addEventListener('submit',async ev=>{
  ev.preventDefault();
  const v=id=>document.getElementById(id).value.trim();
  const bad=['f-name','f-company','f-email'].map(id=>document.getElementById(id)).find(el=>!el.value.trim()||!el.checkValidity());
  if(bad){note.className='';note.textContent='Please add your name, company and a valid work email.';bad.focus();return}
  const health=document.getElementById('f-health').checked,news=document.getElementById('f-news').checked;
  const kind=health?'health check request':'demo request';
  const data={_subject:'Stockastix '+kind+' from '+v('f-company'),site:'stockastix.io',name:v('f-name'),company:v('f-company'),email:v('f-email'),phone:v('f-phone')||'-',industry:v('f-industry'),system:v('f-system'),health_check:health?'Yes':'No',news:news?'Yes':'No',message:v('f-msg')||'-',_gotcha:v('f-gotcha')};
  const btn=form.querySelector('button[type=submit]');btn.disabled=true;note.className='';note.textContent='Sending...';
  try{
    const r=await fetch(FORMSPREE,{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify(data)});
    if(!r.ok)throw new Error(r.status);
    form.reset();note.className='ok';note.textContent='Thank you. We have your request and will be in touch soon.';
  }catch(e){
    const body=['Name: '+data.name,'Company: '+data.company,'Work email: '+data.email,'Phone: '+data.phone,'Industry: '+data.industry,'Main system: '+data.system,'Interested in the health check: '+data.health_check,'Send me Stockastix news: '+data.news,'','What I would like to improve:',data.message].join('\n');
    note.className='';note.textContent='We could not send the form just now, so your email app should open with the request ready. If it does not, write to '+TO+'.';
    location.href='mailto:'+TO+'?subject='+encodeURIComponent(data._subject)+'&body='+encodeURIComponent(body);
  }finally{btn.disabled=false}
});
}
