(()=>{
 const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)]
 const query=new URLSearchParams(location.search),en=query.get('lang')==='en',L=(ko,eng)=>en?eng:ko
 document.documentElement.lang=L('ko','en')
 if(en){
  document.title='A place to call home · 3D | databrew'
  all('[data-en]').forEach(node=>node.textContent=node.dataset.en)
  all('a.home').forEach(link=>link.href+='&lang=en')
  $('#language').textContent='한국어';$('#language').lang='ko'
  $('#flat').alt='Fictional apartment with an open living room, bedroom and kitchen.'
  for(const [el,name] of Object.entries({'#gl':'Apartment section. Rotate with arrow keys. Zoom using plus and minus.', '.rail':'Zoom','#in':'Zoom in','#out':'Zoom out','#prev':'Previous year','#next':'Next year','#year':'Survey year'}))$(el).setAttribute('aria-label',name)
 }
 const range=$('#year'),num=(val)=>val.toLocaleString('ko-KR')
 const money=v=>en?'₩'+(v/100).toLocaleString('en-US')+'m':(v>=10000?Math.floor(v/10000)+'억 ':'')+(v%10000?num(v%10000)+'만 ':'')+'원'
 const people=v=>num(v)+L('명',' people')
 function update(yr){
  let y=Math.min(2019,Math.max(2008,Number(yr)||2008))
  range.value=y;range.style.setProperty('--value',(y-2008)*100/11+'%')
  $('#date').textContent=y
  $('#next').disabled=y>=2019;$('#prev').disabled=y<=2008
  $('#more').href='timeline.html?year='+y+(en?'&lang=en':'')
  all('[data-year]').forEach(q=>{q.style.left=(+q.dataset.year-2008)*100/11+'%';q.classList.toggle('active',Number(q.dataset.year)===y)})
  const rows=['lower','upper'].map(group=>window.housing.find(o=>o.year===y&&o.group===group))
  const cols=[['owner_pct','자가','Owner-occupied'],['jeonse_pct','전세','Jeonse'],['monthly_pct','월세','Monthly rent'],['other_pct','기타','Other'],['tenure_n','응답자','Respondents']]
  $('#tenure').innerHTML=cols.map(([key,ko,eng])=>'<tr><th scope="row">'+L(ko,eng)+'</th>'+rows.map((r,i)=>'<td>'+(key==='tenure_n'?num(r[key])+L('명',''):'<span style="width:'+r[key]+'%;background:var(--'+(i?'p':'blue')+')"></span>'+r[key].toFixed(1)+'%')+'</td>').join('')+'</tr>').join('')
  $('#wealth').innerHTML=rows.map((row,i)=>'<div class="amount"><span class="'+row.group+'">'+(i?L('상위','Top'):L('하위','Bottom'))+' 25%　<small>'+people(row.net_n)+'</small></span><b>'+money(row.net_median)+'</b></div>').join('')
 }
 $('#prev').onclick=()=>update(+range.value-1);$('#next').onclick=()=>update(+range.value+1)
 range.oninput=()=>update(range.value)
 all('[data-year]').forEach(q=>q.onclick=()=>update(q.dataset.year))
 update(query.get('year'))
 $('#language').onclick=()=>{query.set('lang',en?'ko':'en');query.set('year',range.value);location.search=query.toString()}
 const cv=$('#gl'),views=all('.views button')
 let draw,handle=0,lost=false
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const presets=[
  [.588,.722,1,0,0,.69,.015,0],
  [.251,.237,2.45,-1.94,-1.52,1.04,.086,0],
  [0,Math.PI/2,1,0,0,0,0,0]
 ]
 let state=presets[0].slice(),mode=0
 function paint(){
  if(lost)return
  let [yaw,pitch,zoom,x,y,z,perspective,night]=state,aspect=cv.width/cv.height
  let span=Math.max(11.69,13.6/aspect)/zoom
  draw({yaw,pitch,span,target:[x,y,z],perspective,night})
  let m=cv.clientHeight/span*2
  $('.measure i').style.width=m+'px'
  $('.measure span').textContent='2 m'
 }
 function abort(){
  lost=true;cv.hidden=true;$('#flat').hidden=false
  all('.studio button').forEach(b=>b.disabled=true)
  $('#guide').textContent=L('3D를 사용할 수 없어 단면 이미지를 표시합니다.','A still section is shown because WebGL2 is unavailable.')
 }
 function size(){
  const scale=Math.min(2,window.devicePixelRatio||1,1740/Math.max(1,cv.clientWidth))
  cv.width=Math.max(1,Math.round(cv.clientWidth*scale));cv.height=Math.max(1,Math.round(cv.clientHeight*scale));paint()
 }
 function go(p,duration=600){
  const t0=performance.now(),a=state.slice()
  cancelAnimationFrame(handle)
  function step(t){
   let v=reduced.matches||!duration?1:Math.max(0,Math.min(1,(t-t0)/duration))
   let u=v*v*(3-2*v);state=p.map((n,i)=>a[i]+(n-a[i])*u)
   paint()
   if(v<1)handle=requestAnimationFrame(step)
  }
  step(t0)
 }
 function select(i,reset=false){
  mode=i
  views.forEach((btn,j)=>btn.setAttribute('aria-pressed',j===i))
  let p=presets[i].slice()
  if(reset)$('#light').setAttribute('aria-pressed','false')
  p[7]=$('#light').getAttribute('aria-pressed')==='true'?1:0
  go(p,744)
 }
 function zoom(q){let a=state.slice();a[2]=Math.min(3.65,Math.max(.75,a[2]*q));go(a,165)}
 function rotate(x,y){
  cancelAnimationFrame(handle)
  state[0]=Math.min(1.25,Math.max(-1.25,state[0]+x))
  state[1]=Math.min(Math.PI/2,Math.max(.045,state[1]+y))
  paint()
 }
 views.forEach((b,i)=>b.onclick=()=>select(i))
 $('#light').onclick=()=>{let a=state.slice();a[7]=+($('#light').getAttribute('aria-pressed')!=='true');$('#light').setAttribute('aria-pressed',!!a[7]);go(a,655)}
 $('#reset').onclick=()=>select(0,true);$('#in').onclick=()=>zoom(1.21);$('#out').onclick=()=>zoom(1/1.21)
 let start=null
 cv.onpointerdown=e=>{if(start)return;cv.setPointerCapture(e.pointerId);start=[e.clientX,e.clientY,e.pointerId]}
 cv.onpointermove=e=>{
  if(!start||start[2]!==e.pointerId)return
  rotate((e.clientX-start[0])*.006,(e.clientY-start[1])*.005);start=[e.clientX,e.clientY,e.pointerId]
 }
 cv.onlostpointercapture=()=>start=null
 cv.onkeydown=e=>{
  let a={'ArrowLeft':[-.13,0],'ArrowRight':[.13,0],'ArrowUp':[0,.105],'ArrowDown':[0,-.105]}[e.key]
  if(a){e.preventDefault();rotate(...a)}
  if(['+','=','-'].includes(e.key)){e.preventDefault();zoom(e.key==='-'?1/1.21:1.21)}
  if(e.key==='Home'){e.preventDefault();select(0,true)}
 }
 cv.addEventListener('webglcontextlost',abort)
 try{draw=Dwelling.create(cv);size();new ResizeObserver(size).observe(cv.parentElement)}catch(err){abort()}
})()
