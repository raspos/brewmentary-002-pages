// Read the notes after the reader has selected a year or comparison. Keep
// the chart's own node in place so controls continue to update its wording.
window.sceneSources15=function(host,[chapter,id,ko,eng,reel],en){
 const details=document.querySelector('#sources'),body=details.querySelector('div')
 const L=(a,b)=>en?b:a
 details.open=false
 details.querySelector('summary').textContent=L('자료와 출처','Sources & methods')
 body.replaceChildren()
 const info=document.createElement('p'),title=document.createElement('strong')
 title.textContent=L(ko,eng)
 info.append(title)
 const notes=host.querySelector('.footnote,.s03-note,.tr05-notes,.ep-notes,.passage footer')
 const urls=new Set()
 function link(label,url){
  if(!url||urls.has(url))return
  urls.add(url)
  const a=document.createElement('a')
  a.href=url
  a.textContent=label+' ↗'
  a.target='_blank';a.rel='noopener'
  body.append(a)
 }
 let note='',ref=''
 if(notes){
  const text=notes.cloneNode(true)
  ref=text.querySelector('a')?.getAttribute('href')
  text.querySelectorAll('a').forEach(a=>a.remove())
  note=[...text.childNodes].map(el=>el.textContent.trim()).filter(Boolean).join(' · ').replace(/\s*·\s*$/,'')
 }
 if(['unwritten','tomorrow'].includes(id))note=L('오늘날 서울의 출근길은 AI로 재현한 장면이다.','The contemporary Seoul commute is an AI recreation.')
 if(id==='epilogue')note=L('창가에 선 두 사람은 가상인물이며 AI로 재현했다.','The two fictional characters at the window were recreated with AI.')
 if(id==='news')note=L('1997년 11월 21일 MBC 뉴스데스크의 화면과 원음(원음은 1번 장면에서만 사용), 11월 22일 중앙일보 1면. 거실과 출근길은 AI로 재현했다.','MBC Newsdesk, November 21, 1997, with original audio in the opening only. JoongAng Ilbo front page, November 22. The living room and commute are AI recreations.')
 if(host.querySelector('.ink-info'))note=host.querySelector('.ink-info').innerText.replace(/\s+/g,' ')
 if(!note&&Number.isInteger(reel))note=L('선영과 준호는 가상인물이다. 두 사람의 생활 장면은 AI로 재현했다.','Sun-young and Jun-ho are fictional. Their scenes were recreated with AI.')
 if(!note)note=L('한국노동패널 1~27차. 임금과 자산은 집단 통계이며 두 인물의 개인 기록이 아니다.','KLIPS, waves 1–27. Pay and wealth are group statistics. The two characters are fictional.')
 if(['people','overlap'].includes(id))note+=' '+L("오래 추적할 수 있었던 247명의 결과로, 세대 전체를 대표하지 않는다.","These 247 long-term respondents do not represent an entire generation.")
 info.append(note)
 body.append(info)
 if(!ref&&id==='paths')ref='chapter05.html'
 if(id==='people')ref='chapter01.html'
 if(!ref&&chapter>0&&chapter<=5)ref='chapter0'+chapter+'.html'
 if(['middle','wealth','stay','youth'].includes(id))ref='notes19.html?lang='+L('ko','en')+'#'+id
 if(ref)link(L('이 장면의 분석 기준','Scene notes'),ref)
 link(L('자료와 방법','Methods · KO'),'methods.html')
 link(L('뉴스와 지면 출처','News & newspapers · KO'),'sources.html')
 link(L('소득과 다음 세대','Income and youth'),'context12.html'+(en?'?lang=en':''))
 if(id!=='wealth')link(L('장별 분석과 전체 통계','Chapter tables and original text'),'long-story.html'+(en?'?lang=en':'')+'#'+(en?'en':'ko')+'-'+id)
 link(L('제작 노트','Production notes'),'cast.html')
 link(L('에필로그 집계','End tables · KO'),'epilogue.html')
}
