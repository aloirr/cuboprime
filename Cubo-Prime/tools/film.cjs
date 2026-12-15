// Capture exactly the same canvas used by the in-game player, including the localized captions.
const {chromium}=require('playwright'),{buildSync}=require('esbuild')
const {readFileSync,writeFileSync,mkdirSync}=require('node:fs')
const {spawn}=require('node:child_process')
const {once}=require('node:events')
const path=process.argv[2]||'/tmp/cubo-frames',fps=30
const binary=p=>readFileSync('art/'+p).toString('base64')
const bundle=buildSync({entryPoints:['client/story.js'],globalName:'film',bundle:true,format:'iife',write:false}).outputFiles[0].text
;(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--disable-gpu']})
 try{
  mkdirSync(path,{recursive:true})
  const p=await b.newPage()
  const fonts=[['Body','nunito-sans.woff2'],['Name','exo-2.woff2'],['Logo','exo-slant.woff2']].map(([name,file])=>'@font-face{font-family:'+name+';src:url(data:font/woff2;base64,'+binary(file)+');font-weight:200 990;}').join('')
  await p.setContent('<style>'+fonts+'</style><canvas></canvas><script>'+bundle+'</script>')
  const len=await p.evaluate(async data=>{
    window.images=data.map(bytes=>{const i=new Image();i.src='data:image/webp;base64,'+bytes;return i})
    await Promise.all(images.map(i=>i.decode()))
    await Promise.all(['Name','Body','Logo'].map(name=>document.fonts.load('800 30px '+name)))
    const canvas=document.querySelector('canvas'),ctx=canvas.getContext('2d',{alpha:false})
    window.render=(t,w,h)=>{
      if(w!==canvas.width||h!==canvas.height){canvas.width=w;canvas.height=h}
      film.drawFilm(ctx,images,t)
      return canvas.toDataURL('image/jpeg',.953).split(',')[1]
    }
    return film.runtime
  },['aurora.webp','herois.webp'].map(binary))
  const image=async(t,w,h)=>Buffer.from(await p.evaluate(([t,w,h])=>window.render(t,w,h),[t,w,h]),'base64')
  if(!process.argv[3]){
    for(const [w,h] of [[1440,810],[393,852],[844,390]]){
      for(const t of [2.8,6.3,10.6,19.9,23.8,28.8,31.8,36.8,41,44.4,49])writeFileSync(path+'/'+w+'-'+('0'+t).slice(t<10?0:1)+'.jpg',await image(t,w,h))
    }
    return
  }
  const ff=spawn('ffmpeg',['-y','-hide_banner','-loglevel','error','-f','image2pipe','-r',String(fps),'-vcodec','mjpeg','-i','-','-i',process.argv[3],'-c:v','libx264','-preset','veryfast','-threads','4','-crf','18','-pix_fmt','yuv420p','-c:a','aac','-b:a','128k','-ar','44100','-movflags','+faststart','-shortest',path+'/Abertura-Cubo-Prime.mp4'],{stdio:['pipe','ignore','inherit']})
  const status=once(ff,'exit')
  for(let j=0;j<Math.ceil(len*fps);j++){
    if(!ff.stdin.write(await image(j/fps,1920,1080)))await once(ff.stdin,'drain')
    if(!(j%(5*fps)))console.log(j/fps,'s')
  }
  ff.stdin.end()
  const [code]=await status
  if(code!==0)throw Error('FFmpeg '+code)
 }finally{await b.close()}
})().catch(e=>{console.error(e.stack.slice(0,540));process.exitCode=1})
