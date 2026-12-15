// Render the game's actual Web Audio instruments offline at the video timestamps.
const {chromium}=require('playwright')
const {buildSync}=require('esbuild')
const {readFileSync,writeFileSync}=require('node:fs')
const {spawnSync}=require('node:child_process')
const path=process.argv[2]
const output=process.argv[3]
const src=readFileSync('client/sound.js','utf8')+`
window.mix=async function({duration,scenes,entrances=[],music:encoded}){
 const ctxOff=new OfflineAudioContext(2,Math.ceil(48000*duration),48000)
 ctx={state:'running',currentTime:0,sampleRate:ctxOff.sampleRate}
 for(const method of ['createOscillator','createGain','createBuffer','createBufferSource','createBiquadFilter'])ctx[method]=ctxOff[method].bind(ctxOff)
 const buffer=await ctxOff.decodeAudioData(Uint8Array.from(atob(encoded),c=>c.charCodeAt(0)).buffer)
 master=ctxOff.createGain();master.connect(ctxOff.destination)
 master.gain.setValueAtTime(.84,0)
 master.gain.setValueAtTime(.84,duration-.68)
 master.gain.linearRampToValueAtTime(0,duration-.015)
 music=score(ctx,master,{batalha:buffer});silent=false
 const clips=[...entrances,...scenes].sort((a,b)=>a.time-b.time)
 if(!entrances.length||entrances[0].time>0)setMusic('batalha')
 for(const a of clips){
   ctx.currentTime=a.time
   if(a.actor===undefined){
     setMusic('alvorada')
     setMusic('batalha',downbeat,true)
     continue
   }
   if(a.enraged||a.rapid)eclipse(a.rapid)
   conjure(a,a.start)
   ctx.currentTime=a.time+(a.impact-a.start)/1000
   if(a.kind==='form'){rebirth();eclipse(true)}
   else impact(a.actor,a.key)
 }
 const result=await ctxOff.startRendering()
 const l=result.getChannelData(0),r=result.getChannelData(1)
 const data=new Float32Array(l.length*2)
 for(let j=0;j<l.length;j++){data[2*j]=l[j];data[2*j+1]=r[j]}
 const bytes=new Uint8Array(data.buffer),lines=[]
 for(let i=0;i<bytes.length;i+=0x4000)lines.push(String.fromCharCode(...bytes.subarray(i,i+0x4000)))
 return btoa(lines.join(''))
}
`
const bundle=buildSync({stdin:{contents:src,resolveDir:process.cwd()+'/client'},format:'iife',write:false,bundle:true}).outputFiles[0].text
;(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--disable-webgl']})
 const data=JSON.parse(readFileSync(path+'/timing.json','utf8'))
 try{
   const p=await b.newPage()
   await p.addScriptTag({content:bundle})
   const samples=await p.evaluate(data=>window.mix(data),{...data,music:readFileSync('art/batalha.mp3').toString('base64')})
   writeFileSync(path+'/audio.f32',Buffer.from(samples,'base64'))
 }finally{await b.close()}
 const job=spawnSync('ffmpeg',['-loglevel','error','-y','-framerate',String(data.reel),'-i',path+'/%05d.jpg','-f','f32le','-ar','48000','-ac','2','-i',path+'/audio.f32','-c:v','libx264','-threads','3','-crf','17','-preset','fast','-pix_fmt','yuv420p','-c:a','aac','-b:a','176k','-af','volume=2dB,alimiter=limit=0.9:latency=1','-movflags','+faststart',output],{stdio:'inherit'})
 if(job.status)throw Error('Falha ao codificar o filme')
 console.log(output,data.duration,'s')
})().catch(e=>{console.error(e.message.slice(0,180));process.exitCode=1})
