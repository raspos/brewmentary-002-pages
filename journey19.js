(()=>{
'use strict'
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)]
const rail=$('#rail'),video=$('video'),movie=$('#theatre'),seek=$('#seek'),menu=$('#menu')
const q=new URLSearchParams(location.search),reduced=matchMedia('(prefers-reduced-motion: reduce)')
let en=q.get('lang')==='en',sound=false,cc=en,current=-1,cleanup=null,gesture=false,fromSeek=false,userPaused=false,token=0
const L=(k,e)=>en?e:k,clock=s=>Math.floor(s/60)+':'+('0'+Math.floor(s%60)).slice(-2)
const names=[['프롤로그','Prologue'],['비슷한 월급','Similar pay'],['일자리의 변화','Changing jobs'],['집이라는 변수','A place to live'],['월급과 자산','Pay and wealth'],['26년 후','Twenty-six years later'],['한국의 중산층','Middle income in Korea'],['에필로그','Epilogue']]
const durations=[49,29,7,22,13,38,19,16,7,30,7,6]
// Chapter, stable hash, Korean, English, optional independent film reel.
const list=[
 [0,"cover","끝나지 않은 1998년","The Year That Never Ended"],
 [0,"news","1997년, 그날의 뉴스","The news that night",0],
 [0,"dateline","외환위기의 시작","The crisis begins"],
 [0,"people","2,697명에서 247명까지","From 2,697 to 247"],
 [1,"payday","첫 월급날","First payday",1],
 [1,"wages","비슷한 월급","Similar pay"],
 [1,"windows","1998년의 주거와 자산","Housing and wealth in 1998"],
 [2,"card","2003년, 두 일터","At work in 2003",3],
 [2,"press03","카드사의 위기","A lender in trouble"],
 [2,"shock","2008년, 퇴근길","The ride home in 2008",4],
 [2,"press08","2008년 글로벌 금융위기","The 2008 global financial crisis"],
 [2,"jobs","두 위기 무렵의 일자리","Jobs in two crisis years"],
 [2,"earn","10년간 월급의 변화","Ten years of pay"],
 [3,"curtain","2016년, 두 사람의 집","Two homes in 2016",6],
 [3,"owners","11년 뒤의 주거 형태","Housing eleven years later"],
 [3,"space","2019년의 주거와 자산","Housing and wealth in 2019"],
 [4,"empty","2020년, 코로나19","2020 and COVID-19",7],
 [4,"press20","2020년 2월의 뉴스","News from February 2020"],
 [4,"pandemic","2019~2021년 일자리 유지율","Job retention, 2019–21"],
 [4,"press21","서울의 전셋값","Jeonse deposits in Seoul"],
 [4,"books","2022년, 두 사람의 장부","The household books in 2022",11],
 [4,"change","월급과 자산, 3년의 변화","Pay and wealth over three years"],
 [5,"morning","2024년","2024",9],
 [5,"portraits","두 사람의 26년","Twenty-six years together"],
 [5,"paths","247명의 26년","Twenty-six years, 247 people"],
 [5,"samepay","같은 월급, 다른 자산","Same pay, different wealth"],
 [6,"middle","소득으로 본 중산층","Who is middle income?"],
 [6,"wealth","소득은 가운데, 자산은 어디에","Where do their assets place them?"],
 [6,"stay","1년 뒤의 소득 순위","Where people ranked a year later"],
 [6,"youth","1998년과 2024년의 청년","Young workers in 1998 and 2024"],
 [7,"epilogue","두 사람의 현재","At the window today"],
 [7,"tomorrow","26년 뒤","Twenty-six years from now"],
 [7,"credits","크레딧","Credits"]
]
// Resolve every former deep link to its context in the shorter edition.
const previous={"paybook":"people","keys":"windows","desk":"jobs","busstop":"jobs","home":"curtain","contract":"space","neighbours":"owners","commute":"pandemic","market":"press21","deposit":"press21","faces":"epilogue","crowd":"samepay","return":"people","call":"epilogue","month":"epilogue","nextmonth":"epilogue","unwritten":"tomorrow","overlap":"samepay"}
function sceneIndex(){
 const id=location.hash.slice(1)
 return list.findIndex(r=>r[1]===(Object.hasOwn(previous,id)?previous[id]:id))
}
const cut=i=>window.storyCuts.find(list[i]?.[1])
const codaAt=list.findIndex(r=>r[1]==='epilogue')
let coda
const film=i=>Number.isInteger(list[i]?.[4]),label=i=>list[i][en?3:2],number=n=>('0'+n).slice(-2)
const arrow='<svg viewBox="0 0 26 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M2 12h21m-8-8 8 8-8 8"/></svg>'
const triangle='<svg viewBox="0 0 24 24" fill="currentColor"><path d="M6 3 21 12 6 21Z"/></svg>'
const pause='<svg viewBox="0 0 24 24" fill="currentColor"><path d="M6 4h4v16H6zm8 0h4v16h-4z"/></svg>'
const accessible=(elem,str)=>{elem.setAttribute('aria-label',str);elem.title=str}

