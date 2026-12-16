// Film compilation from real, stepped client frames and the existing
// victory sequence. Reuse the game's score, rendered at a fixed clock.
const fs=require('node:fs')
const {execFileSync}=require('node:child_process')
const source=fs.readFileSync('client/sound.js','utf8')
const part=k=>JSON.parse(source.match(new RegExp(' '+k+':(\\[[^\\]]+\\])'))[1])
const rate=44100,folder=process.argv[2]||'/tmp/jornada-film'
const capture=fs.readdirSync(folder).filter(x=>/^\d{4}\.jpg$/.test(x)).length
const won=capture/22,duration=won+103/24,attack=82/22
if(capture<126)throw Error('Esperando os quadros '+capture+'/126')
const pcm=new Float32Array(Math.ceil(duration*rate))
function note(at,midi,span,level,fall=0){
 const f=440*Math.pow(2,(midi-69)/12)
 const off=Math.floor(at*rate),l=Math.round(span*rate)
 let angle=0
 for(let j=0;j<l&&off+j<pcm.length;j++){
   const t=j/rate,u=j/l
   angle+=Math.PI*2*f*Math.pow(2,fall*u/12)/rate
   const env=Math.min(1,t/.012)*Math.exp(-4.7*u)*Math.min(1,(1-u)*14)
   pcm[off+j]+=level*env*(Math.sin(angle)+.164*Math.sin(angle*2)+.071*Math.sin(angle*3))
 }
}
for(const [theme,a,b,d] of [['walk',0,attack,.30],['fight',attack,won,.198],['title',won,duration,.275]]){
 const notes=part(theme)
 for(let j=0;a+d*j<b;j++){
   const t=a+j*d,m=notes[j%notes.length]
   note(t,m,d*3,.19)
   if(j%4===0){note(t,m-12,d*8,.21);note(t,m+7,d*5,.097)}
   if(theme==='fight'&&j%2===0)note(t,48,.197,.23,-25)
   if(j%4===2)note(t+.085,m+12,d*3,.078)
 }
}
for(let [t,notes] of [[1.627,[74,79]],[2.68,[71,74,79]],[attack+.37,[64,71,79]],[won,[55,62,67,71,74,79,83,86]],[won+1.14,[83,88,91]],[won+2.99,[67,71,74,79]]]){
 notes.forEach((n,i)=>note(t+.083*i,n,1.07,.149))
}
for(let j=0;j<pcm.length;j++)pcm[j]=Math.tanh(pcm[j]*1.27)*Math.min(1,(pcm.length-j)/rate/.33)
fs.writeFileSync('/tmp/prime-score.raw',Buffer.from(pcm.buffer))
execFileSync('ffmpeg',['-loglevel','error','-y','-framerate','22','-i',folder+'/%04d.jpg','-i','/workspace/Cubo-Prime/Comemoracao.mp4','-f','f32le','-ar','44100','-ac','1','-i','/tmp/prime-score.raw','-filter_complex','[0:v]fps=24,scale=1056:576,format=yuv420p,setsar=1,setpts=PTS-STARTPTS[a];[1:v]fps=24,scale=1056:594,crop=1056:576,format=yuv420p,setsar=1,setpts=PTS-STARTPTS[b];[a][b]concat=n=2:v=1:a=0[v]','-map','[v]','-map','2:a','-c:v','libx264','-threads','3','-preset','fast','-crf','19','-c:a','aac','-b:a','128k','-movflags','faststart','/workspace/Cubo-Prime/Jornada-Heroica.mp4'])
console.log('Cenas',capture,'quadros de jogo, duração total',duration)
