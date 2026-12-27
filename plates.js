(()=>{
const db=window.journey,keys=['lower','middle','upper'],colors=['#a6cbdc','#d4d9cc','#f2c4a0']
const round=(a,n=1)=>Number(a.toFixed(n)).toLocaleString('en-US'),pc=a=>a.toFixed(1)+'%'
const map=(fn)=>keys.map(fn).join('')
window.buildPlate=function(host,id,en,advance){
 const L=(a,b)=>en?b:a,people=n=>n.toLocaleString('en-US')+L('명',n===1?' person':' people')
 const group=[L('하위 25%','Bottom 25%'),L('가운데 50%','Middle 50%'),L('상위 25%','Top 25%')]
 const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches
 const amt=n=>en?(Math.abs(n)<100?'₩'+round(n*10000,0):'₩'+round(n/100,3)+'m'):(n>=10000?round(n/10000,2)+'억':round(n)+'만')+' 원'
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
  const cues=end?[L('첫 조사에 참여한 20대 2,697명 가운데 2024년에 다시 답한 사람들이다. 이때 나이는 46~55세였다.','Of the original 2,697 people in their twenties, these answered again in 2024, aged 46–55.'),L('중간에 한 차례도 빠지지 않고 27번 모두 응답했다.','Answered in every one of the 27 waves.'),L('중간에 빠진 해가 있었지만 2024년에 다시 응답했다.','Returned in 2024 after missing at least one wave.'),L('이들은 2024년에 다시 만나지 못했다. 응답이 남은 사람들만으로 우리 사회의 가운데를 말할 수 있을까.','We could not follow them to 2024. Can those who returned tell us where the middle lies for a whole country?')]:
  [L('한국노동패널이 처음 만난 20대는 2,697명. 한 점이 한 사람이다.','In the first Korean Labor and Income Panel Study, 2,697 people were in their twenties. One dot per person.'),L('이 가운데 주된 일자리에서 월 70만~100만 원을 받았던 사람.','Their main jobs paid ₩700,000 to ₩1 million a month in 1998.'),L('그 월급 범위에 있었고 26년 뒤 조사에도 답한 사람.','Of those earners, these people answered again in 2024.'),L('2024년 가구 주요 순자산까지 확인된 사람. 이 장면부터 이들의 기록을 따라간다.','We can also measure household net wealth in 2024 for this group. We will follow their records.')]
  copy(end?'1998   /   2024':'1998   /   KLIPS',end?L('마지막에 만난 사람들만으로<br>첫날을 다 말할 수 있을까.','Can the people we met at the end tell the whole story?'):L('두 얼굴 뒤에<br>몇 사람이 있을까.','How many lives behind two faces?'),'')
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
   $('.count').innerHTML='<strong>'+people(counts[i])+'</strong><span> / '+people(n)+'</span>'
   if(pts.length)animate()
  })
  if(end){
   aside('<a href="#middle">'+L('전국 소득분포로','Income across Korea')+' ↓</a>　<a href="methods.html">'+L('자료와 방법','Methods')+' ↗</a>')
  }
  else aside(L('버튼을 눌러 표본이 좁혀지는 과정을 보세요.','Choose a step to narrow the sample.'))
  source(L('점 하나는 한 명. 점의 위치는 임의로 정했다.','One dot per person. Positions are illustrative.'),5,false)
  dispose=()=>{dead=true;cancelAnimationFrame(req)}
 }
 function slips(){
  plate.classList.add('q-slip')
  copy('1998   /   01',L('월급 봉투에 적힌<br>한 달의 값.','What did the pay envelope hold?'),L('선영과 준호가 첫 월급 소식을 전하던 해, 세 집단의 월급 중앙값은 80만 원에서 85만 원 사이였다.','The year Sun-young and Jun-ho shared their payday news, the three median wages ranged from ₩800,000 to ₩850,000.'))
  controls([L('당시 금액','1998 won'),L('2024년 물가','2024 won')],real=>{
   const order=keys.map(k=>db.ch5.years[1998][k])
   // The same envelope stays on the table. Only the denominations change.
   const paper=$('.slip')
   if(paper){
    paper.querySelector('.slip-top span').textContent='1998　/　'+(real?L('실질','REAL'):L('명목','NOMINAL'))
    paper.querySelectorAll('.slip-row').forEach((row,j)=>{
     const v=order[j],m=real?v.pay_weighted_real2024:v.pay_weighted_median,ratio=m/v.pay_weighted_median
     row.querySelector('strong').textContent=amt(m)
     row.querySelector('footer').textContent=L('가운데 절반','Middle half')+'　'+amt(v.pay_weighted_q25*ratio)+' – '+amt(v.pay_weighted_q75*ratio)
    })
    return
   }
   picture.innerHTML='<div class="slip"><div class="slip-top"><b>'+L('급여 봉투','PAY ENVELOPE')+'</b><span>1998　/　'+(real?L('실질','REAL'):L('명목','NOMINAL'))+'</span></div>'+map((n,j)=>{
    const v=order[j],m=real?v.pay_weighted_real2024:v.pay_weighted_median,ratio=m/v.pay_weighted_median,lo=v.pay_weighted_q25*ratio,hi=v.pay_weighted_q75*ratio
    return '<div class="slip-row" style="--delay:'+j*.1+'s"><header>'+group[j]+'　'+people(v.pay_n)+'<strong>'+amt(m)+'</strong></header><div class="pay-line"><em style="left:'+((v.pay_weighted_q25-70)/30*100)+'%;width:'+((v.pay_weighted_q75-v.pay_weighted_q25)/30*100)+'%"></em><i style="left:'+((v.pay_weighted_median-70)/30*100)+'%"></i></div><footer>'+L('가운데 절반','Middle half')+'　'+amt(lo)+' – '+amt(hi)+'</footer></div>'
   })+'<div class="slip-bottom">'+L('주된 일자리 월임금　 /　 247명','Monthly pay at main job · 247 people')+'</div></div>'
  })
  aside(L('조사 당시의 월급이다. 생애 첫 급여는 확인할 수 없다.','Pay at the interview. The survey cannot identify a first paycheck.'))
  source(L('금액은 가중중앙값, 굵은 선은 각 집단의 25~75분위.','Weighted medians and the middle 50% in each group.'))
 }
 function lamps(paired){
  if(paired)copy('2008 – 2019   /   03','','')
  else copy('1998   /   01',L('부모님 집에 살아도 <br>‘자가’일 수 있다.','The home could belong to a parent.'),L('첫 조사에 참여한 20대 2,697명 중 1,789명은 가구주의 자녀였다. 조사표에는 그 가구가 살던 집의 소유 여부가 남았다.','In the first wave, 1,789 of 2,697 young people were children of the household head. The survey recorded ownership at the household level.'))
  const years=paired?[2008,2019]:[1998,2008,2019,2024]
  function tower(value,n,j){
   let s=''
   for(let i=0;i<100;i++){
    const f=Math.max(0,Math.min(1,value-i)),lit=i*119%17
    s+='<i style="--f:'+f+';--d:'+Math.min(i*7,690)+'ms;--h:'+(73+(i*31+j*17)%27)+'%"></i>'
   }
   return '<div class="tower"><div class="rate">'+pc(value)+'</div><div class="facade">'+s+'</div><div class="tower-key">'+label(j,n)+'</div></div>'
  }
  controls(years.map(y=>String(y)),i=>{
   const year=years[i]
   if(paired){
    $('h2').innerHTML=i?L('열한 해 뒤, <br>어디에 살았을까.','Where did they live <br>eleven years later?'):L('2008년, <br>불이 꺼진 이유.','Why every window <br>starts dark.')
    $('.lead').textContent=i?L('2019년에 자가 가구에 속한 비율은 하위 20.9%, 가운데 53.1%, 상위 80.7%였다.','In 2019, 20.9% of the lower group, 53.1% of the middle and 80.7% of the upper group lived in a home their household owned.'):L('지금 보는 108명은 모두 2008년에 가구가 소유하지 않은 집에 살았다. 이들이 사는 집을 11년 뒤 다시 찾아봤다.','We chose 108 people whose households did not own the home they lived in in 2008. We checked again eleven years later.')
   }
   $('.slug').textContent=year+(paired?'   /   03':'   /   01')
   if($('.blocks')){
    $('.art-title').textContent=year+'　/　'+L('자가 가구에 속한 비율','In owner-occupying households')
    picture.querySelectorAll('.tower').forEach((tower,j)=>{
     const row=paired?db.ch3.paired.find(p=>p.group===keys[j]):yr[year][keys[j]]
     const value=paired?(i?row.to_owner_pct:0):row.own
     tower.querySelector('.rate').textContent=pc(value)
     tower.querySelector('.tower-key small').textContent=people(paired?row.nonowner_n:row.ownN)
     tower.querySelectorAll('.facade i').forEach((window,k)=>window.style.setProperty('--f',Math.max(0,Math.min(1,value-k))))
    })
    return
   }
   picture.innerHTML=caption(year+'　/　'+L('자가 가구에 속한 비율','In owner-occupying households'))+'<div class="blocks">'+map((k,j)=>{const row=paired?db.ch3.paired.find(p=>p.group===k):yr[year][k];return paired?tower(i?row.to_owner_pct:0,row.nonowner_n,j):tower(row.own,row.ownN,j)})+'</div>'
  },paired?1:0)
  aside(paired?L('불이 켜진 창 한 칸은 1%p.','One lit window represents 1 percentage point.'):L('가구 주요 순자산을 처음 계산할 수 있었던 1999년, 164명의 집단별 중앙값은 하위부터 2,200만·4,160만·7,200만 원이었다.','For 164 people with data in 1999, the first comparable year, median household net wealth was ₩22m, ₩41.6m and ₩72m, from lower to upper.'))
  source(paired?L('두 해 모두 응답한 사람 중 2008년 비자가. 가중 비율이며 명의는 알 수 없다.','Paired respondents in non-owner households in 2008. Weighted shares.'):L('연도별 유효 응답자의 가중 비율. 개인 명의는 확인할 수 없다.','Weighted shares among each year’s respondents. Household title only.'),paired?3:1)
 }
