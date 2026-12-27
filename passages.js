// Each passage follows a named cut. Keep the existing scene IDs for old links.
(()=>{
'use strict'
const pages=[
 {
  after:'news',id:'dateline',name:['뉴스가 끝난 뒤','After the news'],date:['1997년 11월 22일','22 November 1997'],style:'front',hint:['첫 조사','First survey'],
  title:['뉴스에는 날짜가 남는다.','A news story carries a date.'],
  body:['밤사이 텔레비전에서 들은 소식이 이튿날 아침 신문에 실렸다. 연간 실업률은 1997년 2.6%에서 이듬해 7.0%로 뛰었다. 한 집의 살림에서 위기가 끝난 날은 어디에 남을까.','That night’s news made the morning paper. Unemployment rose from 2.6% in 1997 to 7.0% in 1998. Where would you look for the day the crisis ended in someone’s home?'],
  tail:['이듬해 한국노동패널이 처음 만난 20대의 기록을 따라간다. 선영과 준호는 그 기록을 바탕으로 만든 가상인물이다.','The Korean Labor and Income Panel Study began the next year. Alongside two fictional characters, Sun-young and Jun-ho, we follow the people who were then in their twenties.']
 },
 {
  after:'payday',id:'paybook',name:['조사표에 남은 월급','Pay on the record'],date:['1998년　첫 조사','1998　First interviews'],
  art:['media/page-endtable.webp'],style:'spread',hint:['월급 비교','Compare pay'],
  alt:['나무 책상 위에 놓인 누런 월급 봉투와 열쇠.','A pay envelope and a key on a wooden desk.'],
  title:['밥상에서, 수화기 너머로.','Over dinner and down the phone.'],
  body:['두 사람의 첫 월급날은 상상으로 그렸다. 조사표에는 그해 주된 일자리에서 받은 월평균 임금이 남아 있다.','We imagined that first payday. The survey recorded average monthly pay at each person’s main job.'],
  tail:['월 70만~100만 원을 받던 20대 중 26년 뒤 가구 주요 순자산을 확인할 수 있는 사람은 247명. 마지막 해의 순자산으로 세 집단을 나누고, 첫해의 월급을 다시 펼쳤다.','For 247 people earning ₩700,000 to ₩1 million a month, we could measure household net wealth 26 years later. We grouped them by that final measure and looked back at their pay in 1998.'],
  source:'chapter01.html'
 },
 {
  after:'press03',id:'desk',name:['두 가지 대답','Two answers'],date:['2003년　조사표의 한 칸','2003　On the survey form'],
  art:['media/office.webp'],style:'spread reverse',hint:['일자리 비교','Compare jobs'],
  alt:['아침 햇살이 드는 사무실에서 직원들이 컴퓨터 앞에 앉아 있다.','Workers sit at their desks in the morning light.'],
  title:['두 사람 모두 ‘취업’.','Both are working.'],
  body:['한 사람은 어제와 같은 책상에 앉았다. 다른 한 사람은 오늘 새 직장에 처음 출근했다. 조사표의 ‘취업’ 칸에는 둘 다 같은 표시가 남는다.','One sits at yesterday’s desk. The other is starting a new job this morning. Both count as employed.'],
  tail:['한 해 전의 조사표를 나란히 놓으면 한 가지를 더 알 수 있다. 그때도 같은 일자리였을까.','The survey went back to the same people each year. That lets us ask one more question. Was it the same job a year ago?'],
  source:'chapter02.html'
 },
 {
  after:'shock',id:'busstop',name:['퇴근길의 두 사람','On the way home'],date:['2008년　퇴근길','2008　After work'],
  art:['media/page-stop.webp'],style:'nocturne',hint:['그날의 1면','Front page'],
  alt:['비가 갠 저녁, 사람들이 정류장에 줄을 서 있고 버스가 들어온다.','An evening bus pulls up beside a line of commuters.'],
  title:['누가 일터를 옮겼는지,\n정류장에서는 알 수 없다.','At a bus stop, you can’t tell\nwho changed jobs.'],
  body:['2007년에 일하고 이듬해에도 응답한 사람들. 하위·가운데·상위 세 집단에서 94% 이상이 다시 일하고 있었다. 주된 일자리까지 같았던 비율은 각각 65.1%, 86.4%, 86.0%였다.','Among those working in 2007 who answered in 2008, over 94% in each group were working again. In order of household wealth, 65.1%, 86.4% and 86.0% were in the same main job.'],
  tail:['달력도 함께 봐야 한다. 하위와 상위 집단의 그해 면접 117건 중 106건은 9월 17일 신문이 나오기 전에 끝났다.','Timing matters. In the lower and upper groups, 106 of the year’s 117 interviews were over before the September 17 edition appeared.'],
  note:['2024년 가구 주요 순자산 기준 · 가중 비율','Grouped by 2024 household net wealth · Weighted shares'],source:'chapter02.html'
 },
 {
  after:'home',id:'contract',name:['집 한 채, 두 장부','One home, two ledgers'],date:['집 안에서','Inside the home'],
  art:['media/home.webp'],style:'spread',hint:['집 안으로','Explore home'],
  alt:['아파트 거실의 밥상 너머로 맞은편 집의 불 켜진 창이 보인다.','Lit windows across the courtyard, seen from a dinner table.'],
  title:['같은 집에 살아도\n장부에 적는 금액은 다르다.','The same home can look different\non two balance sheets.'],
  body:['이 집을 샀다면 집의 시가를 적는다. 전세로 들어왔다면 집주인에게 맡긴 보증금을 적는다.','A homeowner counts the home’s market value. A tenant on a jeonse lease counts the deposit the landlord must return.'],
  tail:['어느 쪽이든 아직 갚지 못한 빚은 뺀다. 집 안을 한 바퀴 돌며 한 가구의 순자산을 짚어 보자.','In both cases, outstanding debts come off the total. Walk through the apartment to see how we calculated household net wealth.'],source:'chapter03.html'
 },
 {
  after:'curtain',id:'neighbours',name:['창밖에서 보이지 않는 것','Behind the windows'],date:['2016년　두 집의 창가','2016　Two windows'],
  art:['media/page-block.webp'],style:'nocturne',hint:['11년 뒤','11 years on'],
  alt:['저녁 아파트 외벽에 불을 밝힌 창과 어두운 창이 나란히 보인다.','Lit and dark windows side by side in the evening.'],
  title:['화분을 놓은 창도,\n커튼을 달 창도 밖에선 비슷해 보인다.','From outside, the window with a plant\nlooks much like the one awaiting curtains.'],
  body:['부모님 집에서 월급 봉투를 꺼내던 선영은 이제 전세로 산다. 전셋방에서 전화를 걸던 준호는 가족이 소유한 집에 산다.','Sun-young once opened her pay envelope at her parents’ table. Now she rents on a jeonse deposit. Jun-ho, who called home from a rented room, lives in a home his family owns.'],
  tail:['다른 집들은 어땠을까. 2008년과 2019년 모두 주거 형태를 확인한 사람 중 108명은 2008년에 자기 집에 살지 않았다.','What about the other homes? Among those we could follow in both 2008 and 2019, 108 lived in homes their households did not own in 2008.'],source:'chapter03.html'
 },
 {
  after:'press20',id:'commute',name:['빈자리','An empty seat'],date:['2020년　출근길','2020　On the way to work'],
  art:['media/bus.webp'],style:'spread reverse',hint:['이듬해 일터','A year later'],
  alt:['채워지지 않은 버스 좌석들 사이로 마스크를 쓴 승객 한 명이 보인다.','A masked passenger among rows of empty seats.'],
  title:['빈자리만 보고는\n그 사람의 사정을 알 수 없다.','An empty seat tells us little\nabout the person who used it.'],
  body:['집에서 일하게 됐을까. 출근하는 곳이 바뀌었을까.','Did they start working at home? Were they heading to a different workplace?'],
  tail:['2019년에 일했고 이듬해에도 조사에 응한 사람은 174명이었다. 그들이 다시 답한 일자리부터 살펴봤다.','In the study, 174 people worked in 2019 and answered again the following year. We looked at the jobs they reported next.'],source:'chapter04.html'
 },
 {
  after:'press21',id:'deposit',name:['한꺼번에 필요한 돈','All at once'],date:['2021년　계약을 다시 쓸 때','2021　At renewal'],
  art:['media/page-alley.webp'],style:'nocturne',hint:['두 장부 비교','Two ledgers'],
  alt:['젖은 골목 끝 대문 위에 작은 전등이 켜져 있다.','A light above a gate on a wet residential lane.'],
  title:['월급은 다달이 들어온다.','Pay comes a month at a time.'],
  body:['계약을 연장할 때 보증금을 더 내야 한다면, 그 돈은 한꺼번에 필요하다.','If the deposit goes up when a lease comes due, the extra money is needed all at once.'],
  tail:['한 사람이 받는 월급 옆에 그 집의 장부를 놓았다. 코로나19가 시작되기 전인 2019년부터 2022년까지, 두 장의 종이에 적힌 숫자는 얼마나 달라졌을까.','Put one person’s pay slip next to their household accounts. How much did the figures on those two sheets change between 2019 and 2022?'],source:'chapter04.html'
 },
 {
  after:'portraits',id:'samepay',name:['같은 350만 원','The same ₩3.5 million'],date:['2024년　다시 월급날','2024　Payday again'],
  style:'typeset',hint:['26년의 기록','Trace 26 years'],
  title:['350만 원.','₩3.5 million.'],
  body:['2024년, 가구 주요 순자산 가운데 집단과 상위 집단에서 월급을 받은 사람들의 월임금 중앙값은 같았다.','In the middle and upper groups by household net wealth in 2024, wage earners had exactly the same median monthly pay.'],
  tail:['가구 주요 순자산 중앙값은 각각 3억 원과 7억 원이었다. 월급을 받은 사람끼리만 비교해도 3억 원과 6억 1,900만 원이었다. 월급은 그전에도 비슷했을까.','Median household net wealth was ₩300 million and ₩700 million. Among wage earners alone, it was ₩300 million and ₩619 million. Had their pay always been so close?'],
  note:['가중중앙값 · 임금 응답 75명과 39명 · 가구 자산 응답 108명과 68명','Weighted medians · Pay responses 75 and 39 · Wealth responses 108 and 68'],source:'chapter05.html'
 },
 {
  after:'middle',id:'stay',name:['내년에도 그 자리에','Still there next year?'],date:['2023 — 2024　개인 소득 순위','2023 — 2024　Individual income ranks'],
  style:'typeset',hint:['다시, 20대','In their twenties'],
  title:['그 안에 있던 사람도\n그대로였을까.','Did the same people\nstay in the middle?'],
  body:['가구에서 개인으로 눈을 돌렸다. 두 해 모두 근로소득이나 사업소득을 신고한 사람을 해마다 소득순으로 다섯 등분했다. 2023년 세 번째 칸에 있던 사람 중 이듬해에도 그 칸에 남은 비율은 57.6%였다.','Now rank people with reported earnings from work or business in both years into five equal groups. Of those in the third group in 2023, 57.6% were there again a year later.'],
  tail:['가구의 생활수준은 이 순위만으로 알 수 없다. 월급 봉투를 받던 두 사람의 나이로 돌아가, 일터가 어떻게 바뀌었는지 보자.','A person’s rank tells us little about life at home. Return to the age Sun-young and Jun-ho were on payday. Who was still going to the same job a year later?'],
  note:['국가데이터처 소득이동통계 · 15세 이상 · 세전 개인소득 3분위 잔류율','Income Mobility Statistics · Ages 15+ · Third quintile of individual pretax earnings'],source:'context12.html#mobility'
 },
 {
  after:'faces',id:'crowd',name:['두 사람 뒤의 사람들','Behind the two faces'],date:['에필로그','Epilogue'],
  art:['media/cross.webp'],style:'horizon',hint:['분포 보기','See distribution'],
  alt:['횡단보도를 가로질러 아침 일터로 향하는 사람들.','People crossing the street on their morning commute.'],
  title:['첫해에 비슷한 월급을 받던\n247명에게로 돌아가자.','Back to the 247 people\nwho started on similar pay.'],
  body:['스물여섯 해 뒤에도 월급을 받은 사람은 154명이다. 47명은 월급을 받지 않고 일했고, 46명은 조사 당시 일자리가 없었다.','Twenty-six years later, 154 earned wages. Another 47 were in non-wage work and 46 were not working at the time of the survey.'],
  tail:['이제 봉투에 적힌 액수만 보고 그 집의 살림을 짐작할 수 있을까.','Could the amount on a pay envelope tell us how well a household was doing?'],source:'epilogue.html'
 }
]
const byId=new Map(pages.map(p=>[p.id,p]))
function insert(list){
 for(const page of pages){
  const i=list.findIndex(r=>r[1]===page.after)
  if(i<0)throw Error('Missing cut '+page.after)
  list.splice(i+1,0,[page.id==='crowd'?6:list[i][0],page.id,...page.name])
 }
 return list
}
function render(host,id,en){
 const page=byId.get(id),n=+en,L=(ko,eng)=>en?eng:ko
 const read=str=>str[n].replaceAll('\n',' <br>')
 const picture=page.art?'<figure><img decoding="async" fetchpriority="high" src="'+page.art[0]+'" alt="'+page.alt[n]+'"></figure>':''
 const note=[page.note?.[n],page.art?L('AI 재현','AI reenactment'):''].filter(Boolean).join('　·　')
 host.innerHTML='<article class="passage '+page.style+'">'+picture+
  '<div class="passage-copy"><div class="passage-date">'+page.date[n]+'</div>'+
  '<h2>'+read(page.title)+'</h2><p>'+read(page.body)+'</p><p>'+read(page.tail)+'</p></div>'+
  '<footer><span>'+note+'</span>'+(page.source?'<a href="'+(en&&page.id==='stay'?'context12.html?lang=en#mobility':page.source)+'" target="_blank" rel="noopener">'+L('자료와 방법 ↗','Methods ↗')+'</a>':'')+'</footer></article>'
}
window.storyCuts={insert,render,find:id=>byId.get(id)}
})()
