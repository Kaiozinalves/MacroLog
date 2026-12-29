import { useEffect, useRef } from 'react'
import './vidro.css'

export type Optica = { borda: number; forca: number; desfoque: number }

const PADRAO: Optica = { borda: 22, forca: 76, desfoque: 3 }

// Só o Chromium aceita um filtro SVG em backdrop-filter. Nos outros, o vidro fica com desfoque e brilho.
const aceitaRefracao = 'userAgentData' in navigator

let proximo = 0

// Vermelho e verde guardam o desvio horizontal e vertical de cada ponto, como numa lente de borda arredondada.
function criarMapa(largura: number, altura: number, raio: number, larguraDaBorda: number): string {
  const tela = document.createElement('canvas')
  tela.width = largura
  tela.height = altura
  const contexto = tela.getContext('2d')!
  const imagem = contexto.createImageData(largura, altura)
  const r = Math.min(raio, largura / 2, altura / 2)
  const borda = Math.min(larguraDaBorda, r)
  for (let py = 0; py < altura; py++) {
    for (let px = 0; px < largura; px++) {
      const cx = px + 0.5 - largura / 2
      const cy = py + 0.5 - altura / 2
      const qx = Math.abs(cx) - (largura / 2 - r)
      const qy = Math.abs(cy) - (altura / 2 - r)
      const canto = Math.hypot(Math.max(qx, 0), Math.max(qy, 0))
      const profundidade = r - canto - Math.min(Math.max(qx, qy), 0)
      let nx = 0
      let ny = 0
      if (qx > 0 && qy > 0) {
        nx = (qx / canto) * Math.sign(cx)
        ny = (qy / canto) * Math.sign(cy)
      } else if (qx > qy) nx = Math.sign(cx)
      else ny = Math.sign(cy)
      const curva = 1 - Math.min(Math.max(profundidade, 0) / borda, 1)
      const desvio = 1 - Math.sqrt(1 - curva * curva)
      const i = (py * largura + px) * 4
      imagem.data[i] = 128 - nx * desvio * 127
      imagem.data[i + 1] = 128 - ny * desvio * 127
      imagem.data[i + 2] = 128
      imagem.data[i + 3] = 255
    }
  }
  contexto.putImageData(imagem, 0, 0)
  return tela.toDataURL()
}

function criarFiltro(id: string, largura: number, altura: number, raio: number, { borda, forca, desfoque }: Optica): SVGSVGElement {
  // Cada cor desvia um pouco diferente, o que cria a franja colorida na borda.
  const cor = (nome: string, escala: number, matriz: string) =>
    `<feDisplacementMap in="base" in2="mapa" scale="${escala}" xChannelSelector="R" yChannelSelector="G"/><feColorMatrix values="${matriz} 0 0 0 1 0" result="${nome}"/>`
  const molde = document.createElement('template')
  molde.innerHTML = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><filter id="${id}" filterUnits="userSpaceOnUse" x="0" y="0" width="${largura}" height="${altura}" color-interpolation-filters="sRGB">
    <feImage href="${criarMapa(largura, altura, raio, borda)}" x="0" y="0" width="${largura}" height="${altura}" result="mapa"/>
    <feGaussianBlur in="SourceGraphic" stdDeviation="${desfoque}" edgeMode="duplicate" result="base"/>
    ${cor('r', forca, '1 0 0 0 0 0 0 0 0 0 0 0 0 0 0')}
    ${cor('g', forca * 0.93, '0 0 0 0 0 0 1 0 0 0 0 0 0 0 0')}
    ${cor('b', forca * 0.86, '0 0 0 0 0 0 0 0 0 0 0 0 1 0 0')}
    <feBlend in="r" in2="g" mode="screen" result="rg"/>
    <feBlend in="rg" in2="b" mode="screen"/>
  </filter></svg>`
  return molde.content.firstElementChild as SVGSVGElement
}

export function refratar(elemento: HTMLElement, optica: Optica = PADRAO) {
  if (!aceitaRefracao) return () => {}
  const id = `vidro-${proximo++}`
  let filtro: SVGSVGElement | undefined
  let tamanho = ''

  const observador = new ResizeObserver(() => {
    const { offsetWidth: largura, offsetHeight: altura } = elemento
    if (!largura || !altura || tamanho === `${largura}x${altura}`) return
    tamanho = `${largura}x${altura}`
    filtro?.remove()
    filtro = criarFiltro(id, largura, altura, parseFloat(getComputedStyle(elemento).borderTopLeftRadius), optica)
    document.body.append(filtro)
    elemento.style.setProperty('--refracao', `url(#${id})`)
  })
  observador.observe(elemento)
  return () => {
    observador.disconnect()
    filtro?.remove()
  }
}

export function useVidro<T extends HTMLElement>(optica?: Optica) {
  const ref = useRef<T>(null)
  useEffect(() => (ref.current ? refratar(ref.current, optica) : undefined), [optica])
  return ref
}
