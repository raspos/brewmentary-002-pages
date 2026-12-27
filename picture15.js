// The screen masters contain corner labels. Restore the narrow strip under
// them using the matching columns immediately above and below each line.
// Neither a second decoder nor a readback of the full frame is necessary.
(()=>{
'use strict'
window.presentation15=(v,patch)=>{
 const ctx=patch.getContext('2d',{alpha:true})
 let reel=-1,frame=0,layout='',fade,poster
 const callback='requestVideoFrameCallback' in v
 function windowFor(t,m){
  if(reel===0){
   // The broadcast and newspaper credits are part of the archive. Only the
   // second line about the living-room set is moved into the source notes.
   if(t<10)return m?[30,92,310,132]:[66,78,304,111]
   if(t<15||t>=26&&t<31)return null
   if(t<26)return m?[29,31,181,78]:[68,41,190,83]
   if(t<39)return m?[28,31,317,78]:[68,41,296,83]
   return m?[28,31,139,78]:[68,41,155,83]
  }
  if(reel===1&&t<6)return m?[218,44,353,94]:[222,34,334,78]
  if(reel===11)return m?[152,44,449,94]:[168,34,413,78]
  const short=reel===2||reel===3&&t>=9&&t<26||reel===5&&t<27||reel===5&&t>=33||
              reel===6&&t<5||reel===7&&t<6||reel===8||reel===9&&t<6
  return m?[32,44,short?168:296,91]:[70,34,short?183:290,77]
 }
 function paint(t,img=v){
  if(reel<0)return
  const mobile=v.parentNode.dataset.framing==='tall'
  const zone=windowFor(t,mobile)
  if(!zone){patch.hidden=true;return}
  if(img===v&&v.readyState<2)return
  const w=mobile?864:1600,h=mobile?1080:900
  const [x,y,end,bottom]=zone,dx=end-x,dy=bottom-y
  const key=w+':'+zone
  if(key!==layout){
   layout=key
   patch.width=dx;patch.height=dy
   const fw='min(100cqw,'+(100*w/h)+'cqh)',fh='min(100cqh,'+(100*h/w)+'cqw)'
   Object.assign(patch.style,{
    left:'calc(50% - '+fw+' * '+(.5-x/w)+')',top:'calc(50% - '+fh+' * '+(.5-y/h)+')',
    width:'calc('+fw+' * '+dx/w+')',height:'calc('+fh+' * '+dy/h+')'
   })
   fade=ctx.createLinearGradient(0,0,0,dy)
   fade.addColorStop(0,'transparent');fade.addColorStop(1,'black')
  }
  const sx=(img.videoWidth||img.naturalWidth)/w,sy=(img.videoHeight||img.naturalHeight)/h
  if(!sx||!sy)return
  ctx.clearRect(0,0,dx,dy)
  ctx.globalCompositeOperation='source-over'
  ctx.drawImage(img,x*sx,(bottom-5)*sy,dx*sx,5*sy,0,0,dx,dy)
  ctx.globalCompositeOperation='destination-in'
  ctx.fillStyle=fade;ctx.fillRect(0,0,dx,dy)
  ctx.globalCompositeOperation='destination-over'
  ctx.drawImage(img,x*sx,y*sy,dx*sx,5*sy,0,0,dx,dy)
  patch.hidden=false
 }
 function cancel(){
  if(!frame)return
  if(callback)v.cancelVideoFrameCallback(frame)
  else cancelAnimationFrame(frame)
  frame=0
 }
 function tick(now,info){
  frame=0
  if(reel<0)return
  paint(info?.mediaTime??v.currentTime)
  if(!v.paused)start()
 }
 function start(){
  if(frame||reel<0)return
  frame=callback?v.requestVideoFrameCallback(tick):requestAnimationFrame(tick)
 }
 v.addEventListener('play',start)
 for(const event of ['loadeddata','seeked','pause'])v.addEventListener(event,()=>{
  if(v.paused)cancel()
  if(!v.seeking)paint(v.currentTime)
  if(!v.paused)start()
 })
 return index=>{
  cancel()
  reel=index
  patch.hidden=true
  if(reel<0)return
  if(v.readyState>=2)paint(v.currentTime)
  else{
   const im=poster=new Image()
   im.onload=()=>{if(im===poster&&reel===index&&v.readyState<2)paint(0,im)}
   im.src=v.poster
  }
  if(!v.paused)start()
 }
}
})()
