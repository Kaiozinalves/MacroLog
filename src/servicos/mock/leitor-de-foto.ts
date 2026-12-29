import { chaveDoDia } from '../../dominio/data'
import type { Macros } from '../../dominio/macros'
import { ErroDeLeitura, type AlimentoIdentificado, type LeitorDeFoto, type MotivoDeFalha, type RotuloLido } from '../contratos'
import type { Banco } from './banco'

export const LIMITE_DIARIO = 20
const CHAVE_DO_RESULTADO = 'macros:proxima-foto'

export type ResultadoDaFoto = 'sucesso' | MotivoDeFalha

export function resultadoDaProximaFoto(): ResultadoDaFoto {
  return (localStorage.getItem(CHAVE_DO_RESULTADO) as ResultadoDaFoto | null) ?? 'sucesso'
}

export function definirResultadoDaProximaFoto(resultado: ResultadoDaFoto) {
  localStorage.setItem(CHAVE_DO_RESULTADO, resultado)
}

const macros = (kcal: number, proteina: number, carboidrato: number, gordura: number): Macros => ({
  kcal,
  proteina,
  carboidrato,
  gordura,
})

const PRATO: AlimentoIdentificado[] = [
  { nome: 'Arroz branco cozido', gramas: 150, estimativaPor100: macros(130, 2.7, 28, 0.3) },
  { nome: 'Feijão carioca cozido', gramas: 100, estimativaPor100: macros(80, 5, 14, 0.5) },
  { nome: 'Peito de frango grelhado', gramas: 130, estimativaPor100: macros(165, 31, 0, 3.6) },
  { nome: 'Vinagrete', gramas: 60, estimativaPor100: macros(48, 0.9, 5, 2.9) },
]

const ROTULO: RotuloLido = {
  nome: 'Iogurte proteico',
  unidade: 'g',
  porcao: 250,
  macros: macros(150, 25, 12, 0),
}

function esperar(ms: number, sinal: AbortSignal): Promise<void> {
  return new Promise((resolver, recusar) => {
    const espera = setTimeout(resolver, ms)
    sinal.addEventListener('abort', () => {
      clearTimeout(espera)
      recusar(sinal.reason)
    })
  })
}

export function criarLeitorDeFoto(banco: () => Banco, demora = 1800): LeitorDeFoto {
  async function ler<T>(resposta: T, sinal: AbortSignal): Promise<T> {
    const dia = chaveDoDia(new Date())
    const usadas = (await banco().usoIa.get(dia))?.fotos ?? 0
    const resultado = resultadoDaProximaFoto()
    if (usadas >= LIMITE_DIARIO || resultado === 'limite') throw new ErroDeLeitura('limite')
    await esperar(demora, sinal)
    if (resultado !== 'sucesso') throw new ErroDeLeitura(resultado)
    await banco().usoIa.put({ dia, fotos: usadas + 1 })
    return structuredClone(resposta)
  }

  return {
    prato: (_foto, sinal) => ler(PRATO, sinal),
    rotulo: (_foto, sinal) => ler(ROTULO, sinal),
  }
}
