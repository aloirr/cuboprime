// A reprodução do Safari usa leituras parciais, inclusive para o vídeo salvo no aparelho.
export function byteRange(value,size){
 const match=value?.match(/^bytes=(\d*)-(\d*)$/i)
 if(!match||!(match[1]||match[2]))return null
 const start=match[1]?Number(match[1]):Math.max(0,size-Number(match[2]))
 const end=match[1]&&match[2]?Math.min(Number(match[2]),size-1):size-1
 if(start>end)return {status:416,headers:{'Content-Range':'bytes */'+size}}
 return {status:206,start,end,headers:{'Content-Range':'bytes '+start+'-'+end+'/'+size,'Content-Length':String(end-start+1)}}
}
