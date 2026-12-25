import {readFileSync as read,writeFileSync as write,mkdirSync} from 'node:fs'
import {build} from 'esbuild'
import {createHash} from 'node:crypto'
const raw=f=>read(f,'utf8')
const icons='bot check castle hand-coins user-round circle-question-mark user-minus circle-check users gamepad-2 key-round house play volume-x volume-2 chevron-left shield-check wind shopping-bag copy log-out orbit book-open pause skip-forward clapperboard music circle-help gem star sparkles trophy menu shield sword swords heart timer zap crown sun-moon sun waves rotate-ccw clock lock-keyhole droplet flame mountain cloud-lightning heart-pulse chess-king coins maximize monitor share square-plus mic mic-off'.split(' ')
const glyphs=new URL('icons/',import.meta.resolve('lucide-static/package.json'))
const lucide=Object.fromEntries(icons.map(n=>[n,raw(new URL(n+'.svg',glyphs)).split('-->')[1].trim().replace('<svg','<svg aria-hidden="true"')]))
const result=await build({entryPoints:['client/main.js'],write:false,minify:true,format:'iife',bundle:true,target:['safari15.4','chrome100'],define:{LUCIDE:JSON.stringify(lucide)}})
const client=result.outputFiles[0].text,html=raw('client/index.html'),css=raw('client/styles.css')+'\n'+raw('client/stage.css')+'\n'+raw('client/saga.css')+'\n'+raw('client/flair.css')
const files={
 home:['text/html; charset=utf-8',html],
 'styles.css':['text/css; charset=utf-8',css],
 'app.js':['text/javascript; charset=utf-8',client],
 'licencas.txt':['text/plain; charset=utf-8',['three','exo-2','nunito-sans','lucide-static','narracao','musica'].map(n=>raw('licenses/'+n+'.txt')).join('\n\n')+'\n'+raw('node_modules/qrcode-generator/package.json').match(/"license": "[^"]+"/)?.[0]]
}
const images=['jardins.mp4','reencontro.webp','thathyany.webp','noronha.webp','elenco.webp','fenix.webp','feras.webp','moradores.webp','feira.webp','arena.webp','escolhas.webp','destinos.webp','desfechos.webp','tempestade.webp','guardioes.webp','anfitrioes.webp','aurora.webp','herois.webp','reinos.webp','abertura.webp','avatares.webp','conjuntos.webp','vitoria.mp4','exo-2.woff2','exo-slant.woff2','nunito-sans.woff2','prisma.svg']
const data={}
for(const file of images){
 const mime=file.endsWith('mp4')?'video/mp4':file.endsWith('webp')?'image/webp':file.endsWith('svg')?'image/svg+xml':'font/woff2'
 const bytes=read('art/'+file).toString('base64')
 files[file]=[mime,bytes]
 data['/'+file]='data:'+mime+';base64,'+bytes
}
const music={}
for(const id of Object.keys(JSON.parse(raw('art/trilhas.json')))){
 const mp3=read('art/'+id+'.mp3').toString('base64')
 files['musica/'+id+'.mp3']=['audio/mpeg',mp3]
 music[id]=mp3
}
// Estes atalhos pertencem somente ao endereço público, sem dados de uma sala.
for(const file of ['jogo.webmanifest','cubo-180.png','cubo-192.png','cubo-512.png']){
 files[file]=[file.endsWith('png')?'image/png':'application/manifest+json',read('art/'+file).toString('base64')]
}
// A reserva é fechada sobre os recursos públicos desta compilação.
const checksums=Object.fromEntries(Object.entries(files).map(([key,[mime,raw]])=>[
 key==='home'?'/':'/'+key,
 createHash('sha256').update(raw,mime.startsWith('text/')?'utf8':'base64').digest('hex')
]))
const service=await build({
 stdin:{contents:"import {reserve} from './client/reserve.js'; reserve(self,"+JSON.stringify(checksums)+")",resolveDir:process.cwd()},
 write:false,minify:true,format:'iife',bundle:true,target:['safari15.4','chrome100']
})
files['cubo-offline.js']=['text/javascript; charset=utf-8',service.outputFiles[0].text]
mkdirSync('dist/server',{recursive:true})
write('worker/assets.js','export const assets='+JSON.stringify(files))
await build({entryPoints:['worker/main.js'],outfile:'dist/server/index.js',bundle:true,target:'es2022',minify:true,platform:'browser',format:'esm'})
let offline=html.replace(/<link rel="(?:preload|manifest|apple-touch-icon)"[^>]*>/g,'').replace('<link rel="stylesheet" href="/styles.css">',()=>'<style>'+css+'</style>').replace('<script type="module" src="/app.js"></script>','').replace('</body>',()=>'<script>window.CP_LOCAL=true;'+client.replaceAll('</script','<\\/script')+'</script></body>')
for(const [path,url] of Object.entries(data))offline=offline.replaceAll(path,()=>url)
offline=offline.replace('window.CP_LOCAL=true;',()=> 'window.CP_LOCAL=true;window.CP_MP3='+JSON.stringify(music)+';')
mkdirSync('.build',{recursive:true})
write('.build/Cubo-Prime.html',offline)
console.log('Worker ESM',read('dist/server/index.js').length,'bytes, cliente',client.length,'offline',offline.length)
