import {crystalPos} from '../src/cities.js'
import {beatSeconds} from '../src/encounter.js'

// Camera, first downbeat and the three rises share the gameplay frame clock.
const ease=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)}
export function crystalShot(s,elapsed,reduced){
 const humans=[0,1,2].filter(i=>s.players[i]&&!s.players[i].bot)
 const solo=humans.length===1
 const [x,z]=crystalPos(s,solo?humans[0]:1)
 const beat=(elapsed-(reduced?0:1.18))/beatSeconds
 const pan=reduced?1:ease(elapsed/1.18)*(1-ease((beat-5)/2.7))
 const rises=[0,1,2].map(i=>reduced?1:ease((beat-(solo?0:i))/1.52))
 return {x,z,solo,pan,rises,downbeat:beat>=0,finished:beat>=(reduced?3:7.7)}
}