function ribbons(pandemic){
  const data=pandemic?db.ch4.pairs:db.ch2.pairs,period=Object.keys(data)
  copy(pandemic?'2020   /   04':'2003   /   02',pandemic?L('다시 찾은 일터,<br>한 해 전과 같았을까.','A year later, was it the same job?'):L('일하던 사람들의<br>이듬해.','One year on.'),'')
  const names=[L('같은 일자리','Same job'),L('다른 일자리','Different job'),L('미취업','Not working')],inks=['#f2c4a0','#a6cbdc','#afb2b7']
  let focus=0
  function draw(i){
   const cells=data[period[i]]
   const focusLines=[
    L('첫해에 일했던 사람 가운데 이듬해에도 주된 일자리가 같았던 비율이다.','Among those working in the first year, these shares had the same main job at the next interview.'),
    L('이듬해에도 일했지만 주된 일자리가 달라진 사람들이다. 옮긴 이유까지는 알 수 없다.','They were working again, this time in a different main job. The figures cannot tell us why they moved.'),
    L('첫해에는 일했고 이듬해 조사 때는 일하지 않은 사람들이다.','They worked in the first year but were out of work at the next interview.')
   ]
   $('.lead').textContent=focusLines[focus]
   $('.slug').textContent=period[i].replace('-',' – ')+(pandemic?'   /   04':'   /   02')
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
   aside(!pandemic?i===0?L('전년 취업 여부와 관계없이 상·하위 집단 전체 108명은 11월 24일 발행 전에 답했다.','Across both outer groups, including nonworkers, all 108 interviews preceded Nov 24.'):i===1?L('전년 취업 여부와 관계없이 상·하위 집단 전체 117명 중 106명은 9월 17일 발행 전에 답했다.','Across both outer groups, including nonworkers, 106 of 117 interviews preceded Sep 17.'):L('위기 전후에 답한 사람이 해마다 달라진다.','Respondents differ between years.'):L('직장을 옮긴 이유나 조사 사이의 공백은 알 수 없다.','The data do not tell us why a job changed or whether someone had a break.'))
  }
  controls(period.map(d=>d.replace('-',' → ')),draw,0)
  source(L('두 해 응답자 중 첫해 취업자 기준. 띠를 눌러 비율을 비교할 수 있다. 가중 비율.','Weighted shares. Each stream starts at 100%. Jobs refer to the main job.'),pandemic?4:2)
 }
 function balances(changes){
  copy(changes?'2019 – 2022   /   04':'1998 – 2008   /   02',changes?L('한 달치 월급과<br>한 집의 살림.','What changed in two ledgers?'):L('십 년이 지난 뒤의<br>월급 봉투.','Ten years of pay.'),changes?L('두 해 모두 월급과 가구 주요 순자산을 확인한 109명. 한 사람씩 3년 사이의 변화액을 구했다.','For 109 people with pay and household net wealth in both years, we calculated each person’s change first.'):'')
  let isReal=false
  const render=i=>{
   if(!changes){
    $('.lead').textContent=[
     L('1998년, 하위 집단의 월임금 중앙값은 80만 원, 상위 집단은 85만 원이었다.','In 1998, median monthly pay was ₩800,000 in the lower group and ₩850,000 in the upper one.'),
     L('선영이 장부를 맞추고 준호가 상자를 세던 2003년. 그해 월급을 받던 사람들의 봉투를 펼쳤다.','In 2003, Sun-young was checking the books and Jun-ho was counting boxes. Here is what wage earners reported that year.'),
     L('2008년에는 하위 150만 원, 상위 250만 원이었다. 퇴근길 끝에 이들을 기다리던 집은 어땠을까.','By 2008 the medians were ₩1.5 million and ₩2.5 million. What kind of home awaited them after work?')
    ][i]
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
   }else picture.innerHTML='<div class="tally">'+caption(changes?(i?L('소속 가구 주요 순자산 변화','Change in household net wealth'):L('개인 월임금 변화','Change in monthly pay')):[1998,2003,2008][i]+L('년 월임금',' · Monthly pay'))+map((k,j)=>{
    let n=values[j],start=Math.min(zero,zero+n*100/span),w=Math.abs(n)*100/span
    return '<div class="tally-row"><div class="tally-title"><div>'+label(j,changes?data[j].n:data[j].payN)+'</div><strong>'+(changes&&n>0?'+':'')+amt(n)+'</strong></div><div class="tally-bar"><i style="left:'+zero+'%"></i><b style="background:'+colors[j]+';left:'+start+'%;width:'+w+'%;transform-origin:'+(n<0?'right':'left')+'"></b></div></div>'
   })+'<div class="tally-scale"><span>'+ (lo<0?amt(lo):'0')+'</span><span>'+amt(hi)+'</span></div></div>'
   aside('<button class="inflation" aria-pressed="'+isReal+'">'+L('2024년 물가로 환산','In 2024 won')+'</button>')
   $('.inflation').onclick=()=>{isReal=!isReal;render(i);$('.inflation').focus({preventScroll:true})}
   source((isReal?L('2024년 가치. ','2024 prices. '):L('당시 명목액. ','Current prices. '))+(changes?L('개인별 변화액의 가중중앙값. 원인은 알 수 없다.','Weighted median of individual changes. Descriptive only.'):L('해당 연도 임금 응답자의 가중중앙값.','Weighted median among each year’s wage earners.')),changes?4:2)
  }
  controls(changes?[L('월임금','Pay'),L('가구 순자산','Household wealth')]:['1998','2003','2008'],render,changes?1:2)
 }
 function portraits(){
  copy('1998 – 2024   /   05',L('어느새,<br>오십 대가 되었다.','Now in their fifties.'),L('선영의 귀걸이와 준호의 가방 끈. 두 개의 창에 비친 얼굴을 좌우로 밀어 보세요.','A silver earring. A canvas strap. Slide across either face to compare two mornings.'))
  picture.innerHTML='<div class="faces">'+['sun','jun'].map((name,i)=>'<figure><div><img src="media/match-'+name+'24.webp" alt=""><img src="media/match-'+name+'98.webp" alt=""><i></i><input type="range" min="0" max="100" value="50" aria-label="'+L(i?'준호의 두 얼굴':'선영의 두 얼굴',i?'Jun-ho, 1998 to 2024':'Sun-young, 1998 to 2024')+'"></div><figcaption><span>1998</span>'+L(i?'준호　27세 → 53세':'선영　26세 → 52세',i?'Jun-ho　27 → 53':'Sun-young　26 → 52')+'<span>2024</span></figcaption></figure>').join('')+'</div>'
  const slide=n=>{picture.style.setProperty('--cut',n+'%');picture.querySelectorAll('input').forEach(b=>{b.value=n;b.setAttribute('aria-valuetext','1998 '+n+'% / 2024 '+(100-n)+'%')});[...$('.switches').children].forEach((b,j)=>b.setAttribute('aria-pressed',[100,50,0][j]===n))}
  controls(['1998',L('겹쳐 보기','Compare'),'2024'],i=>slide([100,50,0][i]),1)
  picture.querySelectorAll('input').forEach(b=>b.oninput=()=>slide(+b.value))
  aside('<a href="cast.html?lang='+L('ko','en')+'" target="_blank" rel="noopener">'+L('네 시기 얼굴 보기','All four ages')+' ↗</a>')
  source(L('특정 집단의 금액을 두 사람에게 배정하지 않았다.','No group result is assigned to either character.'),5,false)
 }
 if(id==='people'||id==='return')portraitDots(id==='return')
 else if(id==='wages')slips()
 else if(id==='windows'||id==='owners')lamps(id==='owners')
 else if(id==='jobs'||id==='pandemic')ribbons(id==='pandemic')
 else if(id==='earn'||id==='change')balances(id==='change')
 else if(id==='portraits')portraits()
 const observer=new ResizeObserver(()=>{if(picture.clientWidth!==size&&['people','return'].includes(id)){size=picture.clientWidth;redraw()}})
 observer.observe(picture)
 return ()=>{observer.disconnect();dispose()}
}
})()
