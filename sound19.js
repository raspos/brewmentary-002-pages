// One continuous score for the whole reading session. Only foley follows the reel.
(()=>{
'use strict'
window.makeSoundtrack13=video=>{
 const bed=new Audio(),fx=new Audio()
 bed.loop=true
 bed.preload=fx.preload='none'
 const cues=new Set([1,7,8,9,10])
 let scene='',reel=-1,cue=-1,enabled=false,held=false,browsing=false
 let context,gain,frame=0,target=0,fade=0
 let checkpoint=0,restore=null,retries=0,retry=0,watch=0,blocked=false
 let waiting=false

 // On iOS Safari the element's volume may be read-only. Route the same
 // element through a gain node when same-origin Web Audio is available.
 function connect(){
  try{bed.volume=.5;if(bed.volume===.5)return}catch{}
  const Graph=window.AudioContext||window.webkitAudioContext
  if(!Graph||!/^https?:$/.test(location.protocol))return
  try{
   context=new Graph()
   gain=context.createGain()
   gain.gain.value=0
   gain.connect(context.destination)
   context.createMediaElementSource(bed).connect(gain)
  }catch{
   context?.close().catch(()=>{})
   context=gain=null
  }
 }
 function level(to,seconds){
  if(to===target&&seconds)return
  target=to
  cancelAnimationFrame(frame)
  if(gain){
   const t=context.currentTime,p=gain.gain,from=p.value
   p.cancelScheduledValues(t)
   p.setValueAtTime(from,t)
   if(seconds)p.linearRampToValueAtTime(to,t+seconds)
   else p.setValueAtTime(to,t)
   return
  }
  if(!seconds){bed.volume=to;return}
  const from=bed.volume,start=performance.now()
  function step(){
   const x=Math.min(1,Math.max(0,(performance.now()-start)/(1000*seconds)))
   bed.volume=from+(to-from)*x
   if(x<1)frame=requestAnimationFrame(step)
  }
  frame=requestAnimationFrame(step)
 }
 function active(){
  return enabled&&!held&&!document.hidden&&scene&&scene!=='cover'&&scene!=='credits'
 }
 function mix(){
  if(!active())return
  if(browsing){level(.36,.8);return}
  if(reel===0){
   const t=video.currentTime
   if(t<8.5)level(.12,.15)
   else if(t<39)level(.28,1.5)
   else if(t<45.5)level(.40,3)
   else level(.68,Math.max(.25,48.7-t))
  }else if(scene==='samepay')level(.30,1.7)
  else if(scene==='epilogue')level(.90,2.5)
  else if(scene==='tomorrow')level(.69,2.5)
  else level(reel<0 ? .57 : cue>=0 ? .78 : .80,1.25)
 }
 function cancelRecovery(){
  clearTimeout(retry);retry=0
  clearTimeout(watch);watch=0
 }
 function halt(){
  clearTimeout(fade);fade=0
  cancelRecovery()
  bed.pause();fx.pause();level(0,0)
 }
 function playScore(){
  if(!active()||blocked||retry||bed.error||!bed.paused)return
  bed.play().catch(e=>{
   if(e.name==='NotAllowedError'&&active()&&bed.paused)blocked=true
  })
 }
 // Keep the same audio element and URL across retries. A media error must
 // never unmute a reel's baked-in music or start a second score.
 function recover(){
  if(!active()||blocked||retry||retries>=2)return
  if(bed.error&&bed.error.code!==2&&bed.error.code!==3)return
  const at=bed.currentTime
  retry=setTimeout(()=>{
   retry=0
   if(!active()||(!bed.error&&bed.currentTime>at+.1))return
   retries++
   restore=restore??checkpoint
   bed.load()
   // A pending seek before metadata is available sets the initial position.
   if(restore>0)try{bed.currentTime=restore}catch{}
   playScore()
  },retries?2200:500)
 }
 bed.addEventListener('error',recover)
 bed.addEventListener('loadedmetadata',()=>{
  if(restore===null)return
  if(Math.abs(bed.currentTime-restore)>.15)bed.currentTime=restore
  restore=null
 })
 bed.addEventListener('timeupdate',()=>{
  if(restore!==null||bed.error||bed.seeking||bed.readyState<2)return
  if(bed.currentTime>checkpoint+.1)retries=0
  checkpoint=bed.currentTime
 })
 // A short wait or a stalled download with a healthy buffer needs no reload.
 // Recheck the media clock only when playback actually waits for data.
 bed.addEventListener('waiting',()=>{
  if(!active()||watch||retry)return
  const at=bed.currentTime
  watch=setTimeout(()=>{
   watch=0
   if(active()&&!bed.paused&&bed.currentTime<=at+.1&&bed.readyState<3)recover()
  },6000)
 })
 bed.addEventListener('playing',cancelRecovery)
 function unlock(){
  if(!active())return
  if(context?.state==='suspended'||context?.state==='interrupted')context.resume().catch(()=>{})
  if(blocked){blocked=false;playScore()}
 }
 document.addEventListener('click',unlock,true)
 window.addEventListener('online',()=>{
  if(active()&&bed.error){retries=0;recover()}
 })
 function follow(){
  if(cue<0||!active()||browsing||waiting||video.paused||video.ended||video.seeking||
      (fx.duration&&video.currentTime>=fx.duration)){
   if(!fx.paused)fx.pause()
   return
  }
  if(fx.readyState&&Math.abs(fx.currentTime-video.currentTime)>.16)fx.currentTime=video.currentTime
  fx.playbackRate=video.playbackRate
  if(fx.paused&&!fx.ended&&!fx.error)fx.play().catch(()=>{})
 }
 function sync(id,index,on,paused,inMenu=false){
  const restarting=!enabled&&on
  if(reel!==index)waiting=false
  scene=id;reel=index;enabled=on;held=paused;browsing=inMenu
  video.muted=!on||index!==0||paused||inMenu||document.hidden
  if(!on||paused||!id||document.hidden||id==='cover'){
   halt()
   if(id==='cover'){
    retries=checkpoint=0;restore=null;blocked=false
    if(bed.src&&!bed.error)bed.currentTime=0
   }
   return
  }
  if(id==='credits'){
   fx.pause();cancelRecovery()
   if(!fade&&!bed.paused){
    level(0,6)
    fade=setTimeout(halt,6100)
   }
   return
  }
  clearTimeout(fade);fade=0
  if(!bed.src){
   connect()
   level(0,0)
   bed.preload='auto'
   bed.src='media/score15.m4a'
  }
  if(restarting){retries=0;blocked=false}
  unlock()
  if(bed.error)recover()
  else playScore()
  const next=cues.has(index)?index:-1
  if(next!==cue){
   fx.pause();cue=next
   if(cue>=0){
    fx.volume=(cue===7||cue===8) ? .65 : 1
    fx.src='media/foley13-'+cue+'.m4a'
   }
  }
  mix();follow()
 }
 video.addEventListener('timeupdate',()=>{if(reel===0)mix();else if(cue>=0)follow()})
 for(const event of ['pause','seeking','ended','ratechange'])video.addEventListener(event,follow)
 for(const event of ['playing','seeked'])video.addEventListener(event,()=>{waiting=false;follow()})
 video.addEventListener('waiting',()=>{waiting=true;fx.pause()})
 fx.addEventListener('loadedmetadata',follow)
 return {sync}
}
})()