// The same rail drives manual reading and the timed cut. Only the current beat
// owns a clock. A single paused video prepares the next reel between scenes.
let continuous=false,ticker=0,controlsTimer=0,remaining=0,deadline=0,release=null
const auto=$('#auto'),score=window.makeSoundtrack13(video)
const corner=window.presentation15(video,$('.reel-credit'))
let audioHeld=false
function syncScore(){
 const held=audioHeld||userPaused||document.hidden
 score.sync(list[current]?.[1],list[current]?.[4]??-1,sound,held,menu.open)
 if(current>=codaAt)coda.mute(sound&&!held&&!menu.open&&current<list.length-1)
}
const version=()=>location.protocol==='file:'?'':'?v=16'
const reel=idx=>'media/beat-'+idx+(matchMedia('(max-aspect-ratio: 4/5)').matches?'-m':'')
// Leave a full reading beat at every change of measure. Never show a
// post-crisis comparison before the corresponding news in the next reel.
const linger={people:22,wages:12,windows:16,jobs:21,earn:15,owners:15,space:23,pandemic:15,change:18,portraits:11,paths:28,middle:26,wealth:19,stay:18,youth:16}
const measures={people:[1,2,3],jobs:[1],earn:[1,2],space:[0,3],owners:[1],pandemic:[1],change:[1],portraits:[1,2],paths:[2008,2016,2024,'own','net'],middle:[2,4,2025],youth:[1]}
const starts={earn:0,change:0,owners:0,portraits:0,paths:1998,middle:1}
function guide(host,id,step){
 if(id==='middle'&&step<5){host.querySelector('[data-size="'+step+'"]')?.click();return}
 if(id==='middle'&&step>2000){
  const slider=host.querySelector('.ctx-field input')
  if(slider){slider.value=step;slider.dispatchEvent(new Event('input',{bubbles:true}))}
  return
 }
 if(id==='space'){
  const term=host.querySelector('.s03-terms [data-term="'+step+'"]')
  if(term?.getAttribute('aria-pressed')==='false')term.click()
  return
 }
 if(id==='overlap'){host.querySelectorAll('.ep-modes button')[step]?.click();return}
 if(id==='paths'){
  if(typeof step==='string'){host.querySelector('.tr05-tabs [data-metric="'+step+'"]')?.click();return}
  const time=host.querySelector('.tr05-graph input')
  if(time){time.value=step;time.dispatchEvent(new Event('input',{bubbles:true}))}
  return
 }
 host.querySelector('.switches button[data-option="'+step+'"]')?.click()
}
let waiting=false,holding=false,idle=0,resumeAt=0,count=0
function autoLabel(){
 auto.setAttribute('aria-pressed',continuous)
 const desc=waiting?L('자동 재개 취소','Cancel automatic resume'):continuous?L('자동 재생 정지','Pause autoplay'):L('자동 재생','Autoplay')
 accessible(auto,desc)
 auto.innerHTML=(waiting||continuous?pause:triangle)+'<span>'+(waiting?L(count+'초 후 재생','Resumes in '+count+'s'):desc)+'</span>'
 auto.toggleAttribute('data-wait',waiting)
 if(waiting)auto.dataset.wait=String(count)
 auto.hidden=current<=0||current===list.length-1
 document.body.classList.toggle('continuous',continuous)
}
let pan=0,fadeLine=null,clearReading=null
function stopClock(save){
 cancelAnimationFrame(pan)
 clearReading?.();clearReading=null
 fadeLine?.cancel();fadeLine=null
 if(save&&ticker)remaining=Math.max(1600,deadline-performance.now())
 clearTimeout(ticker);ticker=0
 document.body.classList.remove('timed')
}
function setAuto(on){
 if(!on){stopClock(true);coda.pause()}
 continuous=on
 autoLabel()
 if(on){prime();coda.resume();armClock()}
}
function armClock(){
 stopClock(false)
 if(!continuous||film(current)&&!movie.classList.contains('still19')||!current||document.hidden||menu.open)return
 if(current>=list.length-1){setAuto(false);return}
 const i=current,id=list[i][1],host=rail.children[i].firstElementChild
 const reading=window.reading13.lengthFor(host,en)
 const duration=current>=codaAt?window.endingDurations[i-codaAt]:1000*(reading||((linger[id]||15)+(en&&['wealth','middle','stay','change','people','jobs'].includes(id)?3:0)))
 // Re-enter a chart from the expanded timeline at its selected survey year.
 const picked=id==='paths'&&host.querySelector('.tr05-graph input[data-picked="1"]')
 const elapsedSteps=picked?measures.paths.filter(y=>y<=+picked.value).length:0
 const ms=remaining||duration*(1-elapsedSteps/((measures[id]?.length||0)+1))
 remaining=0;deadline=performance.now()+ms
 document.body.style.setProperty('--hold',ms+'ms')
 // Restart the reading indicator even across two adjacent text scenes.
 void auto.offsetWidth
 document.body.classList.add('timed')
 if(!reduced.matches){
  if((reading||id==='windows')&&ms===duration)clearReading=window.reading13.stage(host,ms,en)
  if(i>=codaAt){
   const line=document.querySelector('.ep-still')
   fadeLine=line.animate([{opacity:1},{opacity:0}],{delay:Math.max(0,ms-490),duration:480,fill:'forwards',easing:'ease-in'})
  }else{
   // On a short screen a long last paragraph must get its own hold.
   const page=host.querySelector('.passage,.inkroom,.plate,.ep-spread')
   if(page&&page.scrollHeight-page.clientHeight>5){
    const start=performance.now(),y=page.scrollTop
    const lower=now=>{
     const t=Math.min(1,Math.max(0,((now-start)/ms-.48)/.27))
     page.scrollTop=y+Math.max(0,page.scrollHeight-page.clientHeight-y)*t*t*(3-2*t)
     if(t<1)pan=requestAnimationFrame(lower)
    }
    pan=requestAnimationFrame(lower)
   }
  }
 }
 const steps=measures[id]||[]
 const when=k=>window.reading13.at(id,k,duration,steps.length)
 if(!picked&&ms===duration&&id in starts)guide(host,id,starts[id])
 function advance(){
  if(!continuous||current!==i||document.hidden||menu.open)return
  const elapsed=duration-(deadline-performance.now())
  const next=steps.findIndex((_,k)=>when(k)>elapsed+40)
  if(next<0){ticker=setTimeout(()=>{if(current===i&&continuous&&!menu.open&&!document.hidden)go(i+1,true)},Math.max(10,deadline-performance.now()));return}
  ticker=setTimeout(()=>{
   if(continuous&&current===i&&!document.hidden&&!menu.open){
    window.reading13.switch(host,id,()=>guide(host,id,steps[next]),reduced.matches)
    advance()
   }
  },Math.max(1,when(next)-elapsed))
 }
 advance()
}
// Reader-driven exploration is a temporary hold. Navigation and an
// explicit pause cancel the countdown, even while a pointer is captured.
function cancelWait(){
 clearTimeout(idle);holding=false
 if(waiting){waiting=false;autoLabel()}
}
function manual(){
 cancelWait()
 if(continuous)setAuto(false)
}
function countdown(){
 // Count only time the reader can see, after the end of a gesture.
 clearTimeout(idle)
 if(!waiting)return
 if(holding||document.hidden||menu.open||reduced.matches){cancelWait();return}
 count=Math.max(0,Math.ceil((resumeAt-performance.now())/1000))
 if(!count){
  waiting=false
  setAuto(true)
  return
 }
 autoLabel()
 idle=setTimeout(countdown,Math.max(45,resumeAt-performance.now()-(count-1)*1000+10))
}
function explore(e){
 if(!e.isTrusted||(!continuous&&!waiting)||document.body.dataset.mode!=='graphic')return
 if(!e.target.closest('.stage.ready :is(button,input,canvas,[data-branch],[role=slider])'))return
 if(reduced.matches||e.target.closest('.inkroom,[data-run]')){manual();return}
 if(continuous){
  setAuto(false)
  waiting=true
  // Do not replace the reader's selection with the next scripted step immediately.
  remaining=Math.max(3500,remaining)
 }
 clearTimeout(idle)
 if(e.type==='pointerdown'){holding=true;count=4;autoLabel()}
 else if(!holding){resumeAt=performance.now()+4000;countdown()}
}
function releasePointer(){
 if(!holding)return
 holding=false;resumeAt=performance.now()+4000;countdown()
}
for(const type of ['pointerdown','click','input'])rail.addEventListener(type,explore,true)
for(const type of ['pointerup','pointercancel'])window.addEventListener(type,releasePointer,true)
function wake(){
 clearTimeout(controlsTimer);movie.classList.add('awake')
 controlsTimer=setTimeout(()=>movie.classList.remove('awake'),1750)
}
movie.addEventListener('pointermove',wake,{passive:true})
movie.addEventListener('pointerdown',wake,{passive:true})
auto.onclick=()=>{
 gesture=true
 if(waiting){cancelWait();return}
 audioHeld=continuous
 if(continuous){
  manual()
  if(film(current)){userPaused=true;video.pause();wake()}
 }else{
  if(current>=codaAt)coda.stop()
  setAuto(true)
  if(film(current)){userPaused=false;if(video.ended)go(current+1);else resume()}
 }
 syncScore()
}
for(const type of ['wheel','touchmove'])document.addEventListener(type,()=>{if(!menu.open)manual()},{passive:true,capture:true})
document.addEventListener('click',e=>{
 if(waiting&&e.target.closest('.stage.ready :is(button,canvas,[data-branch])'))return
 if(e.isTrusted&&e.target.closest('#next,#back,#menuitems,#progress,.stage.ready:not(:has(.plate,.s03,.tr05,.ep-spread)) button,.stage.ready a,.front-page,.ep-play,.ep-replay')&&!e.target.closest('#theatre,.cover-copy'))manual()
},true)
rail.addEventListener('input',e=>{
 if(e.isTrusted&&e.target.closest('.stage.ready .tr05-graph'))remaining=0
})
rail.addEventListener('click',e=>{
 if(e.isTrusted&&e.target.closest('.stage.ready .tr05-year button'))remaining=0
})
// Keep pointer control of a value until release, including a drag outside the chart.
function setReel(idx){
 const path=reel(idx)
 if(video.getAttribute('src')===path+'.mp4'+version(idx))return
 movie.dataset.framing=path.endsWith('-m')?'tall':'wide'
 video.poster=path+'.webp'+version(idx)
 video.preload=navigator.connection?.saveData?'metadata':'auto'
 video.src=path+'.mp4'+version(idx)
 video.load()
}
// Hold strong references to the next decoded images only. Prepare the next
// film on the same player as soon as it has released the outgoing frame.
let images=[],standby=null
function prime(){
 if(!movie.hidden||film(current)||current<0||navigator.connection?.saveData)return
 const next=list.findIndex((_,j)=>j>current&&film(j))
 if(next<0||(!continuous&&next!==current+1))return
 setReel(list[next][4])
}
function prepare(i){
 images=[]
 const next=i+1,key=list[next]?.[1]
 if(key==='space'||key==='owners')window.primeSpace03(true)
 else if(list[i][1]!=='space')window.primeSpace03(false)
 if(navigator.connection?.saveData)return
 const warm=src=>{
  if(!src)return
  const im=new Image();images.push(im);im.src=src;im.decode().catch(()=>{})
 }
 warm(window.editionSrc(key)||cut(next)?.art?.[0])
 if(key==='portraits')for(const name of ['sun','jun'])for(const y of [98,24])warm('media/match-'+name+y+'.webp')
 if(key==='epilogue'||key==='youth'&&continuous)coda.prime(sound)
 if(key==='epilogue'||key==='tomorrow')warm('media/seoul16.webp')
 if(key==='epilogue'||key==='youth'&&continuous)warm(reel(10)+'.webp')
 if(film(next))warm(reel(list[next][4])+'.webp'+version(list[next][4]))
 prime()
}
// Only the opening and the last reel have a baked-in dip to black.
// Bring in the next still under that dip, leaving sound and captions intact.
function underlay(id,left){
 if(!continuous||reduced.matches||left>.72||left<0||id!=='news'){
  if(left>.72)clearUnderlay()
  return
 }
 if(standby)return
 standby=document.createElement('div')
 standby.className='film-tail';standby.inert=true;standby.setAttribute('aria-hidden','true')
 const next=list[current+1][1]
 if(next==='dateline')window.buildPrint(standby,next,en,cut(current+1))
 else window.storyCuts.render(standby,next,en)
 video.after(standby)
}
function clearUnderlay(){standby?.remove();standby=null}
// Leave the preceding surface in place until the incoming one has developed.
function retire(old,prev,later){
 const dispose=cleanup
 cleanup=null
 if(film(prev)){cancelRescue();video.pause()}
 old.classList.remove('ready')
 const finish=()=>{
  clearTimeout(timer)
  if(dispose)dispose()
  if(movie.parentNode===old){
   corner(-1);clearUnderlay();movie.hidden=true;document.body.append(movie)
   if(later)prime()
  }
  old.replaceChildren();old.classList.remove('leaving')
  release=null
 }
 let timer
 if(later){old.classList.add('leaving');release=finish;timer=setTimeout(finish,1040)}
 else finish()
}

