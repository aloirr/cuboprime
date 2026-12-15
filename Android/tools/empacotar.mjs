// Cria os recursos do aplicativo usando a compilação original, sem editar o site.
import {cpSync,mkdtempSync,mkdirSync,readdirSync,readFileSync,writeFileSync,symlinkSync,rmSync,existsSync} from 'node:fs'
import {fileURLToPath,pathToFileURL} from 'node:url'
import {join,resolve,basename,relative} from 'node:path'
import {tmpdir} from 'node:os'
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'
if(!process.argv[2])throw Error('Informe a pasta do jogo com as dependências instaladas.')
const src=resolve(process.argv[2]),root=fileURLToPath(new URL('..',import.meta.url))
const staging=mkdtempSync(join(tmpdir(),'cubo-android-'))
const out=join(root,'app/src/main/assets/www')
const local=p=>readFileSync(join(root,p),'utf8')
const text=p=>readFileSync(join(staging,p),'utf8')
function replace(s,from,to){
 const result=s.replace(from,()=>to)
 assert.notEqual(result,s,'O jogo mudou. Confira a integração de '+String(from).slice(0,64))
 return result
}
try{
 for(const key of ['client','src','worker'])cpSync(join(src,key),join(staging,key),{recursive:true,filter:f=>basename(f)!=='assets.js'})
 for(const key of ['art','node_modules','licenses'])symlinkSync(join(src,key),join(staging,key),'dir')
 for(const key of ['tools/build.mjs','package.json'])cpSync(join(src,key),join(staging,key))
 let main=text('client/main.js')
 main=replace(main,"import {prepareInstalled} from './installed.js'","")
 main=replace(main,/if\(!offline\)prepareInstalled\(ok=>\{[\s\S]*?\n\}\)\s*$/,'')
 main=replace(main,/ if\(action==='full'\)\{[\s\S]*?\n \}\n/,'')
 main=replace(main,"document.documentElement.hasAttribute('data-cp-cached')","navigator.onLine===false")
 main=replace(main,"if(location.hash&&!fromDevice)","if(location.hash)")
 // Um blob local permite a exibição do vídeo em WebViews que abrem mídia fora da navegação.
 main=replace(main,"vid.src='/vitoria.mp4'\n vid.play().catch(()=>{vid.controls=true})",`fetch('/vitoria.mp4').then(res=>{
   if(!res.ok)throw Error()
   return res.blob()
 }).then(movie=>{
   if(!wrap.isConnected)return
   vid.src=URL.createObjectURL(movie)
   vid.play().catch(()=>{vid.controls=true})
 }).catch(()=>{if(wrap.isConnected)finish()})`)
 main=replace(main,"if(item){item.querySelector('video')?.pause();item.remove()}",`if(item){
   const movie=item.querySelector('video')
   movie?.pause()
   if(movie?.src.startsWith('blob:'))URL.revokeObjectURL(movie.src)
   item.remove()
 }`)
 writeFileSync(join(staging,'client/main.js'),main+'\n'+local('tools/integracao.js'))
 // No retrato, o painel transparente do título cobre a área dos botões de som, prólogo e ajuda.
 writeFileSync(join(staging,'client/styles.css'),text('client/styles.css')+'\n\n.homeTools{z-index:2}\n')
 const ui=replace(text('client/ui.js'),"\${btn('full','Tela cheia','glass','maximize')}",'')
 writeFileSync(join(staging,'client/ui.js'),ui)
 execFileSync(process.execPath,['tools/build.mjs'],{cwd:staging,stdio:'inherit'})
 const {assets}=await import(pathToFileURL(join(staging,'worker/assets.js')))
 const destination=join(staging,'www')
 mkdirSync(destination,{recursive:true})
 for(const [name,[type,payload]] of Object.entries(assets)){
  if(/^(?:cubo-offline\.js|jogo\.webmanifest|cubo-\d+\.png)$/.test(name))continue
  if(name==='home'){
   const html=payload.replace(/<link rel="(?:manifest|apple-touch-icon)"[^>]+>\s*/g,'')
     .replace('</body>','<script src="/compatibilidade.js"></script>\n</body>')
   writeFileSync(join(destination,'index.html'),html)
  }else{
   assert.match(name,/^(?:musica\/)?[a-z0-9_-]+\.[a-z0-9]+$/)
   if(name.includes('/'))mkdirSync(join(destination,'musica'),{recursive:true})
   writeFileSync(join(destination,name),Buffer.from(payload,type.startsWith('text/')?'utf8':'base64'))
  }
 }
 writeFileSync(join(destination,'compatibilidade.js'),local('tools/compatibilidade.js'))
 assert.ok(existsSync(join(destination,'musica/umbra.mp3')))
 assert.ok(existsSync(join(destination,'vitoria.mp4')))
 mkdirSync(out,{recursive:true})
 const permitidos=new Set(readdirSync(destination,{recursive:true}))
 for(const entrada of readdirSync(out,{recursive:true,withFileTypes:true})){
   const nome=relative(out,join(entrada.parentPath,entrada.name))
   if(entrada.isSymbolicLink()||!permitidos.has(nome)){
     throw Error('Recurso residual em assets/www. Mova a pasta gerada antes de recompilar: '+nome)
   }
 }
 cpSync(destination,out,{recursive:true})
 const icons=join(root,'app/src/main/res/drawable-nodpi')
 mkdirSync(icons,{recursive:true})
 cpSync(join(src,'art/cubo-512.png'),join(icons,'cubo.png'))
 console.log('Conteúdo preparado para o Android.')
}finally{
 rmSync(staging,{recursive:true,force:true})
}
