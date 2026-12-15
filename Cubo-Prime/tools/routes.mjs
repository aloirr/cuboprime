// Reference solutions for automated room and local fixtures, never imported into production.
import {designFor,lightPairs} from '../src/cities.js'
export function itinerary(s){
 if(!s.quest||s.quest.done)return []
 const d=designFor(s),list=d.spots
 const at=(index,choice)=>({index,pos:list[index].pos,...(choice===undefined?{}:{choice})})
 if(d.needed)return list.filter(p=>p.idx<d.needed).sort((a,b)=>a.idx-b.idx).map(p=>at(p.index,true))
 switch(s.level){
   case 1:return [at(list.findIndex(p=>p.witness===1)),at(list.findIndex(p=>p.witness===2)),at(d.target),at(d.target,true)]
   case 2:return d.list.map(item=>at(list.map((p,i)=>({...p,i})).filter(p=>p.item===item).sort((a,b)=>a.price-b.price)[0].i,true))
   case 3:return d.wanted.map(k=>at(k,true))
   case 4:return d.order.map(k=>at(list.findIndex(p=>p.kind==='water'&&p.index===k),true))
   case 5:return [at(2),at(0),at(1),at(3,d.song)]
   case 6:return [4,3,5].map(k=>at(k,lightPairs[list[k].color]))
   default:return []
 }
}
