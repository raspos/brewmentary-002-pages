/* Opening a single floor. All values are KLIPS respondent aggregates, in nominal 10,000 KRW or %. */
// Compile the dwelling once while the reader is still at the dinner table.
// The next scene takes ownership of the canvas, or a jump releases it.
(()=>{
let pending=null,warmup=0
window.primeSpace03=on=>{
 clearTimeout(warmup)
 if(!on){
  pending?.canvas.getContext('webgl2')?.getExtension('WEBGL_lose_context')?.loseContext()
  pending=null
 }else if(!pending){
  warmup=setTimeout(()=>{
   if(document.hidden||!document.querySelector('.stage.ready[data-scene=contract]'))return
   const canvas=document.createElement('canvas')
   try{
    const draw=window.Dwelling.create(canvas)
    draw({front:true,block:true,night:1})
    pending={canvas,draw}
   }catch{ /* The actual scene retries, with a still image if WebGL is unavailable. */ }
  },1800)
 }
}
window.buildSpace03=function buildSpace03(host,en=false){
 const L=(ko,english)=>en?english:ko
 const ui=document.createElement('div')
 ui.className='s03';ui.lang=en?'en':'ko'
 const $=q=>ui.querySelector(q),all=q=>Array.from(ui.querySelectorAll(q))
 const root=window.housing,group=g=>root.filter(r=>r.group===g).sort((a,b)=>a.year-b.year)
 const series=[group('lower'),group('upper')],years=series[0].map(r=>r.year),last=years.length-1
 const colors=['#a6cbdc','#f2c4a0']
 const metrics=[
  ['owner_pct',L('자가','Owned'),L('가구가 소유한 집에 산 비율','Living in an owned home')],
  ['jeonse_pct',L('전세','Jeonse'),L('전셋집에 산 비율','Living on a lump-sum lease')],
  ['monthly_pct',L('월세','Rent'),L('월셋집에 산 비율','Paying monthly rent')],
  ['other_pct',L('기타','Other'),L('그 밖의 주거 형태','Other housing arrangements')],
  ['net_median',L('순자산','Wealth'),L('가구 주요 순자산','Household net wealth')]
 ]
 const spots=[
  [L('집값·보증금','Home'),L('사는 집','Home'),[-2.95,-3.05,.67],[.35,.335,5.8,-2.04,-1.58,.78,.045],
   L('가구가 소유한 집이면 시가를, 빌려 사는 집이면 맡긴 보증금을 넣었다.','Count the home’s market value if owned, or the deposit paid if rented.')],
  [L('다른 부동산','Property'),L('다른 부동산','Other property'),[1.54,3.16,1.04],[-.38,1.07,6.15,1.78,1.72,.74,.022],
   L('사는 집 외에 보유한 부동산의 시가와 다른 곳을 빌리며 맡긴 보증금을 더했다.','Add the value of other property and deposits the household paid to rent other places.')],
  [L('금융자산','Financial assets'),L('금융자산','Financial assets'),[-1.49,1.37,.97],[-.22,.55,5.15,-1.55,1.66,.95,.047],
   L('함께 사는 가구원의 예금과 주식 등 금융자산을 더했다. 자동차는 포함하지 않았다.','Add financial assets, including deposits and shares, across the household. Cars are excluded.')],
  [L('부채','Debt'),L('부채 잔액','Debt outstanding'),[2.68,.15,1.03],[.42,.485,5.23,2.68,-.73,.89,.043],
   L('조사 당시 남은 빚을 뺐다. 이렇게 구한 가구별 순자산을 크기순으로 놓고 가중중앙값을 찾았다.','Subtract debt still owed at the interview. Then find the weighted median of household balances.')]
 ]
 const svg=d=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+d+'"/></svg>'
 const nav=(field,items)=>items.map((t,i)=>'<button type="button" data-'+field+'="'+i+'">'+t+'</button>').join('')
 const icon=(key,title,path)=>'<button type="button" data-'+key+' aria-label="'+title+'" title="'+title+'">'+svg(path)+'</button>'
 const guide=L('가상 모형을 돌려 보세요. 집 안의 점을 누르면 가구의 순자산 계산법을 볼 수 있습니다.','Drag to turn this model. Tap a point to see how we calculated household net wealth.')
 const roomLabel=L('아파트 단면 모형. 드래그하거나 방향키로 회전합니다.','Apartment cutaway. Drag or use the arrow keys to rotate.')
 ui.innerHTML=`<div class="s03-sheet">
 <div class="s03-space">
  <div class="s03-stage">
   <canvas data-grid aria-hidden="true"></canvas>
   <canvas data-paint tabindex="0" aria-label="${roomLabel}"></canvas>
   <canvas data-wash aria-hidden="true" hidden></canvas>
   <img class="s03-still" alt="${L('가상의 아파트 단면','Fictional apartment section')}" hidden>
   ${spots.map(([label,title],i)=>'<button type="button" class="s03-pin" data-spot="'+i+'" aria-label="'+label+'" hidden><i></i><span>'+title+'</span></button>').join('')}
   <div class="s03-mode" role="group" aria-label="${L('모형 시점','Camera')}">
    ${nav('view',[L('외벽','Facade'),L('단면','Cutaway'),L('평면','Plan')])}
    <button type="button" class="s03-light"></button>
   </div>
  </div>
  <div class="s03-ledger">
   <div class="s03-terms" role="group" aria-label="${L('가구 주요 순자산의 구성','Components of household net wealth')}">
    ${spots.map(([label],i)=>(i?'<b aria-hidden="true">'+(i===3?'−':'+')+'</b>':'')+'<button type="button" data-term="'+i+'">'+label+'</button>').join('')}
   </div>
   <p class="s03-legend" aria-live="polite">${guide}</p>
  </div>
 </div>
 <div class="s03-numbers">
  <div class="s03-time">
   <output></output>
   ${icon('prev',L('이전 해','Previous year'),'M15 5l-7 7 7 7')}
   ${icon('run',L('연도별 재생','Play years'),'M7 4l13 8-13 8z')}
   ${icon('next',L('다음 해','Next year'),'M9 5l7 7-7 7')}
  </div>
  <div class="s03-metric" role="group" aria-label="${L('비교 항목','Measure')}">${nav('metric',metrics.map(m=>m[1]))}</div>
  <h2></h2>
  <div class="s03-values"><div><span></span><b></b></div><div><span></span><b></b></div></div>
  <div class="s03-plot">
   <canvas aria-hidden="true"></canvas>
   <input type="range" step="1" min="${years[0]}" max="${years[last]}" aria-label="${L('조사 연도','Survey year')}">
  </div>
  <p class="s03-note"><span></span>${L('2024년 가구 주요 순자산으로 집단 구분','Groups by 2024 household net wealth')} · <a href="chapter03.html" target="_blank" rel="noopener" hreflang="ko">${L('검산 ↗','Notes (KO) ↗')}</a></p>
 </div></div>`
 clearTimeout(warmup)
 const prepared=pending;pending=null
 if(prepared){
  const slot=$('[data-paint]')
  for(const {name,value} of slot.attributes)prepared.canvas.setAttribute(name,value)
  slot.replaceWith(prepared.canvas)
 }
 host.append(ui)
 const stage=$('.s03-stage'),layer=$('[data-grid]'),cv=$('[data-paint]'),wash=$('[data-wash]'),plot=$('.s03-plot canvas'),range=$('.s03-plot input')
 const pins=all('[data-spot]'),terms=all('[data-term]'),views=all('[data-view]'),tabs=all('[data-metric]'),labels=all('.s03-values div')
 const reduce=matchMedia('(prefers-reduced-motion: reduce)'),clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v))
 const ease=t=>t*t*(3-2*t),mix=(a,b,t)=>a+(b-a)*t
 let stopped=false,index=last,metric=0,clock=0,graphFrame=0,drawFrame=0,tick=0
 const unit=(n,u)=>n+'<small>'+u+'</small>'
 const format=(n,key)=>{
  if(key<4)return unit(n.toFixed(1),'%')
  if(en)return unit('₩'+(n/100).toLocaleString('en-US'),'m')
  const whole=Math.floor(n/10000),rest=n%10000
  return (whole?unit(whole,rest?'억 ':'억 원'):'')+(rest?unit(rest.toLocaleString('ko-KR'),'만 원'):'')
 }
 function fit(canvas,maxWidth){
  let w=canvas.clientWidth,h=canvas.clientHeight
  let f=Math.min(devicePixelRatio||1,2,maxWidth/Math.max(1,w,h))
  let width=Math.max(1,Math.round(w*f)),height=Math.max(1,Math.round(h*f))
  if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height}
  return f
 }
 function ctxOf(canvas){let c=canvas.getContext('2d');c.setTransform(canvas.width/Math.max(1,canvas.clientWidth),0,0,canvas.height/Math.max(1,canvas.clientHeight),0,0);c.clearRect(0,0,canvas.clientWidth,canvas.clientHeight);return c}
 function trace(c,pts,stroke,w=1,dash=[]){
  c.beginPath();for(const [x,y] of pts)c.lineTo(x,y)
  c.lineWidth=w;c.strokeStyle=stroke;c.setLineDash(dash);c.stroke();c.setLineDash([])
 }
 function ring(c,x,y,r,col,fill=true){c.beginPath();c.arc(x,y,r,0,Math.PI*2);if(fill){c.fillStyle=col;c.fill()}else{c.lineWidth=1;c.strokeStyle=col;c.stroke()}}
 function chart(amount=1){
  const c=ctxOf(plot),w=plot.clientWidth,h=plot.clientHeight
  if(w<50||h<40)return
  const pad=metric===4&&en?66:w<360?40:54,bottom=h-(h<68?15:22),right=w-(w>430?20:16)
  const start=8,max=metric===4?50000:100,X=i=>pad+i*(right-pad)/last,Y=n=>bottom-(n/max)*(bottom-start)
  const font=Math.round(clamp(w*.029,11,15))
  c.font='450 '+font+'px Pretendard,P,system-ui,sans-serif'
  c.textAlign='right';c.textBaseline='middle';c.fillStyle='#a2b3ba'
  for(let f of h<90?[0,1]:[0,.5,1]){
   let y=Y(max*f)
   trace(c,[[pad,y],[right,y]],'#a6cbdc40',1,f?[2,4]:[])
   const val=f===0?'0':metric!==4?100*f+'%':en?'₩'+500*f+'m':5*f+'억'
   c.fillText(val,pad-7,y)
  }
  c.textAlign='center'
  years.forEach((yr,i)=>{
   if([0,4,8,last].includes(i))c.fillText(yr,X(i),h-7)
   trace(c,[[X(i),bottom],[X(i),bottom+3]],'#fff7e852')
  })
  c.save();c.beginPath();c.rect(pad-8,0,(right-pad+16)*amount,h);c.clip()
  let x=X(index)
  trace(c,[[x,start-2],[x,bottom+2]],'#fff7e8af',1)
  series.forEach((rows,j)=>{
   let pts=rows.map((r,i)=>[X(i),Y(r[metrics[metric][0]])])
   trace(c,pts,colors[j],2,j?[]:[6,3])
   for(const [mx,my] of pts)ring(c,mx,my,1.7,colors[j])
   let y=pts[index][1];ring(c,x,y,8,colors[j]+'42');ring(c,x,y,4.8,'#060e13');ring(c,x,y,3.6,colors[j])
  })
  c.restore()
  range.style.left=(pad-.5)+'px';range.style.width=(right-pad+1)+'px'
 }
 function dataChange(animate=false){
  cancelAnimationFrame(graphFrame)
  const year=years[index],net=metric===4
  range.value=year;$('output').textContent=year
  $('[data-prev]').disabled=index===0;$('[data-next]').disabled=index===last
  tabs.forEach((tab,i)=>tab.setAttribute('aria-pressed',i===metric))
  $('.s03-numbers').toggleAttribute('data-wealth',net)
  $('.s03-numbers h2').textContent=metrics[metric][2]
  const desc=[year,metrics[metric][2]]
  labels.forEach((el,j)=>{
   let row=series[j][index],count=row[net?'net_n':'tenure_n']
   el.firstElementChild.textContent=(j?L('상위','Top'):L('하위','Bottom'))+' 25%  ·  '+count+L('명',' people')
   el.lastElementChild.innerHTML=format(row[metrics[metric][0]],metric);desc.push(el.firstElementChild.textContent+' · '+el.lastElementChild.textContent)
  })
  range.setAttribute('aria-valuetext',desc.join(', '))
  range.title=L('그래프를 끌어 연도 이동','Drag across the graph to change the year')
  $('.s03-note span').textContent=L('한국노동패널 · 연도별 응답자의 ','KLIPS · Annual samples · ')+(net?L('가중중앙값, 명목액','Weighted medians, nominal KRW'):L('가중 비율','Weighted shares'))
  const t0=performance.now()
  function enter(t){
   const phase=clamp((t-t0)/730)
   chart(1-Math.pow(1-phase,3))
   if(phase<1&&!stopped)graphFrame=requestAnimationFrame(enter)
  }
  if(animate&&!reduce.matches)graphFrame=requestAnimationFrame(enter);else chart()
 }
 function playback(run=false){
  clearInterval(clock);clock=0
  let btn=$('[data-run]'),title=run?L('일시 정지','Pause'):L('연도별 재생','Play years')
  btn.setAttribute('aria-label',title);btn.title=title
  btn.innerHTML=svg(run?'M6 4h4v16H6zM14 4h4v16h-4z':'M7 4l13 8-13 8z')
  if(!run)return
  if(index===last){index=0;dataChange()}
  clock=setInterval(()=>{index++;dataChange();if(index>=last)playback()},940)
 }
 $('[data-run]').onclick=()=>playback(!clock)
 $('[data-prev]').onclick=()=>{playback();index=Math.max(0,index-1);dataChange()}
 $('[data-next]').onclick=()=>{playback();index=Math.min(last,index+1);dataChange()}
 range.oninput=()=>{playback();index=years.indexOf(+range.value);dataChange()}
 tabs.forEach((tab,i)=>tab.onclick=()=>{playback();metric=i;dataChange(true)})

 // Mirror model.js's lens for the floor grid, callouts and exploded section.
 const presets=[
  [0,.032,16.9,0,-3.4,1.15,.002],
  [.55,.676,11.6,0,0,.81,.013],
  [0,Math.PI/2,8.8,0,0,0,0]
 ]
 let camera=presets[0].concat(1),view=1,spot=-1,night=0,draw=null,failed=false,drag=null
 function paint(){
  if(failed||stopped)return
  const W=cv.clientWidth,H=cv.clientHeight
  if(!W||!H)return
  let [yaw,pitch,scale,tx,ty,tz,lens,dark]=camera
  const isFront=view===0
  if(view===1&&spot<0){
   // A shallower view keeps the rooms tappable on a short stage.
   const wide=clamp((W/H-1.26)/.62)
   pitch*=1-.26*wide;yaw*=1-.22*wide;scale*=1-.22*wide
  }
  const lead=Math.min(42,H*.17),off=-lead/H
  const span=Math.max(scale*H/(H-lead),scale*(view===2?1.21:1.14)*H/W)
  draw({yaw,pitch,target:[tx,ty,tz],perspective:lens,span,night:dark,block:isFront,front:isFront,offset:[0,off]})
  const ca=Math.cos(yaw),sa=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch)
  function project(x,y,z){
   x-=tx;y-=ty;z-=tz
   let a=x*ca+y*sa,d=y*ca-x*sa,h=d*sp+z*cp,q=d*cp-z*sp
   let k=H/span/(1+q*lens)
   return [W*.5+a*k,H*.5*(1-off)-h*k]
  }
  const g=ctxOf(layer)
  if(!isFront){
   const radial=g.createRadialGradient(W/2,H*.53,0,W/2,H*.53,Math.max(W,H)*.63)
   radial.addColorStop(0,'#a6cbdc66');radial.addColorStop(.68,'#a6cbdc1c');radial.addColorStop(1,'#a6cbdc00')
   for(let i=-10;i<=10;i++){
    trace(g,[project(i,-10,-.4),project(i,10,-.4)],radial,.66)
    trace(g,[project(-10,i,-.4),project(10,i,-.4)],radial,.66)
   }
   const slab=z=>[[-4.36,-3.76],[4.36,-3.76],[4.36,3.76],[-4.36,3.76],[-4.36,-3.76]].map(([x,y])=>project(x,y,z))
   if(spot<0&&view===1){
    const low=slab(-.98),high=slab(3.07)
    trace(g,high,'#b6dbeb47',1,[3,4]);trace(g,low,'#b6dbeb59')
    for(let i=0;i<4;i++)trace(g,[low[i],high[i]],'#b6dbeb33',1,[2,3])
    trace(g,slab(-.76),'#b6dbeb2f')
   }
   if(view===2&&pitch>1.52){
    const right=project(4.36,0,0)[0],bottom=project(0,-3.76,0)[1]
    g.fillStyle='#a6cbdc';g.textAlign='center';g.font='12px Pretendard,P,sans-serif'
    if(bottom+12<H)g.fillText('8.60 m',W/2,Math.min(H-3,bottom+15))
    if(right+18<W){g.translate(right+16,H*.5*(1-off));g.rotate(Math.PI/2);g.fillText('7.40 m',0,0)}
   }
  }
  pins.forEach((pin,i)=>{
   const [x,y]=project(...spots[i][2])
   pin.hidden=isFront||x<17||x>W-17||y<36||y>H-15||(spot>=0&&i!==spot)
   pin.style.left=x+'px';pin.style.top=y+'px'
  })
 }
 function stopMotion(){
  cancelAnimationFrame(drawFrame);drawFrame=0;wash.hidden=true
 }
 function glide(destination,ms=720,fade=false){
  stopMotion()
  const from=camera.slice(),startTime=performance.now()
  if(reduce.matches||!ms||failed){camera=destination.slice();paint();return}
  if(fade){wash.hidden=false;wash.style.opacity='1'}
  function move(t){
   if(stopped)return
   const ratio=clamp((t-startTime)/ms),u=ease(ratio)
   camera=destination.map((v,i)=>mix(from[i],v,u))
   if(fade){
    const focus=ease(clamp(ratio*1.75))
    wash.style.opacity=String(1-focus)
    wash.style.transform='scale('+(1+focus*.32)+')'
   }
   paint()
   if(ratio<1)drawFrame=requestAnimationFrame(move)
   else stopMotion()
  }
  drawFrame=requestAnimationFrame(move)
 }
 function caption(){
  views.forEach((el,i)=>el.setAttribute('aria-pressed',view===i))
  for(const controls of [pins,terms])controls.forEach((el,i)=>el.setAttribute('aria-pressed',spot===i))
  stage.toggleAttribute('data-facade',view===0)
  stage.toggleAttribute('data-close',spot>=0)
  const time=$('.s03-light')
  time.innerHTML=night?svg('M5 12a7 7 0 1 1 14 0a7 7 0 1 1-14 0M12 1v1M12 22v1M1 12h1M22 12h1M4 4l1 1M19 19l1 1M4 20l1-1M19 5l1-1')+L('낮으로','Day'):svg('M21 13a9 9 0 0 1-10-10A9 9 0 1 0 21 13Z')+L('밤으로','Night')
  $('.s03-legend').textContent=spot>=0?spots[spot][4]:failed?L('가상 모형의 단면 이미지다. 항목을 눌러 순자산 계산법을 살펴보세요.','Still section of a fictional home. Select a term to see the calculation.'):view===0?L('불이 켜진 집 중 어느 집이 자가일까. 단면을 열고 가구의 장부를 살펴보자.','Which of these homes are owner-occupied? Open the cutaway to explore household accounts.'):guide
 }
 function change(mode,id=-1,duration){
  clearTimeout(tick);drag=null
  let fade=(view===0)!==(mode===0)
  if(fade&&!failed&&!reduce.matches){
   paint();wash.width=cv.width;wash.height=cv.height
   wash.getContext('2d').drawImage(cv,0,0)
  }
  if(mode===0)night=1
  else if(view===0)night=0
  view=mode;spot=id
  caption()
  const preset=id<0?presets[view]:spots[id][3]
  glide(preset.concat(night),duration,fade)
 }
 function focus(i){
  const next=spot===i?-1:i
  if(next>=0&&metric!==4){playback();metric=4;dataChange(true)}
  change(1,next,document.body.classList.contains('continuous')?1350:720)
 }
 for(const controls of [pins,terms])controls.forEach((btn,i)=>btn.onclick=()=>focus(i))
 views.forEach((btn,i)=>btn.onclick=()=>change(i))
 $('.s03-light').onclick=()=>{
  clearTimeout(tick);night=1-night
  const to=camera.slice();to[7]=night;caption();glide(to,540)
 }
 function rotate(dx,dy){
  stopMotion();clearTimeout(tick)
  camera[0]=clamp(camera[0]+dx,view===0?-.33:-1.17,view===0?.33:1.17)
  camera[1]=clamp(camera[1]+dy,.03,view===0?.20:Math.PI/2)
  if(view===2){view=1;caption()}
  paint()
 }
 cv.onpointerdown=e=>{
  if(e.button!==0||drag)return
  clearTimeout(tick);stopMotion()
  cv.setPointerCapture(e.pointerId);drag={x:e.clientX,y:e.clientY,id:e.pointerId,moved:false}
 }
 cv.onpointermove=e=>{
  if(drag?.id!==e.pointerId)return
  let x=e.clientX-drag.x,y=e.clientY-drag.y
  if(!drag.moved&&Math.abs(x)+Math.abs(y)<4)return
  drag.x=e.clientX;drag.y=e.clientY;drag.moved=true;rotate(x*.007,y*.006)
 }
 cv.onpointerup=e=>{
  if(drag?.id!==e.pointerId)return
  if(!drag.moved&&(spot>=0||view===0))change(1)
  drag=null
 }
 cv.onlostpointercapture=()=>{drag=null}
 cv.onkeydown=e=>{
  const v={ArrowLeft:[-.12,0],ArrowRight:[.12,0],ArrowUp:[0,.12],ArrowDown:[0,-.12]}[e.key]
  if(v){e.preventDefault();e.stopPropagation();rotate(...v)}
  if(e.key==='Home'){e.preventDefault();e.stopPropagation();change(1)}
 }
 function fallback(){
  failed=true;stopMotion();clearTimeout(tick)
  cv.hidden=layer.hidden=true
  views.concat($('.s03-light')).forEach(btn=>btn.hidden=true)
  pins.forEach(btn=>btn.hidden=true)
  const img=$('.s03-still');img.src='media/ch3-room.webp';img.hidden=false
  caption()
 }
 function size(){
  if(stopped)return
  if(!failed){
   fit(layer,1440);fit(cv,1680)
   paint()
  }
  fit(plot,1440);chart()
 }
 cv.addEventListener('webglcontextlost',fallback)
 try{
  draw=prepared?.draw||window.Dwelling.create(cv)
  if(cv.getContext('webgl2').isContextLost())fallback()
 }catch{fallback()}
 if(!failed){
  if(!reduce.matches){view=0;night=1}
  else camera=presets[1].concat(night)
 }
 caption();dataChange();size()
 const observer=new ResizeObserver(size)
 observer.observe(stage);observer.observe(plot)
 if(view===0)tick=setTimeout(()=>change(1,-1,1600),1250)
 dataChange(true)
 return ()=>{
  stopped=true;clearTimeout(tick);clearInterval(clock)
  stopMotion();cancelAnimationFrame(graphFrame);observer.disconnect()
  cv.removeEventListener('webglcontextlost',fallback)
  if(draw)cv.getContext('webgl2')?.getExtension('WEBGL_lose_context')?.loseContext()
  ui.remove()
 }
}
})()
