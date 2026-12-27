(()=>{
const db=window.journey,keys=['lower','middle','upper'],colors=['#a6cbdc','#d4d9cc','#f2c4a0']
const round=(a,n=1)=>Number(a.toFixed(n)).toLocaleString('en-US'),pc=a=>a.toFixed(1)+'%'
const map=(fn)=>keys.map(fn).join('')
window.buildPlate=function(host,id,en,advance){
 const L=(a,b)=>en?b:a,people=n=>n.toLocaleString('en-US')+L('명',n===1?' person':' people')
 const group=[L('하위 25%','Bottom 25%'),L('가운데 50%','Middle 50%'),L('상위 25%','Top 25%')]
 const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches
 const amt=n=>{
  if(en)return Math.abs(n)<100?'₩'+round(n*10000,0):'₩'+round(n/100,3)+'m'
  if(n<10000)return round(n)+'만 원'
  const tail=round(n%10000)
  return Math.floor(n/10000)+'억'+(tail==='0'?'':' '+tail+'만')+' 원'
 }
 const yr=db.years
 let sub=0,dispose=()=>{},redraw=()=>{},size=0
 host.innerHTML='<div class="plate"><article><div class="slug"></div><h2></h2><p class="lead"></p><div class="switches"></div><div class="aside"></div></article><div class="picture"></div><div class="footnote"></div></div>'
 const $=s=>host.querySelector(s),plate=$('.plate'),picture=$('.picture')
 function copy(slug,title,lead){
  $('.slug').textContent=slug;$('h2').innerHTML=title.replaceAll('<br>',' <br>');$('.lead').innerHTML=lead
 }
 function source(t,index=1,def=true){
  $('.footnote').innerHTML='<span>'+(def?L('2024년 가구 주요 순자산으로 나눈 집단. ','Groups by 2024 household net wealth. '):'')+t+'</span><a href="chapter0'+index+'.html" target="_blank" rel="noopener">'+L('한국노동패널 · 검산 ↗','KLIPS · Method ↗')+'</a>'
 }
 function controls(labels,draw,initial=0){
  const nav=$('.switches')
  nav.innerHTML=labels.map((l,i)=>'<button type="button" data-option="'+i+'">'+l+'</button>').join('')
  function change(i){
   sub=i;[...nav.children].forEach((b,j)=>b.setAttribute('aria-pressed',i===j))
   redraw=()=>draw(i);redraw()
  }
  nav.onclick=e=>{let b=e.target.closest('button');if(b)change(+b.dataset.option)}
  change(initial)
 }
 const aside=s=>$('.aside').innerHTML=s
 const caption=s=>'<div class="art-title">'+s+'</div>'
 const label=(j,n)=>'<b style="color:'+colors[j]+'">'+group[j]+'</b><small>'+people(n)+'</small>'
 const G=(v,x,y)=>Math.min(1,Math.max(0,(v-x)/(y-x)))
 function portraitDots(end){
  plate.classList.add('q-people')
  const d=db.counts
  const counts=end?[d.n_2024_matched,d.n_all27,d.n_2024_with_gaps,d.n_1998_age20_29-d.n_2024_matched]:[d.n_1998_age20_29,d.earnings_band_1998,d.band_responding_2024,d.band_net_2024]
  const firstWave=L('1998년 첫 조사에 참여한 20대는 2,697명이었다.','The first survey in 1998 included 2,697 people in their twenties.')
  const cues=end?[
   firstWave+' '+L('2024년에도 조사에 참여한 사람은 1,344명이다.','Of these, 1,344 also participated in 2024.'),
   L('27차례 모두 응답','Responded in all 27 waves'),
   L('중간에 빠진 해가 있지만 2024년 응답','Returned in 2024 after missing at least one wave'),
   L('2024년 미응답','Did not respond in 2024')
  ]:[
   firstWave,
   L('당시 월 70만~100만 원을 받은 임금근로자','Wage earners paid ₩700,000 to ₩1 million per month at the time'),
   L('이 가운데 2024년에도 조사에 참여한 사람','Of those wage earners, participants who returned in 2024'),
   L('2024년 가구 주요 순자산까지 확인된 사람','Those with usable household net wealth data for 2024')
  ]
  copy(end?'1998   /   2024':'1998   /   KLIPS',end?L('1998년의 조사 참여자','Who took part in 1998?'):L('2,697명에서 247명까지','From 2,697 people to 247'),'')
  picture.innerHTML='<canvas aria-hidden="true"></canvas><div class="count" aria-live="polite"></div>'
  const cv=$('canvas'),ctx=cv.getContext('2d'),n=d.n_1998_age20_29
  let pts=[],req=0,start=0,dead=false,first=true
  function animate(){
   cancelAnimationFrame(req)
   const w=picture.clientWidth,h=picture.clientHeight,dpr=Math.min(2,window.devicePixelRatio||1)
   if(!w||!h)return
   if(cv.width!==Math.floor(w*dpr)||cv.height!==Math.floor(h*dpr)){
    cv.width=w*dpr;cv.height=h*dpr
   }
   ctx.setTransform(dpr,0,0,dpr,0,0)
   const unit=Math.min(w/2,h*.97),r=Math.max(1.32,unit*.00855),size=unit*.99
   const paint=t=>{
    ctx.clearRect(0,0,w,h)
    let f=reduced?1:G(t-start,0,first?1420:720)
    pts.forEach((p,i)=>{
     const v=G(f,0,.64+.36*p.h),e=1-(1-v)**3
     const place=first?e:1
     const x=w*.5+(p.x-.5)*2*size+(1-place)*p.dx*size,y=h*.44+(p.y-.5)*size*.83+(1-place)*p.dy*size
     const rank=p.index,bright=end?[rank<1344,rank<436,rank>=436&&rank<1344,rank>=1344][sub]:rank<counts[sub]
     if(p.goal!==bright){p.prev=p.level;p.goal=bright}
     p.level=p.prev+(+bright-p.prev)*e
     ctx.fillStyle=rank>=1344&&end?'#b5d6e6':(p.x>.5?'#ffd1a8':'#c7e3ea')
     ctx.globalAlpha=(.14+.86*p.level)*(.42+.58*p.l)*place
     ctx.beginPath();ctx.arc(x,y,r*(.46+.62*p.l)*(.72+.28*p.level),0,Math.PI*2);ctx.fill()
    })
    if(f<1)req=requestAnimationFrame(paint);else first=false
   }
   start=performance.now();req=requestAnimationFrame(paint)
  }
  {
   const samples=window.portraitLight[+end].map(b=>atob(b))
   let seed=12998
   const rand=()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296}
   const pool=[]
   for(let j=0;j<43;j++)for(let i=0;i<102;i++){
    let x=(i+.32+.38*(j%2)+.23*(rand()-.5))/102,y=(j+.45+.33*(rand()-.5))/43,idx=4*(Math.floor(x*256)+Math.floor(y*106)*256)
    const l=Math.min(1,samples[i>=51?1:0].charCodeAt(Math.floor(y*106)*128+(Math.floor(x*256)%128))/177)
    pool.push({x,y,l,h:rand(),dx:(rand()-.5)*1.06,dy:(rand()-.5)*.81,priority:rand()*(.10+l),prev:1,level:1})
   }
   pts=pool.sort((a,b)=>b.priority-a.priority).slice(0,n).sort((a,b)=>a.h-b.h)
   // The permutation only distributes the aggregate counts spatially. No respondent coordinates.
   pts.forEach((p,i)=>p.index=i)
   size=picture.clientWidth
  }
  controls(end?[L('재응답','Returned'),L('27번 모두','All 27'),L('중간 공백','With gaps'),L('마지막 해 미응답','No 2024')]:[L('첫 조사','First wave'),L('월급 범위','Pay band'),L('재응답','Returned'),L('자산 확인','Wealth data')],i=>{
   $('.lead').textContent=cues[i]
   if(!end)aside(i===3?L("2024년 가구 주요 순자산 기준으로 세 집단을 나눴다.","We grouped the 247 by household net wealth in 2024."):'')
   $('.count').innerHTML='<strong>'+people(counts[i])+'</strong><span> / '+people(n)+'</span>'
   if(pts.length)animate()
  })
  if(end){
   aside(L('분석 대상은 장기간 조사에 참여한 표본이므로 전체 세대의 경험과는 차이가 있을 수 있다.','The experience of long-term participants may differ from that of their generation as a whole.')+' <a href="#middle">'+L('전국 소득분포로','National income distribution')+' ↓</a>')
  }
  source(L('점 하나는 한 명. 점의 위치는 임의로 정했다.','One dot per person. Positions are illustrative.'),5,false)
  dispose=()=>{dead=true;cancelAnimationFrame(req)}
 }
 function slips(){
  plate.classList.add('q-slip')
  copy('1998   /   01',L('비슷한 월급','Similar pay'),L('2024년 가구 주요 순자산 순으로 나눈 세 집단의 1998년 월급은 비슷했다.','Grouped by household net wealth in 2024, the three groups had similar pay in 1998.'))
  const range=(lo,hi)=>L('중간 50% 범위　'+round(lo)+'~'+round(hi)+'만 원','Middle 50%　'+amt(lo)+' – '+amt(hi))
  controls([L('당시 금액','1998 won'),L('2024년 물가 기준','2024 prices')],real=>{
   const order=keys.map(k=>db.ch5.years[1998][k])
   // The same envelope stays on the table. Only the denominations change.
   const paper=$('.slip')
   if(paper){
    paper.querySelector('.slip-top span').textContent='1998　/　'+(real?L('실질','REAL'):L('명목','NOMINAL'))
    paper.querySelectorAll('.slip-row').forEach((row,j)=>{
     const v=order[j],m=real?v.pay_weighted_real2024:v.pay_weighted_median,ratio=m/v.pay_weighted_median
     row.querySelector('strong').textContent=amt(m)
     row.querySelector('footer').textContent=range(v.pay_weighted_q25*ratio,v.pay_weighted_q75*ratio)
    })
    return
   }
   picture.innerHTML='<div class="slip"><div class="slip-top"><b>'+L('월급 중앙값','MEDIAN PAY')+'</b><span>1998　/　'+(real?L('실질','REAL'):L('명목','NOMINAL'))+'</span></div>'+map((n,j)=>{
    const v=order[j],m=real?v.pay_weighted_real2024:v.pay_weighted_median,ratio=m/v.pay_weighted_median,lo=v.pay_weighted_q25*ratio,hi=v.pay_weighted_q75*ratio
    return '<div class="slip-row" style="--delay:'+j*.1+'s"><header>'+group[j]+'　'+people(v.pay_n)+'<strong>'+amt(m)+'</strong></header><div class="pay-line"><em style="left:'+((v.pay_weighted_q25-70)/30*100)+'%;width:'+((v.pay_weighted_q75-v.pay_weighted_q25)/30*100)+'%"></em><i style="left:'+((v.pay_weighted_median-70)/30*100)+'%"></i></div><footer>'+range(lo,hi)+'</footer></div>'
   })+'<div class="slip-bottom">'+L('주된 일자리 월임금　 /　 247명','Monthly pay at main job · 247 people')+'</div></div>'
  })
  aside(L('조사 당시의 월급이다. 생애 첫 급여는 확인할 수 없다.','Pay at the interview. The survey cannot identify a first paycheck.'))
  source(L('한국노동패널 · 주된 일자리의 월임금 · 가중중앙값','KLIPS · Weighted median monthly pay at the main job.'))
 }
 function lamps(paired){
  if(paired)copy('2008 – 2019   /   03',L('11년 뒤의 주거 형태','Housing 11 years later'),L("자가 가구에는 부모나 배우자 명의의 집에 사는 경우도 포함된다.","The home may belong to another household member, including a parent or spouse."))
  else copy('1998   /   01',L('1998년의 주거와 자산','Housing and assets in 1998'),L("처음부터 주거 여건은 달랐다. 부모가 소유한 집에 살아도 자가 가구에 속한다.","Housing already differed. A home owned by a parent in the household counts as owner-occupied."))
  const years=paired?[2008,2019]:[1998,2008,2019,2024]
  const unitPct=v=>v===0?'0%':pc(v)
  const housingTitle=year=>year+L('년 자가 가구에 속한 비율',' · In owner-occupied homes')
  function tower(value,n,j){
   let s=''
   for(let i=0;i<100;i++){
    const f=Math.max(0,Math.min(1,value-i)),lit=i*119%17
    s+='<i style="--f:'+f+';--d:'+Math.min(i*7,690)+'ms;--h:'+(73+(i*31+j*17)%27)+'%"></i>'
   }
   return '<div class="tower"><div class="rate">'+unitPct(value)+'</div><div class="facade">'+s+'</div><div class="tower-key">'+label(j,n)+'</div></div>'
  }
  controls(years.map(y=>String(y)),i=>{
   const year=years[i]
   if(paired){
    $('h2').textContent=i?L('11년 뒤의 주거 형태','Housing 11 years later'):L('2008년의 주거 형태','Housing in 2008')
    $('.lead').textContent=i?L("자가 가구에는 부모나 배우자 명의의 집에 사는 경우도 포함된다.","The home may belong to another household member, including a parent or spouse."):L("2008년 자가 가구에 속하지 않았고 2019년에도 주거 형태가 확인된 108명이다.","These 108 people lived in non-owner households in 2008 and reported their housing again in 2019.")
   }
   $('.slug').textContent=year+(paired?'   /   03':'   /   01')
   if($('.blocks')){
    $('.art-title').textContent=housingTitle(year)
    picture.querySelectorAll('.tower').forEach((tower,j)=>{
     const row=paired?db.ch3.paired.find(p=>p.group===keys[j]):yr[year][keys[j]]
     const value=paired?(i?row.to_owner_pct:0):row.own
     tower.querySelector('.rate').textContent=unitPct(value)
     tower.querySelector('.tower-key small').textContent=people(paired?row.nonowner_n:row.ownN)
     tower.querySelectorAll('.facade i').forEach((window,k)=>window.style.setProperty('--f',Math.max(0,Math.min(1,value-k))))
    })
    return
   }
   picture.innerHTML=caption(housingTitle(year))+'<div class="blocks">'+map((k,j)=>{const row=paired?db.ch3.paired.find(p=>p.group===k):yr[year][k];return paired?tower(i?row.to_owner_pct:0,row.nonowner_n,j):tower(row.own,row.ownN,j)})+'</div>'
  },0)
  aside(paired?L('2008년 비자가 가구에 살던 108명 · 한 칸은 1%p','108 people in non-owner households in 2008 · 1 point per window'):L('1999년 가구 주요 순자산 중앙값<br><strong>하위 2,200만 원 · 가운데 4,160만 원 · 상위 7,200만 원</strong><br>유효 응답자 164명','Median household net wealth in 1999<br><strong>Lower ₩22m · Middle ₩41.6m · Upper ₩72m</strong><br>164 valid responses'))
  source(paired?L('두 해 모두 응답한 사람 중 2008년 비자가. 가중 비율이며 명의는 알 수 없다.','Paired respondents in non-owner households in 2008. Weighted shares.'):L('연도별 유효 응답자의 가중 비율. 개인 명의는 확인할 수 없다.','Weighted shares among each year’s respondents. Household title only.'),paired?3:1)
 }
function ribbons(pandemic){
  const data=pandemic?db.ch4.pairs:db.ch2.pairs,period=Object.keys(data)
  copy(pandemic?'2019 – 2021   /   04':'2002 – 2003   /   02','','')
  const names=[L('같은 일자리','Same job'),L('다른 일자리','Different job'),L('미취업','Not working')],inks=['#f2c4a0','#a6cbdc','#afb2b7']
  let focus=0
  function draw(i){
   const cells=data[period[i]]
   const focusLines=[
    L('주된 일자리가 같았던 비율','Share in the same main job'),
    L('다른 일자리에서 일한 비율','Share working in a different job'),
    L('이듬해 미취업 비율','Share out of work the following year')
   ]
   const span=period[i].replace('-','~')
   $('h2').textContent=pandemic?L(i<2?'2019~2021년 일자리 유지율':'2021~2022년 일자리 유지율',i<2?'Job retention, 2019–2021':'Job retention, 2021–2022'):L(span+'년 일자리 변화','Job changes, '+span.replace('~','–'))
   $('.lead').textContent=pandemic&&focus===0?L('두 해 모두 조사에 응답한 첫해 취업자 중 주된 일자리가 같았던 비율','Share in the same main job among those employed in the first year and interviewed in both years'):focusLines[focus]
   $('.slug').textContent=period[i].replace('-',' – ')+(pandemic?'   /   04':'   /   02')
   if(!pandemic&&focus===0&&i<2) $('.lead').textContent=i?L("세 집단 모두 94% 이상이 이듬해에도 일했다. 같은 일자리에 남은 비율은 달랐다.","At least 94% in each group worked the next year. The share in the same job varied."):L("첫해에 일하고 두 해 모두 응답한 사람 중 같은 일자리를 유지한 비율","Share of first-year workers in the same job a year later, among those interviewed twice")
   const chart=$('.ribbon-chart')
   const html='<div class="ribbon-chart"><div class="legend">'+names.map((n,j)=>'<button aria-pressed="'+(j===focus)+'" style="--hue:'+inks[j]+'">'+n+'</button>').join('')+'</div>'+map((k,j)=>{
    const row=cells[k],same=row.same_main_job_weighted_pct,vals=[same,row.working_weighted_pct-same,100-row.working_weighted_pct]
    let pos=0
    const paths=vals.map((v,b)=>{
     const y=pos+11,z=pos+b*11;pos+=v
     return '<path style="--fill:'+inks[b]+';--v:'+(focus===b?1:.27)+'" data-branch="'+b+'" d="M0 '+y+'C162 '+y+' 144 '+z+' 340 '+z+'v'+v+'C144 '+(z+v)+' 162 '+(y+v)+' 0 '+(y+v)+'Z"/>'
    }).join('')
    return '<div class="flow"><div>'+label(j,row.prior_working_n)+'</div><svg aria-hidden="true" viewBox="0 0 340 122" preserveAspectRatio="none">'+paths+'</svg><strong style="color:'+inks[focus]+'">'+pc(vals[focus])+'</strong></div>'
   })+'</div>'
   if(!chart)picture.innerHTML=html
   else{
    const template=document.createElement('template')
    template.innerHTML=html
    for(const selector of ['.legend button','.flow>div','.flow strong','.flow path']){
     const targets=template.content.querySelectorAll(selector)
     chart.querySelectorAll(selector).forEach((el,k)=>{
      const to=targets[k]
      if(el.matches('path')){el.setAttribute('d',to.getAttribute('d'));el.style.cssText=to.style.cssText}
      else if(el.matches('button'))el.setAttribute('aria-pressed',to.getAttribute('aria-pressed'))
      else{el.innerHTML=to.innerHTML;el.style.cssText=to.style.cssText}
     })
    }
   }
   picture.querySelectorAll('.legend button').forEach((b,j)=>b.onclick=()=>{focus=j;draw(i);picture.querySelectorAll('button')[j].focus({preventScroll:true})})
   picture.querySelectorAll('[data-branch]').forEach(e=>e.onclick=()=>{focus=+e.dataset.branch;draw(i)})
   const gap=L('조사 사이의 고용 공백이나 이직 사유는 알 수 없다.','Neither gaps between interviews nor reasons for job changes are observed.')
   if(pandemic)aside(i===0?L("2019년에 일하고 2020년에도 응답한 174명이 기준이다.","The first comparison covers 174 people who worked in 2019 and responded again in 2020."):gap)
   else aside(i===0?L("2003년 면접은 11월 24일 보도보다 앞섰다.","The 2003 interviews preceded the November 24 report."):i===1?L("상·하위 면접 117건 중 106건은 보도 전이었다.","In the two outer groups, 106 of 117 interviews came before the September 17 report."):gap)
  }
  controls(period.map(d=>d.replace('-',' → ')),draw,0)
  source(L('두 해 응답자 중 첫해 취업자 기준. 띠를 눌러 비율을 비교할 수 있다. 가중 비율.','Weighted shares. Each stream starts at 100%. Jobs refer to the main job.'),pandemic?4:2)
 }
 function balances(changes){
  const payCopy=L('1998년에는 세 집단의 월급 중앙값 차이가 5만 원에 불과했다.<br><br><span class="pay-gap">10년 뒤에는 그 격차가 100만 원으로 벌어졌다.</span>','In 1998, the gap between the highest and lowest of the three monthly pay medians was just ₩50,000.<br><br><span class="pay-gap">Ten years later, it had widened to ₩1 million.</span>')
  copy(changes?'2019 – 2022   /   04':'1998 – 2008   /   02',changes?L('3년간 임금과 자산의 변화','Pay and assets over three years'):L('10년간 월급의 변화','Monthly pay over a decade'),changes?L('2019년과 2022년 모두 월급과 가구 주요 순자산을 확인할 수 있었던 109명의 변화액을 분석했다.','We measured changes for 109 people with records of monthly pay and household net wealth in both 2019 and 2022.'):payCopy)
  let isReal=false
  const render=i=>{
   if(!changes){
    plate.dataset.payYear=[1998,2003,2008][i]
    if(!isReal&&!$('.pay-gap'))$('.lead').innerHTML=payCopy
   }
   const data=keys.map(k=>changes?db.ch4.changes['2019-2022'][k].joint:yr[[1998,2003,2008][i]][k])
   const values=data.map(x=>changes?x[(i?'net':'pay')+'_delta_'+(isReal?'real2024_':'')+'median']:x[isReal?'realPay':'pay'])
   if(!changes&&isReal)$('.lead').textContent=L('각 해의 월임금을 2024년 물가로 환산했다. 그해 조사에서 임금을 확인한 사람들의 중앙값이다.','Monthly pay is expressed in 2024 prices. Each median uses wage earners with pay data that year.')
   // Fix the scale across the three pay years so the length, not just the
   // printed amount, shows the change. Never mix pay and household totals.
   const scale=changes?values:[1998,2003,2008].flatMap(y=>keys.map(k=>yr[y][k][isReal?'realPay':'pay']))
   const lo=Math.min(...scale,0),hi=Math.max(1,...scale),span=hi-lo,zero=100*(-lo)/span
   if(!changes&&$('.tally')){
    $('.art-title').textContent=[1998,2003,2008][i]+L('년 월임금',' · Monthly pay')
    picture.querySelectorAll('.tally-row').forEach((row,j)=>{
     row.querySelector('small').textContent=people(data[j].payN)
     row.querySelector('strong').textContent=amt(values[j])
     row.querySelector('.tally-bar b').style.width=100*values[j]/span+'%'
    })
    $('.tally-scale span:last-child').textContent=amt(hi)
   }else picture.innerHTML='<div class="tally">'+caption(changes?(i?L('가구 주요 순자산 변화','Change in household net wealth'):L('월급 변화','Change in monthly pay')):[1998,2003,2008][i]+L('년 월임금',' · Monthly pay'))+map((k,j)=>{
    let n=values[j],start=Math.min(zero,zero+n*100/span),w=Math.abs(n)*100/span
    return '<div class="tally-row"><div class="tally-title"><div>'+label(j,changes?data[j].n:data[j].payN)+'</div><strong>'+(changes&&n>0?'+':'')+amt(n)+'</strong></div><div class="tally-bar"><i style="left:'+zero+'%"></i><b style="background:'+colors[j]+';left:'+start+'%;width:'+w+'%;transform-origin:'+(n<0?'right':'left')+'"></b></div></div>'
   })+'<div class="tally-scale"><span>'+ (lo<0?amt(lo):'0')+'</span><span>'+amt(hi)+'</span></div></div>'
   aside('<button class="inflation" aria-pressed="'+isReal+'">'+L('2024년 물가로 환산','In 2024 won')+'</button>')
   $('.inflation').onclick=()=>{isReal=!isReal;render(i);$('.inflation').focus({preventScroll:true})}
   source((changes?L('개인별 변화액의 가중중앙값','Weighted median of individual changes'):L('각 연도 임금 응답자의 가중중앙값','Weighted median among respondents reporting pay each year'))+' · '+(isReal?L('2024년 물가 기준','2024 prices'):L('당시 금액','Current prices')),changes?4:2)
  }
  controls(changes?[L('월급 변화','Pay change'),L('가구 주요 순자산 변화','Household wealth change')]:['1998','2003','2008'],render,0)
 }
 function ledger(){
  plate.classList.add('book19')
  copy('2019 — 2022   /   04',L('월급과 자산, 3년의 변화','Pay and wealth over three years'),L('두 해 모두 월급과 가구 주요 순자산이 확인된 109명. 각자 얼마나 달라졌는지 계산했다.','For 109 people, we could measure both monthly pay and household net wealth in both years. We calculated each person’s change.'))
  const cells=keys.map(k=>db.ch4.changes['2019-2022'][k].joint)
  let real=false
  const money=x=>(x<0?'−':x>0?'+':'')+amt(Math.abs(x))
  function render(i){
   const val=(row,m)=>row[m+'_delta_'+(real?'real2024_':'')+'median']
   const row=(key,title,kind)=>'<div class="ledger-row ledger-'+key+'"><div>'+title+'<small>'+kind+'</small></div>'+cells.map(c=>'<strong>'+money(val(c,key))+'</strong>').join('')+'</div>'
   picture.innerHTML='<div class="ledger" data-view="'+i+'"><header><b>'+L('변화액의 가중중앙값','Weighted median changes')+'</b><span>'+(real?L('2024년 물가','2024 won'):L('당시 금액','Current won'))+'</span></header><div class="ledger-row"><span>2019 → 2022</span>'+group.map((g,j)=>'<span>'+g+'<small>'+people(cells[j].n)+'</small></span>').join('')+'</div>'+
    row('pay',L('월급','Pay'),L('개인 · 한 달','Monthly · person'))+
    row('net',L('주요 순자산','Net wealth'),L('가구 · 조사 시점','Household · at survey'))+
    '<footer>'+L('2024년 가구 주요 순자산 기준으로 나눈 세 집단','Groups defined by household net wealth in 2024')+'</footer></div>'
   $('.lead').textContent=i?L('월급이 비슷하게 늘어도 가구 주요 순자산이 늘어난 폭은 집단마다 달랐다.','Monthly pay rose by similar amounts. Gains in household net wealth varied much more across groups.'):L('두 해 모두 월급과 가구 주요 순자산이 확인된 109명의 변화액을 계산했다.','We measured changes for 109 people with records of monthly pay and household net wealth in both years.')
   if(real)$('.lead').textContent=L('두 해의 금액을 2024년 물가로 환산한 뒤 각자의 변화액을 계산했다.','We converted both years to 2024 prices before measuring each change.')
   aside('<button class="inflation" aria-pressed="'+real+'">'+L('2024년 물가로 환산','In 2024 won')+'</button>')
   $('.inflation').onclick=()=>{real=!real;render(i)}
   source(L('같은 109명 · 개인별 변화액의 가중중앙값','Same 109 people · Weighted median changes'),4)
  }
  controls([L('월급','Pay'),L('자산과 비교','Compare wealth')],render)
 }
 function portraits(){
  copy('1998 — 2024',L('두 사람의 26년','Two lives over 26 years'),'')
  picture.innerHTML='<div class="faces">'+['sun','jun'].map((name,i)=>'<figure><div><img src="media/match-'+name+'24.webp" alt=""><img src="media/match-'+name+'98.webp" alt=""><i></i><input type="range" min="0" max="100" value="50" aria-label="'+L(i?'준호의 두 얼굴':'선영의 두 얼굴',i?'Jun-ho, 1998 to 2024':'Sun-young, 1998 to 2024')+'"></div><figcaption><span>1998</span>'+L(i?'준호　27세 → 53세':'선영　26세 → 52세',i?'Jun-ho　27 → 53':'Sun-young　26 → 52')+'<span>2024</span></figcaption></figure>').join('')+'</div>'
  const slide=n=>{picture.style.setProperty('--cut',n+'%');picture.querySelectorAll('input').forEach(b=>{b.value=n;b.setAttribute('aria-valuetext','1998 '+n+'% / 2024 '+(100-n)+'%')});[...$('.switches').children].forEach((b,j)=>b.setAttribute('aria-pressed',[100,50,0][j]===n))}
  controls(['1998',L('겹쳐 보기','Compare'),'2024'],i=>slide([100,50,0][i]),0)
  picture.querySelectorAll('input').forEach(b=>b.oninput=()=>slide(+b.value))
  aside('<a href="cast.html?lang='+L('ko','en')+'" target="_blank" rel="noopener">'+L('네 시기 얼굴 보기','All four ages')+' ↗</a>')
  source(L('특정 집단의 금액을 두 사람에게 배정하지 않았다.','No group result is assigned to either character.'),5,false)
 }
 if(id==='people'||id==='return')portraitDots(id==='return')
 else if(id==='wages')slips()
 else if(id==='windows'||id==='owners')lamps(id==='owners')
 else if(id==='jobs'||id==='pandemic')ribbons(id==='pandemic')
 else if(id==='change')ledger()
 else if(id==='earn')balances(false)
 else if(id==='portraits')portraits()
 const observer=new ResizeObserver(()=>{if(picture.clientWidth!==size&&['people','return'].includes(id)){size=picture.clientWidth;redraw()}})
 observer.observe(picture)
 return ()=>{observer.disconnect();dispose()}
}
})()