function go(i,instant=false){
 if(i<0||i>=list.length)return
 if(menu.open)menu.close()
 const top=rail.children[i].offsetTop
 const jump=instant||continuous||reduced.matches||Math.abs(i-current)>1
 if(jump){
  rail.scrollTo({top,behavior:'instant'})
  activate(i)
 }else rail.scrollTo({top,behavior:'smooth'})
}
const chapterStarts=names.map((v,i)=>list.findIndex((r,j)=>r[0]===i&&j>0))
function init(){
 rail.innerHTML=list.map((r,i)=>'<section class="beat" data-step="'+i+'" aria-label="'+label(i)+'"><div class="stage"></div></section>').join('')
 coda=window.makeCoda(rail,()=>go(current+1))
 $('#progress').innerHTML=list.slice(1).map((r,i)=>'<button data-idx="'+(i+1)+'" '+(film(i+1)?'class="reel"':'')+'></button>').join('')
 $('#progress').onclick=e=>{const b=e.target.closest('button');if(b)go(+b.dataset.idx)}
 $('#menuitems').onclick=e=>{const b=e.target.closest('button');if(b)go(+b.dataset.idx)}
 let first=sceneIndex()
 if(first<0)first=q.has('chapter')?chapterStarts[+q.get('chapter')]||0:0
 go(first,true)
}
function soundLabel(){
 const word=sound?L('소리 켬','Sound on'):L('소리 끔','Sound off')
 $('#sound').innerHTML='<svg viewBox="0 0 26 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M3 9H7L13 4V20L7 15H3Z"/><path d="'+(sound?'M17 8Q21 12 17 16M20 5Q27 12 20 19':'M17 9L23 15M17 15L23 9')+'"/></svg><span>'+word+'</span>'
 accessible($('#sound'),word);$('#sound').setAttribute('aria-pressed',sound)
}
function updateUI(){
 document.documentElement.lang=en?'en':'ko'
 $('#lang').textContent=en?'한국어':'EN';accessible($('#lang'),en?'한국어':'English')
 autoLabel();soundLabel();$('#cc').setAttribute('aria-pressed',cc);accessible($('#cc'),L('뉴스·현장음 자막','News and sound captions'))
 const chapter=list[current][0]
 $('#chapter').textContent=current===0?'BREWMENTARY　002':(chapter&&chapter!==7?number(chapter)+'　':'')+names[chapter][Number(en)]
 $('#contents span').textContent=L('목차','Scenes')
 accessible($('#contents'),L('목차','Scenes'));accessible($('#closeMenu'),L('닫기','Close'))
 $('#menuitems').innerHTML=names.map((nm,ch)=>'<div class="menu-section"><button data-idx="'+chapterStarts[ch]+'"><b>'+(ch===7?'EP':number(ch))+'</b>'+nm[+en]+'</button><div>'+list.map((r,i)=>i&&r[0]===ch?'<button data-idx="'+i+'" '+(i===current?'aria-current="step"':'')+'><em>'+(film(i)?'▷':cut(i)?'≡':'◇')+'</em>'+label(i)+'</button>':'').join('')+'</div></div>').join('')+
 '<div class="further">'+[
    ['story.html',L('감독판 원고','Director’s cut transcript')],['notes19.html',L('중산층 자료와 방법','Middle income · Methods')],['timeline.html',L('상세 데이터 탐색','Explore the data')],
    ['context12.html',L('소득과 다음 세대','Income and youth')],['long.html',L('49장면 장편','Full film · 49 scenes')],
    ['long-story.html',L('이야기 전문','Full transcript')]
   ].map(([page,title])=>'<a href="'+page+(en?'?lang=en':'')+'">'+title+'</a>').join('')+'</div>'
 $$('#progress button').forEach((e,i)=>{accessible(e,label(i+1));e.classList.toggle('past',i+1<current);e.setAttribute('aria-current',i+1===current?'step':'false')})
 $('#back').innerHTML=arrow+'<span>'+L('이전','Back')+'</span>';accessible($('#back'),L('이전 장면','Previous scene'))
 $('#next').innerHTML='<span>'+(cut(current)?cut(current).hint[+en]:current===list.length-1?L('처음으로','Restart'):(current>=codaAt&&current<list.length-2?L('마지막 질문','Last question'):film(current+1)?L('다음 영상','Next film'):L('다음 장면','Next scene')))+'</span>'+arrow
 $('#position').innerHTML='<small>'+number(current)+' / '+(list.length-1)+'</small><strong>'+label(current)+'</strong>'
 $$('section.beat').forEach((e,i)=>{e.inert=i!==current;e.setAttribute('aria-label',label(i))})
 accessible($('#expand'),L('전체 화면 전환','Toggle fullscreen'));accessible(seek,L('영상 시간','Time in clip'))
}
function cover(host){
 host.innerHTML='<div class="frame-left"></div><div class="frame-right"></div><div class="shadow"></div><div class="cover-copy"><p>1998 <i></i> 2024</p><h1>'+L('끝나지 않은 <span>1998년</span>','The Year That<br>Never Ended')+'</h1><div>'+L('The Year That Never Ended','끝나지 않은 1998년')+'</div><button id="audible">'+triangle+L('소리와 함께 시작','Start with sound')+'</button><button id="begin">'+(reduced.matches?L('소리 없이 시작','Start muted'):L('소리 없이 자동 재생','Autoplay muted'))+'</button></div><div class="cover-edge"><small>'+L('감독판','Director’s cut')+'</small><button id="down">'+L('스크롤로 읽기','Scroll to read')+'　↓</button><small>'+L('한국노동패널 1–27차','KLIPS · Waves 1–27')+'</small></div>'
 $('#begin').onclick=()=>{gesture=true;continuous=!reduced.matches;sound=false;soundLabel();go(1,true)}
 $('#audible').onclick=()=>{gesture=true;continuous=!reduced.matches;sound=true;soundLabel();go(1,true)}
 $('#down').onclick=()=>{gesture=true;continuous=false;go(1)}
}

