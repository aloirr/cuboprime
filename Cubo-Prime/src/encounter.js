// Two measures of the battle theme follow the prism break.
// The timestamp belongs to the whole encounter, independently of the current turn.
const tempo=160
export const beatSeconds=60/tempo
export const downbeat=.52
export const introMs=Math.round((downbeat+8*beatSeconds)*1000)
export const introLeft=(s,now)=>s.phase==='fight'&&s.turn===1&&Number.isFinite(s.duelAt)?
 Math.max(0,s.duelAt+introMs-now):0
export function encounterOpening(s,now,arrivedFromWalk){
 const left=introLeft(s,now)
 if(!left)return null
 const end=s.duelAt+introMs
 // Preserve the first cut even if another player collected the last crystal.
 const start=arrivedFromWalk&&left>introMs*.67?Math.max(now,s.duelAt):s.duelAt
 return {start,end,at:t=>Math.max(0,Math.min(1,(t-start)/(end-start)))}
}
