// Each passage follows a named cut. Keep the existing scene IDs for old links.
(()=>{
'use strict'
const pages=[
 {
  "after": "news",
  "id": "dateline",
  "name": [
   "외환위기의 시작",
   "The crisis begins"
  ],
  "date": [
   "",
   ""
  ],
  "style": "front",
  "hint": [
   "첫 조사",
   "First survey"
  ],
  "title": [
   "1997년 2.6%였던 실업률은 이듬해 7.0%로 뛰었다.",
   "Unemployment rose from 2.6% in 1997 to 7.0% the next year."
  ],
  "body": [
   "한국노동패널은 1998년 첫 조사를 시작했다.",
   "The Korean Labor and Income Panel Study began in 1998."
  ],
  "tail": [
   "당시 20대였던 사람들의 26년을 따라갔다.",
   "We followed people then in their twenties for 26 years."
  ]
 },
 {
  "after": "paths",
  "id": "samepay",
  "name": [
   "같은 월급, 다른 자산",
   "Same pay, different wealth"
  ],
  "date": [
   "2024　 /　같은 월급, 다른 자산",
   "2024　 /　Same pay, different wealth"
  ],
  "style": "typeset",
  "hint": [
   "전국의 가구",
   "Nationwide"
  ],
  "title": [
   "350만 원.",
   "₩3.5 million."
  ],
  "body": [
   "2024년 가구 주요 순자산으로 나눈 가운데·상위 두 집단의 월급 중앙값은 같았다.",
   "The middle and top groups by 2024 household net wealth had identical median monthly pay."
  ],
  "tail": [
   "가구 주요 순자산 중앙값은 가운데 3억 원, 상위 7억 원이었다.",
   "Median household net wealth was ₩300 million in the middle group and ₩700 million in the top group."
  ],
  "note": [
   "가중중앙값 · 월급 75명과 39명 · 자산 108명과 68명. 임금근로자만 보면 자산은 각각 3억 원과 6억 1,900만 원.",
   "Weighted medians. Pay samples 75 and 39, wealth samples 108 and 68. Median wealth among wage earners alone was ₩300m and ₩619m."
  ],
  "source": "chapter05.html",
  "last": [
   "비슷한 월급으로 시작한 사람들의 삶은, 월급만으로 설명되지 않았다.",
   "They started out on similar pay. Their pay alone could not explain how their lives unfolded."
  ]
 }
]
const byId=new Map(pages.map(p=>[p.id,p]))
function render(host,id,en){
 const page=byId.get(id),n=+en,L=(ko,eng)=>en?eng:ko
 const read=str=>{
  const words=str[n].replaceAll('\n',' <br>')
  if(en||id!=='samepay')return words
  return words.replace(/6억 1,900만 원|[37]억 원/g,value=>'<span style="white-space:nowrap">'+value+'</span>')
 }
 const picture=page.art?'<figure><img decoding="async" fetchpriority="high" src="'+page.art[0]+'" alt="'+page.alt[n]+'"></figure>':''
 const note=page.note?.[n]||''
 const rates=page.rates?'<dl class="job16">'+page.rates.map(row=>'<div><dt>'+row[n*2]+'</dt><dd>'+row[1]+'</dd></div>').join('')+'</dl><p class="job-timing">'+read(page.follow)+'</p>':''
 host.innerHTML='<article class="passage '+page.style+'">'+picture+
  '<div class="passage-copy">'+(page.date[n]?'<div class="passage-date">'+page.date[n]+'</div>':'')+
  '<h2>'+read(page.title)+'</h2><p>'+read(page.body)+'</p><p>'+read(page.tail)+'</p>'+(page.last?'<p>'+read(page.last)+'</p>':'') +rates+(id==='samepay'?'<a class="dist-link" href="long.html?lang='+L('ko','en')+'#overlap" target="_blank" rel="noopener">'+L('월급별 분포 보기 ↗','Explore pay bands ↗')+'</a>':'')+'</div>'+
  '<footer><span>'+note+'</span>'+(page.source?'<a href="'+(en&&page.id==='stay'?'context12.html?lang=en#mobility':page.source)+'" target="_blank" rel="noopener">'+L('자료와 방법 ↗','Methods ↗')+'</a>':'')+'</footer></article>'
}
window.storyCuts={render,find:id=>byId.get(id)}
})()
