(()=>{
'use strict'
// Rectangles are on-screen citations from the original masthead through the headline.
// Keep their typesetting, aspect ratio and line breaks. No remote viewer or login.
const crops={
 dateline:[0,0,1159,270,1159,621,'IMF구제금융 요청','Request for an IMF bailout'],
 press03:[440,23,474,146,935,176,'LG카드 자금 위기 넘겨','Creditors step in to support LG Card'],
 press08:[418,0,514,177,935,183,'월가 쇼크에 한국이 가장 큰 타격 왜?','Why did the Wall Street shock hit Korea so hard?'],
 press20:[430,0,494,118,935,118,'청도 폐쇄병동 코로나 첫 사망…간호사 5명 집단 감염','First COVID-19 death in a locked ward in Cheongdo. Five nurses infected.'],
 press21:[431,0,492,162,935,166,'서울 전세 갈데가 없다, 강북 절반이 5억 이상','Half of apartment deposits north of the Han reach ₩500 million']
}
const editions={
 dateline:['1997-11-22',null],
 press03:['2003-11-24',261119,
 '현금서비스가 멈춘 주말이 지나고, 채권단은 LG카드에 2조 원을 지원하기로 했다.','After a weekend without cash advances, creditors agreed to provide LG Card with ₩2 trillion.',
 '2024년 가구 순자산 상·하위 두 집단의 2003년 면접은 이미 9월에 끝났다. 신문이 나오기 전, 그들이 답한 일자리 기록을 펼쳤다.','The 2003 interviews with the two outer groups by 2024 household wealth were over by September. We return to what people had already told the survey about their jobs.'],
 press08:['2008-09-17',3299984,
 '월가에서 시작된 충격이 서울의 전광판에 찍혔다.','The shock on Wall Street registered on the trading floor in Seoul.',
 '9월 16일, 코스피는 하루에 90.17포인트 떨어졌다. 신문에 실린 하루의 낙폭에서 눈을 돌려, 선영과 준호가 처음 월급 봉투를 열었던 해부터 십 년간의 임금을 펼쳐 본다.','On September 16, the KOSPI fell 90.17 points. The paper measured a single day. To see how pay changed, we go back ten years to the first two pay envelopes.'],
 press20:['2020-02-21',23711755,
 '국내에서 코로나19 첫 사망 소식이 전해졌다.','South Korea reported its first death from COVID-19.',
 '그날 신문이 나온 뒤에야 그해의 조사가 시작됐다. 선영과 준호가 오랫동안 다니던 길에도 낯선 풍경이 생겼다.','That year’s interviews came after the news. Even the route Sun-young and Jun-ho knew by heart was starting to look unfamiliar.'],
 press21:['2021-09-03',25003980,
 '서울 강북 아파트의 전세 보증금 중위값이 5억 원을 넘었다.','The median apartment deposit north of the Han in Seoul passed ₩500 million.',
 '1년 전 3억 7,858만 원에서 그해 8월 5억 433만 원으로 올랐다. 계약 만기가 다가오는 세입자에게는 얼마를 더 마련해야 하는지가 급했다.','It rose from ₩378.58 million to ₩504.33 million in the year to August. For a tenant nearing renewal, the question was how much more cash to find.']
}
window.editionSrc=key=>editions[key]?'media/front-'+editions[key][0]+'.jpg':null
window.buildPrint=(host,key,en,passage)=>{
 const [date,,intro,enIntro,end,enEnd]=editions[key],L=(k,e)=>en?e:k
 const [x,y,w,h,iw,ih,ko,eng]=crops[key],path=window.editionSrc(key),opening=key==='dateline'
 const title=L('중앙일보 '+date+' 1면 발췌 · '+ko,'JoongAng Ilbo · '+date+' · Front page excerpt · '+eng)
 const copyText=opening?'<h2>'+passage.title[+en]+'</h2><p>'+passage.body[+en]+'</p><p>'+passage.tail[+en]+'</p>':'<h2>'+L(intro,enIntro)+'</h2><p>'+L(end,enEnd)+'</p>'
 const citation='<svg viewBox="'+[x,y,w,h].join(' ')+'" role="img" aria-label="'+title+'"><image width="'+iw+'" height="'+ih+'" href="'+path+'"></image></svg>'
 host.innerHTML='<article class="inkroom" data-edition="'+key+'"><div class="front-page"><figure>'+citation+'</figure></div>'+
 '<div class="ink-story"><div class="ink-info"><b>'+date.replaceAll('-',' . ')+'</b>'+L('중앙일보　1면 발췌','JoongAng Ilbo　A1 excerpt')+'</div>'+
 '<div class="edition-copy">'+copyText+'</div><div class="edition-check" hidden></div>'+
 '<div class="ink-tools"><button class="ink-zoom" aria-pressed="false">'+L('지면 확대 ＋','Enlarge ＋')+'</button>'+
 (opening?'':'<button class="ink-tone" type="button" aria-pressed="true">'+L('대비 보정 켬','Contrast on')+'</button><button class="ink-dates" aria-pressed="false">'+L('면접일 비교','Interviews')+'</button>')+
 '</div></div></article>'
 const room=host.querySelector('.inkroom'),zoom=host.querySelector('.ink-zoom'),paper=host.querySelector('.front-page')
 zoom.onclick=()=>{
  const on=room.classList.toggle('zoomed')
  zoom.setAttribute('aria-pressed',on)
  zoom.textContent=on?L('본문으로 −','Return −'):L('지면 확대 ＋','Enlarge ＋')
  paper.scrollLeft=0
  if(on){
   paper.tabIndex=0
   paper.focus({preventScroll:true})
  }else{
   paper.removeAttribute('tabindex')
   zoom.focus({preventScroll:true})
  }
 }
 paper.onkeydown=e=>{
  if(!room.classList.contains('zoomed')||!['ArrowLeft','ArrowRight'].includes(e.key))return
  e.preventDefault()
  paper.scrollBy({left:paper.clientWidth*(e.key==='ArrowRight' ? .65 : -.65)})
 }
 paper.onclick=()=>zoom.click()
 if(opening)return
 const tone=host.querySelector('.ink-tone')
 tone.onclick=()=>{
  const raw=room.classList.toggle('unadjusted')
  tone.setAttribute('aria-pressed',!raw)
  tone.textContent=raw?L('대비 보정 끔','Contrast off'):L('대비 보정 켬','Contrast on')
 }
 const year=date.slice(0,4),outer=+year<2010
 const d=(outer?window.journey.ch2.interviews_two_tails:window.journey.ch4.interviews)[year]
 const graph=host.querySelector('.edition-check'),copy=host.querySelector('.edition-copy'),dates=host.querySelector('.ink-dates')
 // One mark per respondent, in aggregate order only. No exact interview dates are shipped.
 if(!d||d.reference_date!==date||d.same_day||d.before+d.after!==d.respondents){dates.hidden=true;return}
 const cols=Math.ceil(d.respondents/(outer?4:6))
 const marks=Array.from({length:d.respondents},(_,i)=>{
   const x=6+Math.floor(i/(outer?4:6))*11,y=6+i%(outer?4:6)*11
   return i<d.before?'<circle cx="'+x+'" cy="'+y+'" r="3.9"/>':'<rect x="'+(x-3.6)+'" y="'+(y-3.6)+'" width="7.2" height="7.2"/>'
 }).join('')
 graph.innerHTML='<div class="date-byline">'+L('발행일과 면접일　·　한국노동패널','Print vs. interview dates · KLIPS')+'</div><div class="date-key"><span>'+L('발행 전 ','Before ')+'<b>'+d.before+L('명','')+'</b></span><span>'+L('발행 후 ','After ')+'<b>'+d.after+L('명','')+'</b></span></div>'+
 '<svg viewBox="0 0 '+(cols*11+1)+' '+(outer?45:67)+'" aria-hidden="true">'+marks+'</svg>'+
 '<p>'+year+L('년 ',' ')+(outer?L('상·하위 두 집단','outer two groups'):L('세 집단 전체','all three groups'))+L(' 응답자 '+d.respondents+'명. 발행 당일에 면접한 사람은 없다.',' · '+d.respondents+' people. No one was interviewed on the publication date.')+'</p>'
 dates.onclick=()=>{
   const on=graph.hidden
   dates.setAttribute('aria-pressed',on)
   dates.textContent=on?L('본문 보기','Story'):L('면접일 비교','Interviews')
   copy.hidden=on;graph.hidden=!on
 }
}
})()
