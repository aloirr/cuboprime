// Adaptação incluída no mesmo módulo do jogo. Não expõe objetos Java à página.
window.cuboVoltar=()=>{
 if(busy)return true
 if(film){endStory();return true}
 if(dlg.open){closeModal();return true}
 if(celebrating){$('celebrate')?.querySelector('button')?.click();return true}
 if(live){show('roomMenu');return true}
 if(pages.dataset.view!=='home'){home();return true}
 return false
}
window.cuboGuardar=()=>{
 if(live){
  if(mode!=='net'&&castable())live.pos[me]=player.slice()
  store()
 }
 resetInput()
}

window.cuboEncerrarVoz=()=>chat.stop()
