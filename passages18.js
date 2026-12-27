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
  "after": "portraits",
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
   "26년의 기록",
   "Trace 26 years"
  ],
  "title": [
   "350만 원.",
   "₩3.5 million."
  ],
  "body": [
   "2024년 가운데·상위 집단의 월급 중앙값이다.",
   "In 2024, the middle and upper groups had the same median monthly pay."
  ],
  "tail": [
   "가구 주요 순자산 중앙값은 각각 3억 원과 7억 원이었다.",
   "Their median household net wealth was ₩300 million and ₩700 million, respectively."
  ],
  "note": [
   "가중중앙값 · 임금 응답 75명과 39명 · 가구 자산 응답 108명과 68명",
   "Weighted medians · Pay responses 75 and 39 · Wealth responses 108 and 68"
  ],
  "source": "chapter05.html",
  "last": [
   "임금근로자만 비교해도 3억 원과 6억 1,900만 원이었다.",
   "Among wage earners alone, those figures were ₩300 million and ₩619 million."
  ]
 },
 {
  "after": "middle",
  "id": "stay",
  "name": [
   "중간 소득계층의 이동",
   "Moving through the middle"
  ],
  "date": [
   "",
   ""
  ],
  "style": "typeset",
  "hint": [
   "다시, 20대",
   "In their twenties"
  ],
  "title": [
   "중간 소득계층의 이동",
   "Moving through the middle"
  ],
  "body": [
   "2023년과 2024년 모두 근로소득이나 사업소득을 신고한 사람을 해마다 세전 소득순으로 5등분했다.",
   "We ranked people who reported wage or business income in both 2023 and 2024 into five groups each year by pretax earnings."
  ],
  "tail": [
   "2023년 3분위 중 이듬해에도 3분위에 남은 비율은 <strong>57.6%</strong>였다.",
   "Of those in the middle fifth in 2023, <strong>57.6%</strong> stayed there in 2024."
  ],
  "note": [
   "국가데이터처 소득이동통계 · 15세 이상 · 세전 개인소득 기준",
   "Income Mobility Statistics · Ages 15+ · Pretax individual earnings"
  ],
  "source": "context12.html#mobility"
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
  '<h2>'+read(page.title)+'</h2><p>'+read(page.body)+'</p><p>'+read(page.tail)+'</p>'+(page.last?'<p>'+read(page.last)+'</p>':'')+rates+'</div>'+
  '<footer><span>'+note+'</span>'+(page.source?'<a href="'+(en&&page.id==='stay'?'context12.html?lang=en#mobility':page.source)+'" target="_blank" rel="noopener">'+L('자료와 방법 ↗','Methods ↗')+'</a>':'')+'</footer></article>'
}
window.storyCuts={render,find:id=>byId.get(id)}
})()