function playbackButtons(){
 const stop=video.paused&&!video.ended&&(userPaused||reduced.matches||movie.classList.contains('blocked'))
 $('#play').innerHTML=stop?triangle:pause
 movie.classList.toggle('paused',stop)
 for(const b of [$('#play'),$('#screenplay')])accessible(b,stop?L('영상 재생','Play film'):L('영상 일시정지','Pause film'))
}
function refresh(){
 if(!film(current))return
 const start=0,end=durations[list[current][4]],dt=video.currentTime||0
 seek.max=end-start;seek.value=Math.min(dt,+seek.max)
 seek.style.setProperty('--seen',100*dt/(end-start)+'%')
 underlay(list[current][1],end-dt)
 const clocks=$$('.transport time')
 clocks[0].textContent=clock(dt);clocks[1].textContent=clock(end-start)
 updateWords(dt)
}
// Fade words on the video clock. The browser's timeupdate event alone can skip
// the entire fade between adjacent sentences.
let wordFrame=0
const notice=$('#recreation'),prose=$('#filmlines p'),shade=$('#filmlines')
function followWords(){
 if(wordFrame||!film(current)||video.paused||video.ended||list[current][4]===0||reduced.matches)return
 wordFrame=requestAnimationFrame(()=>{
  wordFrame=0
  if(film(current)&&!video.paused){updateWords(video.currentTime);followWords()}
 })
}
video.addEventListener('playing',followWords)
function updateWords(dt){
 const idx=list[current][4],cues=window.beatCues[idx],line=cues.find(r=>r[0]<=dt&&dt<r[1])
 const words=line?line[en?3:2]:''
 const copy=idx===0?'':words
 if(prose.textContent!==copy){
  prose.textContent=copy
  if(line?.[4])prose.dataset.year=line[4]+L('년','')
  else delete prose.dataset.year
 }
 if(copy)prose.style.opacity=reduced.matches?1:Math.min(1,(dt-line[0])/.30,(line[1]-dt)/.23)
 shade.classList.toggle('lit',idx!==0&&cues.some(r=>dt>=r[0]-.22&&dt<r[1]+.25))
 const hideNotice=idx!==1||dt>=5
 if(notice.hidden!==hideNotice)notice.hidden=hideNotice
 if(!hideNotice){
  const tag=L('가상인물 · AI 재현','Fictional characters · AI recreation')
  if(notice.textContent!==tag)notice.textContent=tag
 }
 const caption=!cc?'':idx===0?words:idx===1&&dt>=3&&dt<5.8?L('[문이 열린다]','[A door opens]'):''
 if($('#subtitle').textContent!==caption)$('#subtitle').textContent=caption
}
// A damaged reel keeps its poster and a short bilingual description on screen.
// A single deadline follows the existing pause, menu and visibility controls.
let rescue=0
function cancelRescue(){
 clearTimeout(rescue);rescue=0
}
function onMiss(){
 if(!film(current)||movie.hidden||!rail.children[current]?.contains(movie)||movie.classList.contains('still19'))return
 cancelRescue()
 const n=list[current][4]
 video.pause()
 clearUnderlay()
 movie.classList.add('still19')
 corner(-1)
 const summary=n===0?L('1997년 11월 21일, 정부가 IMF에 구제금융을 요청하기로 했다는 소식이 전해졌다.','On November 21, 1997, the government announced its decision to seek an IMF bailout.'):window.beatCues[n].map(c=>c[en?3:2]).join(' ')
 const still=$('#backup19')
 still.hidden=false
 still.querySelector('img').src=video.poster
 still.querySelector('p').textContent=summary
 still.querySelector('small').textContent=L('영상 대신 정지 화면 · ','Still frame · ')+label(current)
 still.querySelector('button').textContent=L('영상 다시 시도','Retry clip')
 still.querySelector('button').onclick=()=>{
  stopClock(false);remaining=0;userPaused=false;audioHeld=false
  movie.classList.remove('still19')
  still.hidden=true;video.load();syncScore();corner(n);resume();watchReel()
 }
 if(continuous)armClock()
}
function watchReel(){
 cancelRescue()
 if(!film(current)||userPaused||document.hidden||menu.open||movie.classList.contains('still19'))return
 const seq=token,t=video.currentTime
 rescue=setTimeout(()=>{
  if(seq!==token||userPaused||document.hidden||menu.open||!film(current))return
  if(video.error||video.currentTime===t&&!video.ended&&!movie.classList.contains('blocked'))onMiss()
 },video.error?50:7500)
}
video.addEventListener('error',()=>{if(video.error)onMiss()})
video.addEventListener('waiting',watchReel)
video.addEventListener('playing',cancelRescue)
async function resume(){
 if(movie.classList.contains('still19'))return
 watchReel()
 movie.classList.remove('blocked')
 const seq=token
 try{await video.play()}
 catch(e){
  if(seq!==token||e.name==='AbortError'||movie.classList.contains('still19'))return
  if(video.error||e.name==='NotSupportedError'){onMiss();return}
  if(e.name==='NotAllowedError'&&sound){sound=false;soundLabel();syncScore();try{await video.play()}catch{}}
  if(video.paused){movie.classList.add('blocked');manual()}
  playbackButtons()
 }
}
function toggle(){
 if(!film(current))return
 userPaused=!video.paused;audioHeld=false;syncScore()
 if(userPaused){manual();video.pause();movie.classList.add('paused')}
 else{gesture=true;if(video.ended)video.currentTime=0;resume()}
}
function mountFilm(target,idx,revisiting){
 if(movie.parentNode!==target)target.append(movie)
 movie.hidden=false
 clearUnderlay();clearTimeout(controlsTimer)
 movie.classList.remove('blocked','awake','still19')
 $('#backup19').hidden=true
 setReel(idx)
 movie.style.setProperty("--poster",'url("'+video.poster+'")')
 if(revisiting&&video.currentTime>0)video.currentTime=0
 corner(idx);syncScore();refresh();playbackButtons()
 if(!continuous||userPaused)wake()
 if(!userPaused&&(gesture||!reduced.matches)&&!document.hidden)resume()
}
function activate(i,force=false){
 if(i<0||i>=list.length||i===current&&!force)return
 const prev=current
 if(i!==prev)fromSeek=false
 cancelWait()
 token++
 stopClock(false)
 if(release)release()
 if(prev>=0&&!(prev===i&&film(i))){
  const old=rail.children[prev].firstElementChild
  retire(old,prev,!reduced.matches&&i!==prev&&prev<codaAt&&i<=codaAt&&!(film(i)&&film(prev)))
 }
 current=i
 if(i!==prev){userPaused=false;audioHeld=false;remaining=0}
 if(!i||i===list.length-1)continuous=false
 const [chapter,id]=list[i],host=rail.children[i].firstElementChild
 host.dataset.scene=id;document.body.dataset.mode=!i?'cover':i>=codaAt?'coda':film(i)?'film':cut(i)?'passage':'graphic'
 if(i<codaAt)coda.hide()
 if(location.hash||i)try{history.replaceState(null,'','#'+id)}catch{}
 updateUI()
 if(i===0)cover(host)
 else if(film(i))mountFilm(host,list[i][4],i!==prev)
 else if(i>=codaAt)coda.show(i-codaAt,en,sound&&!audioHeld&&i<list.length-1)
 else if(id==='dateline')cleanup=window.buildPrint(host,id,en,cut(i))
 else if(cut(i))window.storyCuts.render(host,id,en)
 else if(id==='stay')cleanup=window.buildMobility19(host,en)
 else if(id==='middle'||id==='wealth')window.buildMiddle19(host,id,en)
 else if(id==='youth')window.buildContext12(host,id,en)
 else if(id.startsWith('press'))cleanup=window.buildPrint(host,id,en)
 else if(id==='space')cleanup=window.buildSpace03(host,en)
 else if(id==='paths')cleanup=window.buildTrace05(host,en)
 else cleanup=window.buildPlate(host,id,en,()=>go(i+1))
 host.classList.add('ready')
 if(!film(i))syncScore()
 pin();prepare(i);armClock()
}
// Native wheel and touch scrolling need a stage inside the scrollport.
// Timed cuts always align the two surfaces in one paint, without a pan.
function pin(){
 const offset=rail.scrollTop
 for(const scene of rail.querySelectorAll('.stage.ready,.stage.leaving')){
  const dy=offset-scene.parentElement.offsetTop
  scene.style.transform=dy?'translate3d(0,'+dy+'px,0)':''
 }
}
let raf=0
rail.addEventListener('scroll',()=>{
 if(!raf)raf=requestAnimationFrame(()=>{
  raf=0
  let n=rail.scrollTop/rail.clientHeight
  if(Math.abs(n-Math.round(n))<.39)activate(Math.round(n))
  pin();coda.fade(n-codaAt)
 })
},{passive:true})
window.addEventListener('hashchange',()=>{
 manual()
 const i=sceneIndex()
 if(i<0)return
 if(i===current&&location.hash!=='#'+list[i][1]){
  history.replaceState(null,'','#'+list[i][1])
 }
 go(i,true)
})
window.addEventListener('resize',()=>{if(current>=0)rail.scrollTop=current*rail.clientHeight})
video.addEventListener('timeupdate',refresh)
video.addEventListener('play',playbackButtons);video.addEventListener('pause',playbackButtons)
function finishReel(){
 if(!film(current)||!video.ended||menu.open||fromSeek||document.hidden||userPaused)return
 go(current+1,true)
}
video.addEventListener('ended',finishReel)
video.addEventListener('loadedmetadata',refresh)
seek.addEventListener('input',()=>{video.currentTime=+seek.value;refresh()})
seek.addEventListener('pointerdown',()=>fromSeek=true)
for(const event of ['pointerup','pointercancel'])window.addEventListener(event,()=>{
 if(fromSeek){fromSeek=false;finishReel()}
})
$('#play').onclick=toggle;$('#screenplay').onclick=toggle
$('#expand').onclick=()=>{if(document.fullscreenElement)document.exitFullscreen()
 else if(document.documentElement.requestFullscreen)document.documentElement.requestFullscreen().catch(()=>{})
 else video.webkitEnterFullscreen?.()}
