// The reading clock belongs to journey.js. This file only scores that clock
// for a paragraph or a selected data point, without running another timer.
(()=>{
'use strict'
const beats={
 people:[.32,.53,.73],return:[.30,.50,.70],jobs:[.57],earn:[.31,.60],
 owners:[.38],overlap:[.24,.74],middle:[.19,.27,.36,.45,.70],
 youth:[.54],space:[.18,.36,.54,.72],paths:[.12,.23,.34,.45,.56,.72,.86]
}
const copy=host=>host.querySelector('.passage-copy,.edition-copy')
const time=(node,en)=>{
 const value=node?.innerText?.trim()||''
 return en?value.split(/\s+/).filter(Boolean).length/3.05:value.replace(/\s+/g,'').length/7.2
}
function lengthFor(host,en){
 const block=copy(host)
 if(!block)return 0
 const picture=!!host.querySelector('.inkroom')
 const words=[...block.querySelectorAll('h2,p,dl')].reduce((n,row)=>n+time(row,en),0)
 return Math.max(picture?12:10,Math.min(28,words+(picture?3.8:2.35)))
}
function stage(host,ms,en){
 const block=copy(host),tail=block?.querySelector('p+p')
 if(!tail)return null
 const lead=block.querySelector('p')
 const paper=!!host.querySelector('.inkroom')
 const first=paper?1200:720
 // Leave the final thought on screen long enough to finish it before moving on.
 const delay=Math.min(ms*.57,Math.max(ms*.30,
  first+1000*(time(block.querySelector('h2'),en)*.60+time(lead,en)*.76)))
 const show=(el,delay)=>el.animate([{opacity:0},{opacity:1}],{duration:720,delay,easing:'ease-in-out',fill:'backwards'})
 const anims=[show(lead,first),show(tail,delay)]
 if(block.querySelector('.job16')){
  anims.push(show(block.querySelector('.job16'),delay+1150),show(block.querySelector('.job-timing'),ms*.65))
 }
 // A reader who stops the cut or follows a link should see the full passage.
 return ()=>anims.forEach(a=>a.cancel())
}
function transition(host,id,update,reduced){
 if(reduced){update();return}
 const text=[...host.querySelectorAll('.lead,.aside,.ep-lead,.ctx-title,.plate h2,.ep-spread h2')]
 const old=text.map(node=>node.textContent)
 update()
 const reveal=node=>node?.animate([{opacity:.18},{opacity:1}],{duration:440,easing:'ease-out'})
 text.forEach((node,k)=>{if(old[k]!==node.textContent)reveal(node)})
 if(id==='overlap')reveal(host.querySelector('.ep-plot'))
 if(id==='change')reveal(host.querySelector('.tally'))
}
window.reading13={lengthFor,stage,switch:transition,at:(id,k,duration,count)=>duration*(beats[id]?.[k]??(k+1)/(count+1))}
})()
