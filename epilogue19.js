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
  {year:2024,tab:L('2024 일자리','2024 work'),bands:L(['임금근로자','비임금근로자','미취업자'],['Wage earner','Non-wage work','Not working']),matrix:data.status}
 ]
 const unit=n=>n+L('명','')
 const shapes=[
  '<circle cx="6" cy="6" r="4.25"/>',
  '<rect x="2.2" y="2.2" width="7.6" height="7.6"/>',
  '<path d="M6 .8 11.2 6 6 11.2 .8 6Z"/>'
 ]
 const symbol=(i,pos='')=>'<g class="mark'+i+'" '+pos+'>'+shapes[i]+'</g>'
 host.innerHTML='<div class="ep-spread"><article><div class="ep-kicker">2024　 /　 06</div><h2></h2><p class="ep-lead"></p>'+
  '<div class="ep-modes" role="group" aria-label="'+L('비교 항목','Compare')+'">'+modes.map(m=>'<button>'+m.tab+'</button>').join('')+'</div>'+
  '<small class="ep-hint">'+L('한 열을 눌러 세 집단이 몇 명씩 있는지 보세요.','Choose a column to see who is in it.')+'</small></article>'+
  '<div class="ep-plot"><div class="ep-scale"></div><div class="ep-bars" role="group"></div><div class="ep-split" aria-live="polite" aria-atomic="true"></div></div>'+
  '<div class="ep-notes"><span>'+L('도형 하나는 응답자 한 명. 가중치 없이 셌다. 금액은 당시 월임금이다.','One mark per respondent. Unweighted counts. Pay is monthly, in current won.')+'</span><a href="epilogue.html" target="_blank" rel="noopener">'+L('한국노동패널 · 검산 ↗','KLIPS · Tables ↗')+'</a></div></div>'
 const $=s=>host.querySelector(s)
 const buttons=[...host.querySelectorAll('.ep-modes button')]
 function draw(i){
   const {year,matrix,bands}=modes[i],totals=bands.map((_,j)=>sum(matrix.map(row=>row[j])))
   const n=sum(totals),jobs=i===2
   $('h2').textContent=L('월급과 경제적 위치','Pay and economic position')
   $('.ep-lead').textContent=[
    L('1998년 월급 분포','Monthly pay in 1998'),
    L('월 400만 원 이상을 번 53명은 세 자산 집단에 걸쳐 있었다. 이 표본은 세대 전체를 대표하지 않는다.','The 53 earning at least ₩4 million a month spanned all three wealth groups. This sample does not represent a generation.'),
    L('2024년 취업 상태','Employment in 2024')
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

// One clock for the regular autoplay and the replay limited to the closing lines.
window.endingDurations=[7000,12000]
window.makeCoda=(rail,next)=>{
 const panel=document.createElement('div')
 panel.id='afterword';panel.hidden=true
 rail.append(panel)
 const lines=[["",""],
 [
  "<span>오늘의 청년들은 </span><span>26년 뒤 어떤 삶을 살고 있을까.</span>",
  "<span>What will life be like for today’s young people </span><span>twenty-six years from now?</span>"
 ]
]
 const timing=window.endingDurations
 const audio=new Audio()
 audio.preload='none'
 let i=-1,en=false,sound=false,auto=false,timer=0,wasSound=false
 const L=(ko,eng)=>en?eng:ko
 panel.innerHTML='<div class="last-light" aria-hidden="true"></div><div class="ep-still" aria-live="polite" aria-atomic="true"></div><div class="ep-actions"><button type="button" class="ep-play"></button><a class="ep-text" target="_blank" rel="noopener" href="story.html"></a></div>'
 const one=s=>panel.querySelector(s),still=one('.ep-still'),play=one('.ep-play')
 const light=one('.last-light')
 let memory=null,prepared=null
 function prime(withTone=false){
  if(withTone&&!audio.src){
   audio.preload='auto'
   audio.src='media/window-tone.m4a'
   audio.load()
  }
  if(prepared||memory)return
  prepared=document.createElement('video')
  prepared.playsInline=true;prepared.muted=true;prepared.defaultMuted=true
  prepared.preload='auto'
  const base='media/beat-10'+(matchMedia('(max-aspect-ratio: 4/5)').matches?'-m':'')
  prepared.poster=base+'.webp'
  prepared.src=base+'.mp4'
  prepared.load()
  // Keep the still in register while the first frame is decoded.
  prepared.addEventListener('error',()=>{if(memory?.error)memory.style.visibility='hidden'})
 }
 const pause=()=>memory?.pause()
 const resume=()=>{
  if(i!==0||!memory||memory.ended||document.hidden)return
  const current=memory
  current.play().catch(()=>{if(memory===current)panel.classList.remove('news-first')})
 }
 function backdrop(k){
  // A source change on the same element flashes dark. Let the outgoing
  // photograph or last video frame dissolve over the next photograph.
  const shot=k<0||k===6?'':k===0?'beat-10'+(matchMedia('(max-aspect-ratio: 4/5)').matches?'-m':'')+'.webp':'seoul16.webp'
  const changed=panel.dataset.frame!==shot
  const mix=shot&&panel.dataset.frame&&!matchMedia('(prefers-reduced-motion: reduce)').matches
  let old
  if(k!==0&&memory){
   pause()
   old=memory
   memory=null
   panel.classList.remove('news-first')
  }else if(mix&&changed){
   old=light.cloneNode(false)
   light.append(old)
  }
  if(changed){
   panel.dataset.frame=shot
   light.style.backgroundImage=shot?'url(media/'+shot+')':'none'
  }
  if(old){
   if(mix){
    old.className='past-frame'
    old.animate([{opacity:1},{opacity:0}],{duration:1050,easing:'ease-in-out',fill:'forwards'}).onfinish=()=>old.remove()
   }else old.remove()
  }
  panel.dataset.line=k
  if(k===0&&!memory){
   prime()
   memory=prepared;prepared=null
   light.append(memory)
   if(memory.error)memory.style.visibility='hidden'
   else resume()
  }
 }
 function label(){
  play.hidden=i===lines.length
  play.textContent=auto?L('Ⅱ　잠시 멈춤','Ⅱ　Pause'):L('▷　엔딩 재생','▷　Play ending')
  play.setAttribute('aria-pressed',auto)
 }
 function stop(){clearTimeout(timer);auto=false;label()}
 function arm(){
  clearTimeout(timer)
  if(i>=lines.length){stop();return}
  label()
  if(auto)timer=setTimeout(()=>{if(!document.hidden&&auto)next()},timing[i])
 }
 play.onclick=()=>{if(auto){stop();pause()}else{auto=true;resume();arm()}}
 function mute(on){
  sound=on
  if(!on||i<0||document.hidden){audio.pause();wasSound=false;return}
  if(!audio.src)audio.src='media/window-tone.m4a'
  if(!wasSound){wasSound=true;audio.play().catch(()=>{wasSound=false})}
 }
 function show(k,english,enabled){
  i=k;en=english;panel.hidden=false
  backdrop([0,5,6][k])
  mute(enabled)
  const credit='<div class="ep-production"><div>A <a href="'+L('https://databrew.co.kr/','https://databrew.co.kr/en/')+'" target="_blank" rel="noopener">databrew</a> BREWMENTARY</div><small>AI-native Interactive Documentary</small>'+
   '<nav><a href="methods.html" target="_blank" rel="noopener">'+L('자료와 방법','Methods')+'</a><a href="sources.html" target="_blank" rel="noopener">'+L('보도 출처','News sources')+'</a><a href="cast.html" target="_blank" rel="noopener">'+L('제작 노트','Production notes')+'</a></nav>'+
   '<button class="ep-replay">'+L('엔딩 다시 보기','Replay the ending')+' ↺</button></div>'
  still.style.opacity=1
  still.innerHTML=!i?'':i===lines.length?credit:'<p class="ep-question">'+lines[i][+en]+'</p>'
  if(i===lines.length)one('.ep-replay').onclick=()=>{stop();location.hash='epilogue'}
  one('.ep-text').href='story.html'+(en?'?lang=en':'')
  one('.ep-text').textContent=L('감독판 원고 ↗','Read transcript ↗')
  arm()
 }
 function fade(distance){
  if(i<0)return
  still.style.opacity=matchMedia('(prefers-reduced-motion: reduce)').matches?1:Math.max(0,Math.min(1,(.4-Math.abs(distance-i))/.32))
 }
 function hide(){
  if(i<0)return
  backdrop(-1);i=-1;panel.hidden=true;stop();mute(false);audio.currentTime=0
 }
 const suspend=()=>{stop();pause();mute(false)}
 document.addEventListener('visibilitychange',()=>{if(document.hidden)suspend()})
 return {show,hide,fade,mute,stop,suspend,resume,pause,prime}
}
})()
