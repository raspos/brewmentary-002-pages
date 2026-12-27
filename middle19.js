// Annual survey medians and quintile cross-tabulations are distinct populations.
(()=>{
'use strict'
const table=[[48.9,25,14.6,7.7,3.8],[28.6,28,21.6,13.4,8.3],[14.6,25.8,25.8,20.6,13.2],[6.4,17.3,25.8,28.5,21.9],[1.4,3.9,12.3,29.7,52.7]]
const homes=[40.3,47.8,55.4,66.8,77.3]
const annual=4068 // 2025 median equivalised disposable income, in ten thousand won
const range=(n,en)=>{
 const base=annual*Math.sqrt(n)/12
 const fmt=r=>en?'₩'+(Math.round(base*r)/100).toFixed(2)+'m':Math.round(base*r).toLocaleString('en-US')+'만'
 return fmt(.5)+' – '+fmt(1.5)+(en?'':' 원')
}
window.buildMiddle19=(host,id,en)=>{
 const L=(a,b)=>en?b:a,$=s=>host.querySelector(s)
 if(id==='middle'){
  window.buildContext12(host,id,en)
  const article=$('article'),buttons=$('.switches')
  $('h2').textContent=L('소득으로 본 중산층','Who is middle income?')
  $('.lead').textContent=L('전국에서 가구원 수를 반영한 처분가능소득이 중위값의 50%를 넘고 150% 이하인 사람을 소득 기준 중산층으로 봤다.','Across Korea, we counted people whose disposable household income, adjusted for household size, was above 50% and up to 150% of the median.')
  const band=document.createElement('div')
  band.className='income-band'
  band.innerHTML='<div>'+L('2025년 가구 월 처분가능소득 환산액','Monthly household disposable income in 2025')+'</div><strong aria-live="polite"></strong><nav aria-label="'+L('가구원 수','Household size')+'">'+[1,2,3,4].map(n=>'<button data-size="'+n+'">'+n+L('인',n===1?' person':' people')+'</button>').join('')+'</nav>'
  article.insertBefore(band,buttons)
  const choose=n=>{
   band.querySelector('strong').textContent=L('약 ','About ')+range(n,en)
   for(const button of band.querySelectorAll('button'))button.setAttribute('aria-pressed',+button.dataset.size===n)
  }
  band.onclick=e=>{if(e.target.matches('button'))choose(+e.target.dataset.size)}
  choose(1)
  // Keep the alternative definitions accessible off the default film clock.
  const extra=document.createElement('a')
  extra.className='alt-band'
  extra.href='context12.html?lang='+L('ko','en')+'#income';extra.target='_blank';extra.rel='noopener'
  extra.textContent=L('다른 소득 기준으로 보기 ↗','Compare definitions ↗')
  buttons.replaceWith(extra)
  const slider=$('.ctx-field input')
  function update(){
   $('.ctx-title').textContent=L('이 구간에 속한 인구 비중','Share of the population in this range')
   $('.ctx-change').innerHTML='<span>2011　55.1%　 →　 2025　63.3%</span>'
   $('.aside').textContent=+slider.value===2025?L('이 기준에서 중산층 비중은 늘었다. 소득이 비슷한 가구는 자산도 비슷할까.','The middle grew by this measure. Do households with similar incomes also have similar wealth?'):L('개인 월급과 달리 가구 전체의 소득에 세금과 공적 이전 등을 반영한 금액이다.','This measure covers the household’s income after taxes and transfers.')
  }
  slider.addEventListener('input',update)
  slider.value=2011;slider.dispatchEvent(new Event('input'))
  return
 }
 // Table 4-8, transposed. Do not redistribute rounding residuals.
 const labels=L(['하위 20%','2분위','3분위','4분위','상위 20%'],['Bottom 20%','2nd','3rd','4th','Top 20%'])
 const color=['#a6cbdc','#9db6bb','#d4d9cc','#d6bfa6','#f2c4a0']
 host.innerHTML='<div class="plate spread19"><article><div class="slug">2025 — 2026　 /　 '+L('전국 가구','HOUSEHOLDS')+'</div><h2>'+L('소득은 가운데, 자산은 어디에','Where does their wealth place them?')+'</h2><p class="lead">'+L('이번에는 가구를 2025년 경상소득 순으로 5등분했다. 앞서 본 중산층과 기준이 다르다.','Here we rank households by total current income in 2025. These fifths use a different definition from the previous income range.')+'</p><nav class="brackets" aria-label="'+L('경상소득 분위','Household income quintile')+'"><span>'+L('소득','Income')+'</span>'+table.map((_,j)=>'<button data-band="'+j+'">'+(j+1)+L('분위',['st','nd','rd','th','th'][j])+'</button>').join('')+'</nav><div class="aside" aria-live="polite"></div></article><div class="wealth-view"><div class="quintile-name"></div><div class="wealth-lit">'+labels.map((label,i)=>'<div style="--ink:'+color[i]+';--i:'+i+'"><strong></strong><i></i><small>'+label+'</small></div>').join('')+'</div><div class="ownership"></div></div><div class="footnote">2026 '+L('가계금융복지조사 · 2026년 3월 말 순자산 · 소득분위별 가구 비중','Survey of Household Finances and Living Conditions · Net wealth as of March 31, 2026')+'</div></div>'
 function draw(k){
  for(const b of host.querySelectorAll('[data-band]'))b.setAttribute('aria-pressed',+b.dataset.band===k)
  const row=table[k],pct=i=>row[i].toFixed(1)+'%'
  $('.quintile-name').textContent=L('소득 '+(k+1)+'분위 가구의 순자산 분포 · 2026년 3월 말','Net wealth in March 2026 · Income quintile '+(k+1))
  $('.aside').textContent=L('소득 '+(k+1)+'분위 가구 중 '+pct(0)+'는 순자산 하위 20%에, '+pct(4)+'는 상위 20%에 속했다.', 'In income quintile '+(k+1)+', '+pct(0)+' ranked in the bottom fifth by net wealth and '+pct(4)+' in the top fifth.')
  $('.ownership').innerHTML=L('소득 '+(k+1)+'분위 중 거주주택 보유 가구','Owned the home they lived in')+' <strong>'+homes[k].toFixed(1)+'%</strong>'
  ;[...$('.wealth-lit').children].forEach((column,i)=>{
   column.querySelector('strong').textContent=pct(i)
   column.style.setProperty('--rise',row[i]/55*100+'%')
  })
 }
 host.querySelectorAll('[data-band]').forEach(b=>b.onclick=()=>draw(+b.dataset.band))
 draw(2)
}
})()
