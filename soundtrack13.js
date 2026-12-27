// The bed follows the reading session. Only location sound follows a clip's clock.
(()=>{
'use strict'
window.makeSoundtrack13=video=>{
 const bed=new Audio(),fx=new Audio()
 bed.preload=fx.preload='none'
 bed.loop=true
 const cues=new Set([1,7,8,9,10])
 let context,gain,source,frame=0,fade=0,target=0
 let enabled=false,held=false,browsing=false,scene='',reel=-1,cue=-1,failed=false
 // Keep a single media clock wherever a volume envelope is supported.
 // Use Web Audio on platforms that reserve element volume for system controls.
 function connect(){
  bed.volume=.5
  if(bed.volume===.5)return
  const AudioGraph=window.AudioContext||window.webkitAudioContext
  if(!/^https?:$/.test(location.protocol)||!AudioGraph)return
  try{
   context=new AudioGraph()
   gain=context.createGain()
   gain.gain.value=0
   gain.connect(context.destination)
   source=context.createMediaElementSource(bed)
   source.connect(gain)
  }catch{
   context?.close().catch(()=>{});context=gain=null
  }
 }
 function level(to,seconds){
  if(to===target&&seconds)return
  target=to
  cancelAnimationFrame(frame)
  if(gain){
   const t=context.currentTime,p=gain.gain
   const from=p.value
   p.cancelScheduledValues(t);p.setValueAtTime(from,t)
   p.linearRampToValueAtTime(to,t+seconds)
  }else if(!seconds)bed.volume=to
  else{
   const from=bed.volume,start=performance.now()
   function step(){
    const x=Math.min(1,Math.max(0,(performance.now()-start)/(1000*seconds)))
    bed.volume=from+(to-from)*x
    if(x<1)frame=requestAnimationFrame(step)
   }
   frame=requestAnimationFrame(step)
  }
 }
 function halt(){
  clearTimeout(fade)
  bed.pause();fx.pause();level(0,0)
 }
 function fallback(){
  failed=true;halt()
  video.muted=!enabled||reel<0
 }
 bed.addEventListener('error',fallback)
 function mix(){
  if(!enabled||held||failed||scene==='credits')return
  // Keep the same score under the anchor, then bring it forward under the
  // images. The menu holds the picture only, so music continues while reading.
  if(browsing){level(.48,.75);return}
  if(reel===0){
   const t=video.currentTime
   if(t<8.5)level(.12,.15)
   else if(t<39)level(.28,1.5)
   else if(t<45.5)level(.40,3)
   else level(1,Math.max(.25,48.7-t))
  }else level(scene==='tomorrow' ? .85 : cue>=0 ? .78 : 1,1.25)
 }
 function follow(){
  if(cue<0||failed||held||browsing||!enabled||video.paused||video.ended||video.seeking){
   if(!fx.paused)fx.pause()
   return
  }
  if(fx.duration&&video.currentTime>=fx.duration){if(!fx.paused)fx.pause();return}
  if(fx.readyState&&Math.abs(fx.currentTime-video.currentTime)>.16)fx.currentTime=video.currentTime
  fx.playbackRate=video.playbackRate
  if(fx.paused&&!fx.ended)fx.play().catch(()=>{})
 }
 function sync(id,index,on,paused,inMenu=false){
  browsing=inMenu
  scene=id;reel=index;enabled=on;held=paused
  video.muted=!on||index!==0
  clearTimeout(fade)
  if(!on||paused||!id||document.hidden||id==='cover'){
   halt()
   if(id==='cover'&&bed.src)bed.currentTime=0
   return
  }
  if(id==='credits'){
   fx.pause()
   level(0,6)
   fade=setTimeout(halt,6100)
   return
  }
  if(bed.error){fallback();return}
  if(!bed.src){
   connect()
   level(0,0)
   bed.src='media/score15.m4a'
  }
  if(context?.state==='suspended'||context?.state==='interrupted')context.resume().catch(()=>{})
  if(bed.paused){
   failed=false
   bed.play().catch(e=>{if(e.name!=='AbortError')fallback()})
  }
  const next=cues.has(index)?index:-1
  if(next!==cue){
   fx.pause();cue=next
   if(cue>=0){fx.volume=(cue===7||cue===8) ? .65 : 1;fx.src='media/foley13-'+cue+'.m4a'}
  }
  mix();follow()
 }
 video.addEventListener('timeupdate',()=>{if(reel===0)mix();else if(cue>=0)follow()})
 for(const event of ['playing','pause','seeking','seeked','ended','ratechange'])video.addEventListener(event,follow)
 video.addEventListener('waiting',()=>fx.pause())
 fx.addEventListener('loadedmetadata',follow)
 return {sync}
}
})()
