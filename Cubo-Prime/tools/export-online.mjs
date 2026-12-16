// Build the static, installable client for the download domain. No rooms or
// credentials are copied. Only the public files returned by the game build.
import {assets} from '../worker/assets.js'
import {onlinePath as root,publicGame} from '../src/addresses.js'
import {createHash} from 'node:crypto'
import {mkdirSync,writeFileSync} from 'node:fs'
import {resolve,dirname} from 'node:path'
import {build} from 'esbuild'
import assert from 'node:assert/strict'
const dir=resolve(process.argv[2]||'.build/online')
const sha=data=>createHash('sha256').update(data).digest('hex')
const revision=sha(JSON.stringify(assets)).slice(0,16)
const folder=root+revision+'/'
const catalog={}
function put(url,bytes,cache=true){
 assert.ok(url.startsWith(root)&&!url.includes('..'))
 const path=resolve(dir,url.slice(root.length)||'index.html')
 mkdirSync(dirname(path),{recursive:true})
 writeFileSync(path,bytes)
 if(cache)catalog[url]=sha(bytes)
}
const files=Object.keys(assets).filter(k=>!['home','cubo-offline.js','jogo.webmanifest'].includes(k))
function rebase(text){
 // Only complete resource names and the dynamic music prefix. Do not
 // rewrite user routes, WebView compatibility checks or the room API.
 for(const key of files.filter(k=>!k.includes('/')))text=text.replaceAll('/'+key,folder+key)
 return text.replaceAll('/musica/',folder+'musica/')
}
for(const key of files){
 const [mime,content]=assets[key]
 const bytes=mime.startsWith('text/')?(key==='licencas.txt'?content:rebase(content)):Buffer.from(content,'base64')
 put(folder+key,bytes)
}
const manifest=JSON.parse(Buffer.from(assets['jogo.webmanifest'][1],'base64'))
Object.assign(manifest,{id:root,scope:root,start_url:root})
for(const icon of manifest.icons)icon.src=folder+icon.src.slice(1)
put(root+'jogo.webmanifest',JSON.stringify(manifest))
const home=rebase(assets.home[1]).replace('href="/jogo.webmanifest"','href="'+root+'jogo.webmanifest"')
 .replace('<head>','<head>\n<meta name="referrer" content="no-referrer">\n<meta name="cubo-build" content="'+revision+'">\n<link rel="canonical" href="'+publicGame+'">')
put(root,home)
put(root+'version.json',JSON.stringify({build:revision}),false)
const result=await build({
 stdin:{contents:"import {reserve} from './client/reserve.js';reserve(self,"+JSON.stringify(catalog)+","+JSON.stringify(root)+")",resolveDir:process.cwd()},
 bundle:true,format:'iife',target:['safari15.4','chrome100'],write:false,minify:true
})
put(root+'cubo-offline.js',result.outputFiles[0].contents,false)
console.log('Cubo Prime',revision,'em',dir,Object.keys(catalog).length,'recursos')
