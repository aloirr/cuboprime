'use strict'

const elemento = id => document.getElementById(id)
const atalho = document.querySelector('nav a')

// O iPad pode se identificar como Mac quando pede a versão de computador.
const aparelhoIOS = (/iPhone|iPad|iPod/.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1))
if (aparelhoIOS) {
  atalho.href = '#instalar-ios'
}

function abrirSecao() {
  if (location.hash === '#iphone' || location.hash === '#online') {
    location.replace('/online/')
    return
  }
  const secao = elemento(location.hash.slice(1))
  if (secao instanceof HTMLDetailsElement) secao.open = true
}
abrirSecao()
window.addEventListener('hashchange', abrirSecao)
atalho.addEventListener('click', () => {
  elemento(atalho.hash.slice(1)).open = true
})
// A aba restaurada pode conter a marcação da versão anterior.
function atualizarAcessos() {
  for (const a of document.querySelectorAll('a[href]')) {
    if ((a.id === 'jogar' || a.classList?.contains('ios')) && a.origin !== location.origin ||
        (a.origin === location.origin && /^\/(teste|iphone)\/?$/.test(a.pathname))) {
      a.href = '/online/'
    }
  }
}
atualizarAcessos()
window.addEventListener('pageshow', atualizarAcessos)

const foto = elemento('foto')
const link = elemento('link')
const campo = link.querySelector('input')
const statusLink = link.querySelector('[role="status"]')
const endereco = location.origin + location.pathname

if (typeof foto.showModal === 'function') {
  for (const modal of [foto, link]) {
    modal.querySelector('.barra button').addEventListener('click', () => modal.close())
    modal.addEventListener('click', evento => {
      if (evento.target === modal) modal.close()
    })
  }
  for (const cena of document.querySelectorAll('.galeria a')) {
    cena.addEventListener('click', evento => {
      if (evento.ctrlKey || evento.shiftKey || evento.altKey || evento.metaKey) return
      evento.preventDefault()
      const imagem = cena.querySelector('img').cloneNode()
      imagem.loading = 'eager'
      elemento('legenda').textContent = cena.querySelector('span').textContent
      elemento('quadro').replaceChildren(imagem)
      foto.showModal()
    })
  }

  const compartilhar = elemento('compartilhar')
  compartilhar.hidden = false
  compartilhar.addEventListener('click', async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title: 'Cubo Prime · Jornada Heroica', url: endereco })
        return
      } catch (erro) {
        if (erro.name === 'AbortError') return
      }
    }
    campo.value = endereco
    statusLink.textContent = ''
    link.showModal()
  })
  link.querySelector('.copiar button').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(endereco)
      statusLink.textContent = 'Link copiado.'
    } catch {
      campo.focus()
      campo.select()
      campo.setSelectionRange(0, campo.value.length)
      statusLink.textContent = 'Copie o endereço selecionado.'
    }
  })
}

// Os navegadores do iPhone exigem um vídeo que permita avançar e voltar.
// Só buscamos o arquivo após o toque. O link continua funcional sem JavaScript.
const trailer = elemento('trailer')
if (trailer) {
  const capa = elemento('assistir')
  const video = trailer.querySelector('video')
  const fechar = trailer.querySelector('button')
  const aviso = trailer.querySelector('p')
  let pedido
  function encerrar() {
    pedido?.abort()
    video.pause()
    if (video.src.startsWith('blob:')) URL.revokeObjectURL(video.src)
    video.removeAttribute('src')
    video.load()
    video.hidden = aviso.hidden = fechar.hidden = true
    capa.hidden = false
    capa.focus({preventScroll:true})
  }
  fechar.addEventListener('click', encerrar)
  trailer.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !fechar.hidden && !document.fullscreenElement) encerrar()
  })
  capa.addEventListener('click', async e => {
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || !video.canPlayType('video/mp4')) return
    e.preventDefault()
    pedido = new AbortController()
    const {signal} = pedido
    capa.hidden = true
    fechar.hidden = false
    fechar.focus({preventScroll:true})
    let fonte = capa.href
    if (aparelhoIOS) {
      aviso.hidden = false
      try {
        const resposta = await fetch(fonte, {signal})
        if (!resposta.ok) throw Error()
        const dados = await resposta.blob()
        if (signal.aborted) return
        fonte = URL.createObjectURL(dados.slice(0,dados.size,'video/mp4'))
      } catch {
        if (signal.aborted) return
      }
    }
    aviso.hidden = true
    video.hidden = false
    video.src = fonte
    video.focus({preventScroll:true})
    try { await video.play() } catch { /* O controle nativo permite tocar para iniciar. */ }
  })
}
