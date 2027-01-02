/* Arabic page (ar/index.html): the same sample charts as the English page, with Arabic labels, and the request form with Arabic messages */
{
const BRAND={product:'STX',brand:'Stockastix',company:'OptiChains Consulting',domain:'stockastix.io'};
document.querySelectorAll('[data-brand]').forEach(e=>{const v=BRAND[e.dataset.brand];if(v)e.textContent=v});

document.querySelectorAll('figure.photo img').forEach(img=>{
  const gone=()=>{const card=img.closest('.pcard');if(card)card.classList.add('empty');img.remove()};
  img.addEventListener('error',gone);
  if(img.complete&&!img.naturalWidth)gone();
});

let seed=11;
const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
const pts=a=>a.map(p=>p[0].toFixed(1)+','+p[1].toFixed(1)).join(' ');
const watch=(el,fn)=>{if(!el)return;const ro=new ResizeObserver(fn);ro.observe(el);return ro};

/* hero mini chart (same seed as the English page, so the same picture) */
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

/* keep the random sequence in step with the English page: its service level chart draws no random numbers */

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
  s+=`<text x="4" y="${H-4}">البيع اللي فات</text><text x="${W-4}" y="${H-4}" text-anchor="end" class="at">التوقع ومداه</text>`;
  fcEl.innerHTML=s;
}
watch(fcEl,drawFc);

/* stock level against inventory cost */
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
  s+=`<text x="${x(95)-12}" y="${y(cost(95))-8}" text-anchor="end" class="tk">توفر 95%</text>`;
  s+=`<text x="${ml}" y="${mt-6}">تكلفة المخزون</text><text x="${W-mr}" y="${H-4}" text-anchor="end">نسبة التوفر</text>`;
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
  s+=`<text x="${W-mr}" y="${mt-10}" text-anchor="end">المخزون خلال آخر 52 أسبوع</text>`;
  s+=`<text x="${ml}" y="${H-6}" class="wt">${outs} أسابيع كان الرف فيها فاضي (مثال)</text>`;
  replay.innerHTML=s;
}
watch(replay,drawReplay);

/* form: sends the request through Formspree; if that fails, opens the visitor's email app instead */
const form=document.getElementById('lead'),note=document.getElementById('formnote');
const TO=['info','optichainsconsulting.com'].join('@');
const FORMSPREE='https://formspree.io/f/xpqoqpbq';
form.addEventListener('submit',async ev=>{
  ev.preventDefault();
  const v=id=>document.getElementById(id).value.trim();
  const bad=['f-name','f-company','f-email'].map(id=>document.getElementById(id)).find(el=>!el.value.trim()||!el.checkValidity());
  if(bad){note.className='';note.textContent='اكتب اسمك واسم الشركة وإيميل شغل صحيح.';bad.focus();return}
  const health=document.getElementById('f-health').checked,news=document.getElementById('f-news').checked;
  const kind=health?'health check request':'demo request';
  const data={_subject:'Stockastix '+kind+' (Arabic page) from '+v('f-company'),site:'stockastix.io/ar',language:'Arabic',name:v('f-name'),company:v('f-company'),email:v('f-email'),phone:v('f-phone')||'-',industry:v('f-industry'),system:v('f-system'),health_check:health?'Yes':'No',news:news?'Yes':'No',message:v('f-msg')||'-',_gotcha:v('f-gotcha')};
  const btn=form.querySelector('button[type=submit]');btn.disabled=true;note.className='';note.textContent='جاري الإرسال...';
  try{
    const r=await fetch(FORMSPREE,{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify(data)});
    if(!r.ok)throw new Error(r.status);
    form.reset();note.className='ok';note.textContent='شكراً لك. وصلنا طلبك وبنتواصل معك قريب.';
  }catch(e){
    const body=['الاسم: '+data.name,'الشركة: '+data.company,'الإيميل: '+data.email,'الجوال: '+data.phone,'المجال: '+data.industry,'النظام: '+data.system,'أبغى الكشف المجاني: '+(health?'نعم':'لا'),'أخبار Stockastix: '+(news?'نعم':'لا'),'','اللي أبغى أضبطه:',data.message].join('\n');
    note.className='';note.textContent='ما قدرنا نرسل الطلب الحين، فبيفتح لك برنامج الإيميل والطلب جاهز. إذا ما فتح، راسلنا على '+TO+'.';
    location.href='mailto:'+TO+'?subject='+encodeURIComponent(data._subject)+'&body='+encodeURIComponent(body);
  }finally{btn.disabled=false}
});
}
