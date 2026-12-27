// The income series and the two interview pairs have separate denominators.
(()=>{
'use strict'
const {income,youth}=window.contextData12
const pct=v=>v.toFixed(1)+'%'
window.buildContext12=(host,id,en)=>{
 const L=(a,b)=>en?b:a,$=s=>host.querySelector(s)
 const series=id==='middle'
 const title=series?L('소득으로 보면 <br>가운데는 줄었을까.','Has the income middle <br>grown smaller?'):L('이듬해에도 <br>그 일터에 있었을까.','The same job <br>a year later?')
 const lead=series?L('우리가 따라온 247명의 ‘가운데’는 가구 순자산 순위로 정했다. 전국의 소득에 기준선을 그으면 그 안에 몇 사람이 들어올까.','We ranked 247 people by household wealth in 2024. How big is the middle by income across Korea?'):L('선영과 준호가 스물여섯, 스물일곱이던 1998년과 두 사람이 쉰을 넘긴 2023년. 서울과 6개 광역시에 살던 20대 임금근로자를 두 시기로 나눠 살펴봤다.','We compared wage earners in their twenties in Seoul and six other cities in 1998 and 2023.')
 const options=series?L(['처분가능 50~150%','처분가능 75~200%','시장 50~150%'],['Disposable 50–150%','Disposable 75–200%','Market 50–150%']):L(['두 조사 모두 응답','면접 간격 11~13개월'],['All valid pairs','11–13 months apart'])
 const note=series?L('가계금융복지조사 · 소득 귀속연도 기준. 가구원 수를 고려한 소득을 각 연도 중위값과 비교했다.','Survey of Household Finances and Living Conditions · Income year. Household income adjusted for size, relative to each year’s median.'):L('한국노동패널 별도 표본 · 두 조사 시점의 주된 일자리 비교. 이듬해 종단가중치 적용.','Separate KLIPS samples · Main jobs at two interviews. Weighted with second-year longitudinal weights.')
 const caption=series?L('소득 구간 선택 · 해당 소득 중위값 대비','Select an income band relative to its median'):L('면접 간격 선택','Select interview interval')
 host.innerHTML='<div class="plate ctx12 '+id+'"><article><div class="slug">'+(series?'2011 — 2025　 /　 '+L('전국','KOREA'):'1998　 /　 2023　'+L('두 시기의 20대','TWO COHORTS'))+'</div>'+
  '<h2>'+title+'</h2><p class="lead">'+lead+'</p><div class="switches" role="group" aria-label="'+caption+'">'+options.map((v,i)=>'<button type="button" data-option="'+i+'">'+v+'</button>').join('')+'</div>'+
  '<div class="aside"></div></article><div class="ctx-chart"></div>'+
  '<div class="footnote"><span>'+note+'</span><a target="_blank" rel="noopener" href="context12.html'+(en?'?lang=en':'')+'#'+(series?'income':'youth')+'">'+L('원표와 해설 ↗','Data & notes ↗')+'</a></div></div>'
 const chart=$('.ctx-chart'),aside=$('.aside')
 const choices=[...$('.switches').children]
 let select
 if(series){
  const years=income.years,last=years.length-1
  const x=i=>100*i/last,y=n=>100*(66-n)/20
  chart.innerHTML='<div class="ctx-title"></div><div class="ctx-reading" aria-live="polite" aria-atomic="true"></div>'+
   '<div class="ctx-field">'+[50,55,60,65].map(n=>'<div class="ctx-grid" style="top:'+y(n)+'%"><span>'+n+'%</span></div>').join('')+
   '<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" fill="none" vector-effect="non-scaling-stroke"/></svg>'+
   '<div class="ctx-dots" aria-hidden="true"></div><input type="range" min="2011" max="2025" value="2025" aria-label="'+L('소득 연도','Income year')+'"></div>'+
   '<div class="ctx-axis">'+[2011,2015,2020,2025].map(v=>'<span style="left:'+x(v-2011)+'%">'+v+'</span>').join('')+'</div><div class="ctx-change"></div>'
  const slider=$('input'),dots=$('.ctx-dots')
  let values,commentary,change
  function read(){
   const i=+slider.value-years[0]
   const tracing=values===income.disposable50&&i<last
   aside.textContent=tracing?L('가구원 수에 맞춰 계산한 처분가능소득이 그해 중위값의 50%를 넘고 150% 이하인 사람을 셌다.','We counted people above 50% and up to 150% of that year’s median disposable income, adjusted for household size.'):commentary
   $('.ctx-change').innerHTML=tracing?'<span>'+L('2011년 첫 관측','Starting share in 2011')+'</span><b>'+pct(values[0])+'</b>':change
   for(const [k,node] of [...dots.children].entries())node.classList.toggle('picked',k===i)
   slider.setAttribute('aria-valuetext',years[i]+L('년 ',', ')+pct(values[i]))
   $('.ctx-reading').innerHTML='<span>'+years[i]+L('년','')+'</span><b>'+pct(values[i])+'</b><small>'+L('선을 따라 연도를 골라 보세요.','Move along the line to pick a year.')+'</small>'
  }
  slider.oninput=read
  select=k=>{
   values=income[['disposable50','disposable75','market50'][k]]
   const band=k===1?'75–200%':'50–150%'
   $('.ctx-title').textContent=en?'Population at '+band+' of median '+(k===2?'market':'disposable')+' income':(k===2?'시장소득':'처분가능소득')+' 중위값의 '+band+' 구간 인구 비중'
   const path=$('path')
   path.setAttribute('d',values.map((v,i)=>(i?'L':'M')+x(i)+' '+y(v)).join(' '))
   dots.innerHTML=values.map((v,i)=>'<i style="left:'+x(i)+'%;top:'+y(v)+'%"></i>').join('')
   const diff=values[last]-values[last-1]
   change='<span>2024　'+pct(values[last-1])+'　→　2025　'+pct(values[last])+'</span><b>'+(diff>0?'+':'')+diff.toFixed(1)+L('%p',' pp')+'</b>'
   commentary=[
    L('2011년 55.1%에서 2025년 63.3%로 늘었다. 이 기간에 같은 사람이 줄곧 이 구간에 있었는지는 알 수 없다.','The share rose from 55.1% in 2011 to 63.3% in 2025. These totals cannot tell us who stayed in the band.'),
    L('경계를 옮기면 마지막 한 해의 방향이 바뀐다. 이 구간의 인구 비중은 0.3%포인트 줄었다.','Move the boundaries and the last year changes direction. This share fell 0.3 percentage points.'),
    L('공적이전소득과 공적이전지출을 반영하기 전의 시장소득으로 보면, 마지막 두 해의 비중은 같았다.','Before public transfers and taxes, the share was the same in the last two years.')
   ][k]
   read()
  }
 }else{
  chart.innerHTML='<div class="ctx-title">'+L('두 조사에서 주된 일자리가 같았던 비율','Share reporting the same main job at both interviews')+'</div>'+
   '<div class="ctx-cohorts" aria-live="polite" aria-atomic="true">'+Object.keys(youth).map(pair=>{
    const [from,to]=pair.split('-')
    return '<div class="ctx-cohort"><div><span>'+from+' → '+to+'</span><strong></strong></div><div class="ctx-track" aria-hidden="true"><i></i></div><small></small></div>'
   }).join('')+'</div><div class="ctx-warning">'+L('첫 직장을 구하는 중인 청년은 이 비교에 들지 않는다.','This comparison leaves out young people still looking for their first job.')+'</div>'
  select=k=>{
   const rows=[...host.querySelectorAll('.ctx-cohort')]
   Object.values(youth).forEach((pair,i)=>{
    const row=rows[i],cell=pair[k?'months_11_to_13':'all_valid'],value=cell.same_main_job_weighted_pct
    row.querySelector('strong').textContent=pct(value)
    row.querySelector('i').style.width=value+'%'
    row.querySelector('small').textContent=L('분석 대상 '+cell.n+'명　·　같은 일자리 '+cell.same_main_job_n+'명 (비가중)',cell.same_main_job_n+' of '+cell.n+' in the same job (unweighted counts)')
   })
   aside.textContent=k?L('면접 간격을 좁혀도 최근 표본의 비율이 높다. 일터를 옮긴 이유나 그곳에서 느낀 안정감은 이 숫자에 담기지 않는다.','The later sample still has the higher share. We cannot tell why someone moved jobs or how secure they felt.'):L('다시 응답한 비율은 각각 78.8%, 95.3%였다. 면접월을 아는 경우 조사 간격은 평균 14.4개월과 11.2개월이었다.','Reinterview rates were 78.8% and 95.3%. Where known, interview months were 14.4 and 11.2 months apart on average.')
  }
 }
 function draw(i){
  choices.forEach((button,k)=>button.setAttribute('aria-pressed',i===k))
  select(i)
 }
 choices.forEach((button,k)=>button.onclick=()=>draw(k))
 draw(0)
}
})()
