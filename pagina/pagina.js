'use strict'

const elemento = id => document.getElementById(id)
const atalho = document.querySelector('nav a')
const apple = /iPhone|iPad|iPod/.test(navigator.userAgent) ||
  (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
if (apple) {
  // A ordem de foco acompanha a ordem visual dos botões.
  elemento('baixar').before(elemento('jogar'))
  elemento('iphone').hidden = false
  atalho.href = '#safari'
  atalho.textContent = 'Como jogar'
}

function abrirSecao() {
  const secao = elemento(location.hash.slice(1))
  if (secao instanceof HTMLDetailsElement) secao.open = true
}
abrirSecao()
window.addEventListener('hashchange', abrirSecao)
atalho.addEventListener('click', () => {
  elemento(atalho.hash.slice(1)).open = true
})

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
