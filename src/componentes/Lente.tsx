import { useEffect, useLayoutEffect, useRef } from 'react'
import { Mola } from './mola'
import { refratar } from './vidro'
import './lente.css'

const INICIO_DO_ARRASTE = 6
const PROJECAO = 0.12
const PAUSA_ANTES_DE_SOLTAR = 80
const OPTICA_DA_GOTA = { borda: 20, forca: 24, desfoque: 0 }

type Props = { ativo: number; aoEscolher: (indice: number) => void; arrastavel?: boolean; refrata?: boolean }

// Marca a opção ativa entre os irmãos com data-opcao e desliza até a próxima. O elemento pai precisa ter position: relative.
export function Lente({ ativo, aoEscolher, arrastavel = true, refrata = false }: Props) {
  const ref = useRef<HTMLSpanElement>(null)
  const controle = useRef<{ irPara: (indice: number) => void }>(null)
  const atual = useRef({ ativo, aoEscolher })
  atual.current = { ativo, aoEscolher }

  useLayoutEffect(() => {
    const lente = ref.current!
    const pai = lente.parentElement!
    const opcoes = () => [...pai.querySelectorAll<HTMLElement>('[data-opcao]')]
    const x = new Mola(0)
    const y = new Mola(0)
    const largura = new Mola(0)
    const altura = new Mola(0)
    const molas = [x, y, largura, altura]
    const semMovimento = matchMedia('(prefers-reduced-motion: reduce)')
    const pararDeRefratar = refrata ? refratar(lente, OPTICA_DA_GOTA) : undefined
    let quadro = 0
    let inicio: number | null = null
    let anterior = 0
    let arrastando = false

    function desenhar() {
      const esticar = Math.min(Math.abs(x.velocidade) / 9000, 0.18)
      lente.style.width = `${largura.valor}px`
      lente.style.height = `${altura.valor}px`
      lente.style.transform = `translate(${x.valor}px, ${y.valor}px) scale(${1 + esticar}, ${1 - esticar * 0.6})`
    }

    function animar(agora: number) {
      const segundos = Math.min((agora - anterior) / 1000, 0.05)
      anterior = agora
      for (const mola of molas) mola.avancar(segundos, arrastando ? 0.14 : 0.34, arrastando ? 1 : 0.78)
      if (molas.every((m) => m.parada)) {
        for (const mola of molas) mola.fixar(mola.alvo)
        quadro = 0
        if (inicio === null) delete lente.dataset.gota
      } else quadro = requestAnimationFrame(animar)
      desenhar()
    }

    function mover() {
      if (semMovimento.matches) {
        for (const mola of molas) mola.fixar(mola.alvo)
        return desenhar()
      }
      if (arrastavel) lente.dataset.gota = ''
      if (quadro) return
      anterior = performance.now()
      quadro = requestAnimationFrame(animar)
    }

    function mirar(indice: number) {
      const opcao = opcoes()[indice]
      lente.hidden = !opcao
      if (!opcao) return false
      x.alvo = opcao.offsetLeft
      y.alvo = opcao.offsetTop
      largura.alvo = opcao.offsetWidth
      altura.alvo = opcao.offsetHeight
      return true
    }

    function encaixar() {
      if (arrastando || !mirar(atual.current.ativo)) return
      for (const mola of molas) mola.fixar(mola.alvo)
      desenhar()
    }

    const maisProxima = (posicao: number) => {
      const distancias = opcoes().map((o) => Math.abs(o.offsetLeft + o.offsetWidth / 2 - posicao))
      return distancias.indexOf(Math.min(...distancias))
    }

    controle.current = {
      irPara(indice) {
        const estavaOculta = lente.hidden
        if (!mirar(indice)) return
        if (estavaOculta) encaixar()
        else mover()
      },
    }
    encaixar()
    const observador = new ResizeObserver(encaixar)
    observador.observe(pai)

    let ponteiro = 0
    let ultimo = { posicao: 0, instante: 0, velocidade: 0 }
    const posicaoDo = (e: PointerEvent) => e.clientX - pai.getBoundingClientRect().left - pai.clientLeft

    function pressionar(e: PointerEvent) {
      if (!arrastavel || e.button !== 0 || !e.isPrimary) return
      ponteiro = e.pointerId
      inicio = posicaoDo(e)
      ultimo = { posicao: inicio, instante: e.timeStamp, velocidade: 0 }
      if (!semMovimento.matches) lente.dataset.gota = ''
    }

    function arrastar(e: PointerEvent) {
      if (inicio === null || e.pointerId !== ponteiro) return
      const posicao = posicaoDo(e)
      if (!arrastando) {
        if (Math.abs(posicao - inicio) < INICIO_DO_ARRASTE) return
        arrastando = true
        pai.setPointerCapture(e.pointerId)
      }
      const dt = Math.max(e.timeStamp - ultimo.instante, 1) / 1000
      ultimo = { posicao, instante: e.timeStamp, velocidade: 0.6 * ((posicao - ultimo.posicao) / dt) + 0.4 * ultimo.velocidade }
      mirar(maisProxima(posicao))
      const minimo = opcoes()[0].offsetLeft
      const maximo = pai.clientWidth - minimo - largura.alvo
      const livre = posicao - largura.alvo / 2
      const preso = Math.min(Math.max(livre, minimo), maximo)
      x.alvo = preso + (livre - preso) * 0.08
      mover()
    }

    function soltar(e: PointerEvent) {
      if (inicio === null || e.pointerId !== ponteiro) return
      inicio = null
      if (!arrastando) {
        if (!quadro) delete lente.dataset.gota
        return
      }
      arrastando = false
      const impulso = e.timeStamp - ultimo.instante > PAUSA_ANTES_DE_SOLTAR ? 0 : ultimo.velocidade * PROJECAO
      const indice = e.type === 'pointercancel' ? atual.current.ativo : maisProxima(ultimo.posicao + impulso)
      mirar(indice)
      mover()
      const ignorarClique = (clique: Event) => {
        clique.preventDefault()
        clique.stopPropagation()
      }
      pai.addEventListener('click', ignorarClique, { capture: true, once: true })
      setTimeout(() => pai.removeEventListener('click', ignorarClique, { capture: true }), 50)
      if (indice !== atual.current.ativo) atual.current.aoEscolher(indice)
    }

    const semArrasteNativo = (e: Event) => e.preventDefault()
    pai.addEventListener('pointerdown', pressionar)
    pai.addEventListener('dragstart', semArrasteNativo)
    window.addEventListener('pointermove', arrastar)
    window.addEventListener('pointerup', soltar)
    window.addEventListener('pointercancel', soltar)
    return () => {
      cancelAnimationFrame(quadro)
      observador.disconnect()
      pararDeRefratar?.()
      pai.removeEventListener('pointerdown', pressionar)
      pai.removeEventListener('dragstart', semArrasteNativo)
      window.removeEventListener('pointermove', arrastar)
      window.removeEventListener('pointerup', soltar)
      window.removeEventListener('pointercancel', soltar)
    }
  }, [arrastavel, refrata])

  useEffect(() => {
    controle.current?.irPara(ativo)
  }, [ativo])

  return <span ref={ref} className="lente" aria-hidden="true" />
}
