// Exibe uma ação útil caso o componente de navegação ainda seja de fábrica.
(function(){
 var splash=document.getElementById('splash')
 function unable(){
  if(!splash||splash.hidden)return
  splash.style.cssText='text-align:center;padding:32px;line-height:1.45;font:600 18px/1.5 system-ui,sans-serif;color:white;background:#0b1227'
  splash.textContent='Atualize o Android System WebView ou o Google Chrome na Play Store e abra o Cubo Prime novamente.'
 }
 if(!window.structuredClone||!Array.prototype.at||!window.HTMLDialogElement)unable()
 window.addEventListener('error',function(event){
  if(event.filename&&event.filename.indexOf('/app.js')>=0)unable()
 })
})()
