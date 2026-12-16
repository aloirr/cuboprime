// Safari needs seekable media even when the static host ignores Range.
// A local URL also keeps playback inside the Android WebView.
export async function playMovie(video,path,play,finish){
 const controller=new AbortController()
 video.cancelMovie=()=>controller.abort()
 try{
  const response=await fetch(path,{signal:controller.signal,cache:'no-cache'})
  if(!response.ok)throw Error('Vídeo indisponível')
  const clip=await response.blob()
  if(!video.isConnected||controller.signal.aborted)return
  video.src=URL.createObjectURL(clip)
  play()
 }catch{
  if(!video.isConnected||controller.signal.aborted)return
  // Use native playback if Blob delivery is unavailable.
  video.onerror=finish
  video.src=path
  play()
 }
}
export function releaseMovie(video){
 video?.cancelMovie?.()
 video?.pause()
 if(video?.src.startsWith('blob:'))URL.revokeObjectURL(video.src)
}
