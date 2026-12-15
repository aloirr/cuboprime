import {signs} from './icones.js'
export const icon=k=>signs[k]||signs.sparkles
export const esc=s=>String(s).replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]))
export const btn=(key,caption,klass='glass',sign='',arg='',attrs='')=>`<button type="button" class="btn ${klass}" data-do="${key}" data-key="${arg}" ${attrs}>${sign?icon(sign):''}${caption}</button>`
export const ico=(key,text,sign,klass='',arg='')=>btn(key,'','glass round '+klass,sign,arg,'title="'+text+'" aria-label="'+text+'"')
export const face=(i,style='')=>`<span class="face h${i} ${style}" aria-hidden="true"></span>`
export const back=()=>ico('back','Voltar','chevron-left','goBack')
