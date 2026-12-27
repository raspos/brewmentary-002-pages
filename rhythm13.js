// The reading clock belongs to journey.js. This file only scores that clock
// for a paragraph or a selected data point, without running another timer.
(()=>{
'use strict'
// Fractions of the full scene. These include time to locate labels before
// comparing numbers, and a hold after the last change.
const beats={
 people:[.29,.51,.73],return:[.40,.57,.79],wages:[.57],jobs:[.60],earn:[.36,.67],
 owners:[.36],pandemic:[.56],change:[.46],overlap:[.235,.735],middle:[.30,.49,.73],
 youth:[.57],space:[.19,.38,.57,.77],paths:[.14,.245,.35,.455,.56,.70,.84]
}
const copy=host=>host.querySelector('.passage-copy,.edition-copy')
const time=(node,en)=>{
 const value=node?.innerText?.trim()||''
 return en?value.split(/\s+/).filter(Boolean).length/2.6:value.replace(/\s+/g,'').length/6
}
// One planned reading order for both the scene clock and the reveals.
// A stop, resize, language change or interaction never queues new text timers.
function reading(host,en){
 const block=copy(host)
 if(!block)return null
 const paper=!!host.querySelector('.inkroom')
 const rows=[...block.querySelectorAll('p,dl')]
 const title=time(block.querySelector('h2'),en)
 const body=rows.reduce((a,row)=>a+time(row,en),0)
 const id=host.dataset.scene
 const min={dateline:20,paybook:16,desk:12,busstop:28,neighbours:17,
  samepay:22,stay:20,press03:14,press21:17,crowd:12}
 const seconds=Math.max(min[id]||0,paper?13:11,Math.ceil((body+title+(paper?4.6:3.1))*2)/2)
 // Special sequences are keyed to the same clock as the paper push-in
 // and the three job-retention percentages. No hidden space collapses.
 const offsets={busstop:[.055,.32,.47,.69],samepay:[.085,.32,.595],
  dateline:[.225,.56]}
 const fractions=offsets[id]||(paper?[.285]:[.095,.095+.77*time(rows[0],en)/seconds])
 return {seconds,rows,fractions}
}
function lengthFor(host,en){return reading(host,en)?.seconds||0}
function stage(host,ms,en){
 const plan=reading(host,en)
 const rows=plan?.rows||[host.querySelector('.aside')]
 const when=plan?.fractions||[.44]
 const anims=rows.map((el,k)=>el.animate([{opacity:0},{opacity:1}],
   {duration:660,delay:ms*when[k],easing:'ease-in-out',fill:'backwards'}))
 return ()=>anims.forEach(a=>a.cancel())
}
function transition(host,id,update,reduced){
 if(reduced){update();return}
 const text=[...host.querySelectorAll('.lead,.aside,.ep-lead,.ctx-title,.ctx-reading,.ctx-change,.plate h2,.ep-spread h2')]
 const old=text.map(node=>node.textContent)
 update()
 const reveal=node=>node?.animate([{opacity:.18},{opacity:1}],{duration:440,easing:'ease-out'})
 text.forEach((node,k)=>{if(old[k]!==node.textContent)reveal(node)})
 if(id==='overlap')reveal(host.querySelector('.ep-plot'))
 if(id==='change')reveal(host.querySelector('.tally'))
 if(id==='wages')host.querySelectorAll('.slip-row strong,.slip-row footer,.slip-top span').forEach(reveal)
}
window.reading13={lengthFor,stage,switch:transition,at:(id,k,duration,count)=>duration*(beats[id]?.[k]??(k+1)/(count+1))}
})()