$('#cc').onclick=()=>{cc=!cc;$('#cc').setAttribute('aria-pressed',cc);refresh()}
$('#sound').onclick=()=>{gesture=true;sound=!sound;soundLabel();syncScore();if(sound&&film(current)&&!userPaused)resume()}
$('#lang').onclick=()=>{
 en=!en;cc=en
 const url=new URL(location.href)
 url.searchParams.set('lang',en?'en':'ko')
 try{history.replaceState(null,'',url)}catch{}
 activate(current,true)
}
for(const type of ['pointerdown','wheel','keydown'])document.addEventListener(type,e=>{
 if(current>=codaAt&&!e.target.closest('.ep-play,#sound,#lang,#cc'))coda.stop()
},{passive:true})
$('#back').onclick=()=>go(current-1)
$('#next').onclick=()=>go(current===list.length-1?0:current+1)
let stoppedAt=-1
$('#contents').onclick=()=>{
 // Keep the sources folded until a reader opens them.
 window.sceneSources15(rail.children[current].firstElementChild,list[current],en)
 cancelWait()
 stoppedAt=film(current)&&!video.paused?current:-1
 stopClock(true);video.pause();coda.suspend();menu.showModal();menu.scrollTop=0;syncScore()
}
menu.addEventListener('close',()=>{coda.resume();armClock();syncScore();if(film(current)&&video.ended)finishReel();else if(stoppedAt===current&&film(current)&&!userPaused)resume();stoppedAt=-1})
$('#closeMenu').onclick=()=>menu.close()
menu.addEventListener('click',e=>{if(e.target===menu&&e.clientX<menu.getBoundingClientRect().left)menu.close()})
let resumeOnReturn=-1
document.addEventListener('visibilitychange',()=>{
 syncScore()
 if(document.hidden){
  cancelWait();stopClock(true);resumeOnReturn=film(current)&&!video.paused?current:-1;video.pause()
 }else if(!menu.open){
  if(film(current)&&video.ended){finishReel();resumeOnReturn=-1;return}
   if(resumeOnReturn===current&&!userPaused)resume()
  resumeOnReturn=-1;coda.resume();armClock()
 }
})
window.addEventListener('keydown',e=>{
 if(menu.open||e.altKey||e.ctrlKey||e.metaKey||e.target.matches('input,select,textarea,[contenteditable]'))return
 if(e.defaultPrevented)return
 if(e.key==='Tab'&&film(current))wake()
 if(e.key===' '&&!film(current)&&current>0&&!auto.hidden&&!e.target.closest('button,a')){e.preventDefault();auto.click();return}
 if(e.key==='Escape'){
  const close=rail.querySelector('.inkroom.zoomed .ink-zoom')
  if(close){e.preventDefault();close.click();close.focus();return}
 }
 if(e.key===' '&&film(current)&&!e.target.closest('button,a')){e.preventDefault();toggle();return}
 const n=['ArrowDown','PageDown','ArrowRight'].includes(e.key)?current+1:['ArrowUp','PageUp','ArrowLeft'].includes(e.key)?current-1:e.key==='Home'?0:e.key==='End'?list.length-1:null
 if(n!==null&&!e.target.closest('[role=slider],.stage canvas')){e.preventDefault();manual();go(n)}
})
init()
})()
