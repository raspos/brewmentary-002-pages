// The income series and the two interview pairs have separate denominators.
(()=>{
'use strict'
const {income,youth}=window.contextData12
const pct=v=>v.toFixed(1)+'%'
window.buildContext12=(host,id,en)=>{
 const L=(a,b)=>en?b:a,$=s=>host.querySelector(s)
 const series=id==='middle'
 const title=series?L('중산층은 줄었을까','Has the middle class shrunk?'):L('1998년과 2024년의 청년','Young workers in 1998 and 2024')
 const lead=series?L('247명의 자산 순위와 별도로 전국의 소득분포 변화를 살펴봤다.','We looked at changes in the national income distribution separately from the wealth rankings of the 247 people.'):L('외환위기 당시 청년과 최근 청년의 일자리 유지율을 비교했다. 서울과 6개 광역시에 거주하는 20대 임금근로자가 분석 대상이다.','We compared job retention during the Asian financial crisis and in recent years among wage earners in their twenties in Seoul and six other metropolitan cities.')
 const options=series?L(['처분가능 50~150%','처분가능 75~200%','시장 50~150%'],['Disposable 50–150%','Disposable 75–200%','Market 50–150%']):L(['두 조사 모두 응답','조사 간격 11~13개월'],['All valid pairs','11–13 months apart'])
 const note=series?L('가계금융복지조사 · 소득 귀속연도 · 균등화 처분가능소득 기준','Survey of Household Finances and Living Conditions · Income year · Equivalised disposable income'):L('한국노동패널 · 첫해 취업하지 않은 청년은 비교 대상에서 제외','KLIPS · Excludes young people who were not employed in the first year')
 const caption=series?L('소득 구간 선택 · 해당 소득 중위값 대비','Select an income band relative to its median'):L('면접 간격 선택','Select interview interval')
 host.innerHTML='<div class="plate ctx12 '+id+'"><article><div class="slug">'+(series?'2011 — 2025　 /　 '+L('전국','KOREA'):'1998 — 2024　 /　 '+L('두 시기의 20대','TWO COHORTS'))+'</div>'+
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
   const band=k===1?L('75~200%','75–200%'):L('50~150%','50–150%')
   $('.ctx-title').textContent=L((k===2?'중위 시장소득 ':'중위소득 ')+band+' 구간 인구 비중','Share at '+band+' of median '+(k===2?'market':'disposable')+' income')
   $('.footnote span').textContent=k===2?L('가계금융복지조사 · 소득 귀속연도 · 균등화 시장소득 기준','Survey of Household Finances and Living Conditions · Income year · Equivalised market income'):note
   const path=$('path')
   path.setAttribute('d',values.map((v,i)=>(i?'L':'M')+x(i)+' '+y(v)).join(' '))
   dots.innerHTML=values.map((v,i)=>'<i style="left:'+x(i)+'%;top:'+y(v)+'%"></i>').join('')
   const diff=values[last]-values[last-1]
   change='<span>2024　'+pct(values[last-1])+'　→　2025　'+pct(values[last])+'</span><b>'+(diff>0?'+':'')+diff.toFixed(1)+L('%p',' pp')+'</b>'
   const definition=L('중산층의 규모는 어떤 소득 기준을 적용하느냐에 따라 다르게 나타난다.','The size of the middle class depends on where we draw the income boundaries.')
   commentary=[
    L('2011년 '+pct(values[0])+' · ','2011 · '+pct(values[0])+' · ')+definition,
    definition,
    L('공적이전소득과 공적이전지출을 반영하기 전의 시장소득으로 보면, 마지막 두 해의 비중은 같았다.','Before public transfers and taxes, the share was the same in the last two years.')
   ][k]
   read()
  }
 }else{
  chart.innerHTML='<div class="ctx-title">'+L('이듬해에도 주된 일자리가 같았던 비율','Share in the same main job the following year')+'</div>'+
   '<div class="ctx-cohorts" aria-live="polite" aria-atomic="true">'+Object.keys(youth).map(pair=>{
    const [from,to]=pair.split('-')
    return '<div class="ctx-cohort"><div><span>'+from+' → '+to+'</span><strong></strong></div><div class="ctx-track" aria-hidden="true"><i></i></div><small></small></div>'
   }).join('')+'</div><div class="ctx-warning"></div>'
  select=k=>{
   const rows=[...host.querySelectorAll('.ctx-cohort')]
   Object.values(youth).forEach((pair,i)=>{
    const row=rows[i],cell=pair[k?'months_11_to_13':'all_valid'],value=cell.same_main_job_weighted_pct
    row.querySelector('strong').textContent=pct(value)
    row.querySelector('i').style.width=value+'%'
    row.querySelector('small').textContent=L('분석 대상 '+cell.n+'명　·　같은 일자리 '+cell.same_main_job_n+'명 (비가중)',cell.same_main_job_n+' of '+cell.n+' in the same job (unweighted counts)')
   })
   $('.ctx-warning').textContent=k?L('조사 간격을 11~13개월로 제한한 경우 · 이듬해 종단가중치 적용','Interviews 11–13 months apart · Second-year longitudinal weights'):L('비교 기간별 일자리 유지율 · 이듬해 종단가중치 적용','Job retention by period · Second-year longitudinal weights')
   aside.textContent=k?L('조사 간격을 비슷하게 설정해도 최근 청년의 일자리 유지율이 더 높았다.','Even with similar interview intervals, the later group had a higher job retention rate.'):L('조사 간격을 11~13개월로 제한한 경우도 비교할 수 있다.','Compare the rates for interviews held 11 to 13 months apart.')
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
