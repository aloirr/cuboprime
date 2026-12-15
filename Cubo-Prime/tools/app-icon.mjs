// Renderização opcional do ícone para a tela de início. Os PNGs já vêm no projeto.
import {readFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'

const mark=readFileSync('art/prisma.svg','utf8').replace('<svg ', '<svg x="76" y="76" width="360" height="360" ')
const star='<path id="spark" d="M0 -10Q1 -1 10 0Q1 1 0 10Q-1 1 -10 0Q-1 -1 0 -10" fill="#ddffff"/>'
const svg=`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="512" height="512" viewBox="0 0 512 512">
<defs>
 <radialGradient id="sky" cx=".48" cy=".46" r=".68">
  <stop stop-color="#167899"/><stop offset=".54" stop-color="#0a3050"/><stop offset="1" stop-color="#0d1027"/>
 </radialGradient>
 ${star}
</defs>
<rect width="512" height="512" fill="url(#sky)"/>
<g fill="none" stroke="#6aefef">
 <circle cx="256" cy="256" r="184" stroke-width="1.5" opacity=".4"/>
 <circle cx="256" cy="256" r="196" stroke-width="6" stroke-dasharray="2 26" opacity=".55"/>
</g>
${mark}
<use xlink:href="#spark" transform="translate(117 132) scale(1.4)"/>
<use xlink:href="#spark" transform="translate(369 113)"/>
<use xlink:href="#spark" transform="translate(152 407) scale(.8)"/>
<use xlink:href="#spark" transform="translate(406 366) scale(1.6)"/>
</svg>`
for(const w of [180,192,512]){
 execFileSync('inkscape',['--pipe','--export-type=png','--export-width='+w,'--export-filename=art/cubo-'+w+'.png'],{input:svg})
}
