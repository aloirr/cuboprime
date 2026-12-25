import {activeIds,ids} from '../src/content.js'
import {crystalPos} from '../src/cities.js'
import {beatSeconds} from '../src/encounter.js'

// Camera, first downbeat and the active crystal rises share the gameplay frame clock.
const ease=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)}
export function crystalShot(s,elapsed,reduced){
 const team=activeIds(s)
 const humans=team.filter(i=>!s.players[i].bot)
 const solo=team.length===1||humans.length===1
 const focus=solo?(humans[0]??team[0]??1):team[Math.floor(team.length/2)]
 const [x,z]=crystalPos(s,focus)
 const beat=(elapsed-(reduced?0:1.18))/beatSeconds
 const pan=reduced?1:ease(elapsed/1.18)*(1-ease((beat-5)/2.7))
 const rises=ids.map(i=>!s.players[i]?0:reduced?1:ease((beat-(solo?0:team.indexOf(i)))/1.52))
 return {x,z,solo,pan,rises,downbeat:beat>=0,finished:beat>=(reduced?3:7.7)}
}
