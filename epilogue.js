// The three distributions are separate cross-tabs. No individual linkage or interpolation.
(()=>{
'use strict'
window.buildDistribution=(host,en)=>{
 const data=window.epilogueData,L=(ko,eng)=>en?eng:ko
 const sum=a=>a.reduce((s,x)=>s+x,0)
 const labels=L(['하위','가운데','상위'],['Lower','Middle','Upper'])
 const modes=[
  {year:1998,tab:L('1998 월급','1998 pay'),bands:L(['70만~80만 원 미만','80만~90만 원 미만','90만~100만 원'],['₩700k to <800k','₩800k to <900k','₩900k to 1m']),matrix:data.years[1998].counts},
  {year:2024,tab:L('2024 월급','2024 pay'),bands:L(['300만 원 미만','300만~400만 원 미만','400만 원 이상'],['Under ₩3m','₩3m to <4m','₩4m or more']),matrix:data.years[2024].counts},
  {year:2024,tab:L('2024 일자리','2024 work'),bands:L(['임금근로','비임금근로','미취업'],['Wage earner','Non-wage work','Not working']),matrix:data.status}
 ]
 const unit=n=>n+L('명','')
 const shapes=[
  '<circle cx="6" cy="6" r="4.25"/>',
  '<rect x="2.2" y="2.2" width="7.6" height="7.6"/>',
  '<path d="M6 .8 11.2 6 6 11.2 .8 6Z"/>'
 ]
 const symbol=(i,pos='')=>'<g class="mark'+i+'" '+pos+'>'+shapes[i]+'</g>'
 host.innerHTML='<div class="ep-spread"><article><div class="ep-kicker">EPILOGUE　 /　 1998 — 2024</div><h2></h2><p class="ep-lead"></p>'+
  '<div class="ep-modes" role="group" aria-label="'+L('비교 항목','Compare')+'">'+modes.map(m=>'<button>'+m.tab+'</button>').join('')+'</div>'+
  '<small class="ep-hint">'+L('한 열을 눌러 세 집단이 몇 명씩 있는지 보세요.','Choose a column to see who is in it.')+'</small></article>'+
  '<div class="ep-plot"><div class="ep-scale"></div><div class="ep-bars" role="group"></div><div class="ep-split" aria-live="polite" aria-atomic="true"></div></div>'+
  '<div class="ep-notes"><span>'+L('도형 하나는 응답자 한 명. 가중치 없이 셌다. 금액은 당시 월임금이다.','One mark per respondent. Unweighted counts. Pay is monthly, in current won.')+'</span><a href="epilogue.html" target="_blank" rel="noopener">'+L('한국노동패널 · 검산 ↗','KLIPS · Tables ↗')+'</a></div></div>'
 const $=s=>host.querySelector(s)
 const buttons=[...host.querySelectorAll('.ep-modes button')]
 function draw(i){
   const {year,matrix,bands}=modes[i],totals=bands.map((_,j)=>sum(matrix.map(row=>row[j])))
   const n=sum(totals),jobs=i===2
   $('h2').innerHTML=jobs?L('월급을 세면 <br>누가 빠질까.','Who is missing <br>from the pay figures?'):L('월급이 비슷하면 <br>살림도 비슷할까.','Similar pay, <br>similar means?')
   $('.ep-lead').textContent=[
    L('1998년, 월급이 70만~100만 원이던 247명이다. 도형의 모양과 색은 26년 뒤 가구 순자산으로 나눈 세 집단을 뜻한다.','In 1998, 247 people earned ₩700,000 to ₩1 million a month. The colors show their household wealth 26 years later.'),
    L('2024년 월급이 400만 원 이상인 53명 중 가구 주요 순자산 하위 집단은 13명, 가운데는 25명, 상위는 15명이었다.','Of the 53 earning at least ₩4 million a month in 2024, 13 were in the lower household wealth group, 25 in the middle and 15 in the upper group.'),
    L('247명 중 47명은 월급을 받지 않고 일했고, 46명은 조사 당시 일자리가 없었다. 이 93명의 소득이 0원이라는 뜻은 아니다.','Of 247 people, 47 were in non-wage work and 46 were not working at the interview. They could still have other income.')
   ][i]
   buttons.forEach((b,k)=>b.setAttribute('aria-pressed',k===i))
   const scale=$('.ep-scale'),bars=$('.ep-bars'),split=$('.ep-split')
   scale.innerHTML='<span>'+year+L('년　'+(jobs?'취업 상태':'주된 일자리 월임금'),jobs?'　Employment':'　Monthly pay at main job')+'</span><span>'+L('전체 ','Total ')+unit(n)+'</span>'
   bars.setAttribute('aria-label',scale.textContent)
   const cols=jobs?10:8
   const maxrows=Math.ceil(Math.max(...totals)/cols)
   bars.innerHTML=bands.map((band,j)=>{
     let slot=0
     const points=matrix.map((row,k)=>Array.from({length:row[j]},()=>{
      const x=slot%cols,y=maxrows-1-Math.floor(slot/cols);slot++
      return symbol(k,'transform="translate('+x*12+' '+y*12+')"')
     }).join('')).join('')
     return '<button type="button"><span class="ep-marks"><svg viewBox="0 0 '+cols*12+' '+maxrows*12+'" preserveAspectRatio="xMidYMax meet" aria-hidden="true">'+points+'</svg></span><span class="ep-value">'+totals[j]+'<small>'+L('명','')+'</small></span><span class="ep-band">'+band+'</span></button>'
   }).join('')
   const select=j=>{
    const current=matrix.map(a=>a[j])
    ;[...bars.children].forEach((b,k)=>b.setAttribute('aria-pressed',k===j))
    split.innerHTML='<div><span>'+bands[j]+'　·　'+unit(totals[j])+L('의 구성','')+'</span><small>'+L('2024년 가구 주요 순자산 기준','2024 household net wealth')+'</small></div><ul>'+
    current.map((v,k)=>'<li><svg aria-hidden="true" viewBox="0 0 12 12">'+symbol(k)+'</svg>'+labels[k]+' <b>'+unit(v)+'</b></li>').join('')+'</ul>'
   }
   ;[...bars.children].forEach((b,k)=>b.onclick=()=>select(k))
   select(jobs?1:2)
 }
 buttons.forEach((b,k)=>b.onclick=()=>draw(k))
 draw(1)
}

// Keep the photograph in place through the seven positions, including reverse scroll.
window.makeCoda=(rail,next)=>{
 const panel=document.createElement('div')
 panel.id='afterword';panel.hidden=true
 rail.append(panel)
 const lines=[
  ['1998년은 끝났는가','Did 1998 ever end?'],
  ['선영은 밥상에서, 준호는 수화기 너머로<br>부모님께 첫 월급 소식을 전했다.','Sun-young told her parents over dinner.<br>Jun-ho called his. They had been paid for the first time.'],
  ['월급 봉투에는<br>한 달 일한 값이 적혀 있었다.','The envelope told them<br>what a month of work was worth.'],
  ['다음 달에도 같은 일터에 나갈 수 있을지,<br>다음 계약 때도 이 집에 살 수 있을지.','Would the job still be there next month?<br>Could they stay when the lease ran out?'],
  ['봉투에 적혀 있지 않은 일들이<br>두 사람의 스물여섯 해를 채웠다.','What the envelope left out<br>filled the next twenty-six years.'],
  ['<span>한 세대 전, 월급을 받으면 내일을 계획할 수 있었을까.</span><span>오늘 첫 월급을 받은 청년은 어떤 미래를 그릴 수 있을까.</span>','<span>A generation ago, could you plan a future on a paycheck?</span><span>What plans can you make with your first paycheck today?</span>']
 ]
 const timing=[3450,6950,6950,7350,6650,15500]
 const audio=new Audio()
 audio.preload='none'
 let i=-1,en=false,sound=false,auto=false,timer=0,wasSound=false
 const L=(ko,eng)=>en?eng:ko
 panel.innerHTML='<div class="last-light" aria-hidden="true"></div><div class="ep-still" aria-live="polite" aria-atomic="true"></div><div class="ep-actions"><span></span><button type="button" class="ep-play"></button><a class="ep-text" target="_blank" rel="noopener" href="story.html"></a></div>'
 const one=s=>panel.querySelector(s),still=one('.ep-still'),play=one('.ep-play')
 function label(){
  play.hidden=i===lines.length
  play.textContent=auto?L('Ⅱ　잠시 멈춤','Ⅱ　Pause'):L('▷　자동으로 넘기기','▷　Play ending')
  play.setAttribute('aria-pressed',auto)
 }
 function stop(){clearTimeout(timer);auto=false;label()}
 function arm(){
  clearTimeout(timer)
  if(i>=lines.length){stop();return}
  label()
  if(auto)timer=setTimeout(()=>{if(!document.hidden&&auto)next()},timing[i])
 }
 play.onclick=()=>{if(auto)stop();else{auto=true;arm()}}
 function mute(on){
  sound=on
  if(!on||i<0||document.hidden){audio.pause();wasSound=false;return}
  if(!audio.src)audio.src='media/window-tone.m4a'
  if(!wasSound){wasSound=true;audio.play().catch(()=>{wasSound=false})}
 }
 function show(k,english,enabled){
  const entering=i<0
  i=k;en=english;panel.hidden=false
  if(entering)one('.last-light').style.backgroundImage='url(media/afterward.png)'
  mute(enabled)
  const credit='<div class="ep-production"><div>A <a href="'+L('https://databrew.co.kr/','https://databrew.co.kr/en/')+'" target="_blank" rel="noopener">databrew</a> BREWMENTARY</div><small>AI-native Interactive Documentary</small>'+
   '<nav><a target="_blank" rel="noopener" href="methods.html">'+L('자료와 방법','Methods · KO')+' ↗</a><a target="_blank" rel="noopener" href="epilogue.html">'+L('에필로그 집계','End tables · KO')+' ↗</a><a target="_blank" rel="noopener" href="sources.html">'+L('기록 출처','Archive · KO')+' ↗</a></nav>'+
   '<button class="ep-replay">'+L('마지막 문장들 다시 보기','Replay the ending')+' ↺</button></div>'
  still.style.opacity=1
  still.innerHTML=!i?'<div class="ep-opening"><small>EPILOGUE</small><h2>'+lines[i][+en]+'</h2></div>':i===lines.length?credit:'<p class="'+(i===lines.length-1?'ep-question':'ep-line')+'">'+lines[i][+en]+'</p>'
  if(i===lines.length)one('.ep-replay').onclick=()=>{stop();location.hash='epilogue'}
  one('.ep-actions span').textContent=L('가상 장면 · AI 재현','AI reenactment')
  one('.ep-text').href='story.html'+(en?'?lang=en':'')
  one('.ep-text').textContent=L('이야기 전문 ↗','Read the story ↗')
  arm()
 }
 function fade(distance){
  if(i<0)return
  still.style.opacity=matchMedia('(prefers-reduced-motion: reduce)').matches?1:Math.max(0,Math.min(1,(.4-Math.abs(distance-i))/.32))
 }
 function hide(){
  if(i<0)return
  i=-1;panel.hidden=true;stop();mute(false);audio.currentTime=0
 }
 const suspend=()=>{stop();mute(false)}
 document.addEventListener('visibilitychange',()=>{if(document.hidden)suspend()})
 return {show,hide,fade,mute,stop,suspend}
}
})()
