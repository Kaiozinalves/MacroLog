import { describe, expect, it } from 'vitest'
import { diaDaSemana, inicioDaSemana, intervaloDaSemana, nomeDoDia, somarDias } from './data'
import { acharPeloNome, filtrarAlimentos } from './alimento'
import { caloriasPelosMacros, macrosDaQuantidade, porcaoPara100, somar } from './macros'
import { descreverQuantidade, valorNaMedida } from './medida'
import type { MetaRegistrada } from './meta'
import { vigente } from './vigencia'
import { decimal, inteiro, lerNumero, lerQuantidade } from './numero'
import { por100DoRegistro, tipoPeloHorario } from './refeicao'
import { ALIMENTOS_TACO } from '../servicos/taco'

const arroz = { kcal: 128, proteina: 2.5, carboidrato: 28.1, gordura: 0.2 }

describe('macros', () => {
  it('calcula pela quantidade', () => {
    const m = macrosDaQuantidade(arroz, 150)
    expect(m.kcal).toBeCloseTo(192)
    expect(m.carboidrato).toBeCloseTo(42.15)
  })
  it('soma itens e aceita lista vazia', () => {
    expect(somar([arroz, arroz]).kcal).toBe(256)
    expect(somar([]).kcal).toBe(0)
  })
  it('converte a porção do rótulo para 100', () => {
    const por100 = porcaoPara100({ kcal: 150, proteina: 25, carboidrato: 12, gordura: 0 }, 250)
    expect(por100.kcal).toBeCloseTo(60)
    expect(por100.carboidrato).toBeCloseTo(4.8)
    expect(macrosDaQuantidade(por100, 170).proteina).toBeCloseTo(17)
  })
  it('recupera os valores por 100 de um registro salvo', () => {
    const registro = { id: '1', nome: 'Arroz', quantidade: 62.5, unidade: 'g' as const, origem: 'manual' as const, macros: macrosDaQuantidade(arroz, 62.5) }
    expect(por100DoRegistro(registro).kcal).toBeCloseTo(128)
  })
  it('deriva as calorias da meta', () => {
    expect(caloriasPelosMacros({ proteina: 160, carboidrato: 220, gordura: 65 })).toBe(2105)
  })
})

describe('números', () => {
  it('aceita vírgula decimal e recusa valores inválidos', () => {
    expect(lerQuantidade('62,5')).toBe(62.5)
    for (const texto of ['', '0', 'abc', '-5', '1,2,3']) expect(lerQuantidade(texto)).toBeNull()
  })
  it('aceita zero em macros, mas não em quantidade', () => {
    expect(lerNumero('0')).toBe(0)
    expect(lerQuantidade('0')).toBeNull()
  })
  it('mostra decimal com vírgula', () => expect(decimal(4.84)).toBe('4,8'))
  it('separa milhar', () => expect(inteiro(1234.4)).toBe('1.234'))
})

describe('medidas', () => {
  const fatia = { tipo: 'fatia' as const, peso: 25 }
  const pao = (quantidade: number, emMedida = true) => ({ quantidade, unidade: 'g' as const, medida: fatia, emMedida })
  it('mostra a contagem ou os gramas', () => {
    expect(descreverQuantidade(pao(25))).toBe('1 fatia')
    expect(descreverQuantidade(pao(50))).toBe('2 fatias')
    expect(descreverQuantidade(pao(50, false))).toBe('50 g')
    expect(descreverQuantidade({ quantidade: 175, unidade: 'g' })).toBe('175 g')
  })
  it('mantém frações de unidade', () => expect(valorNaMedida(pao(6.25))).toBe('0,25'))
})

describe('datas e horários', () => {
  it('atravessa mês e ano', () => {
    expect(somarDias('2026-12-31', 1)).toBe('2027-01-01')
    expect(somarDias('2026-03-01', -1)).toBe('2026-02-28')
  })
  it('começa a semana na segunda', () => {
    expect(inicioDaSemana('2026-12-23')).toBe('2026-12-21')
    expect(inicioDaSemana('2026-12-27')).toBe('2026-12-21')
    expect(inicioDaSemana('2026-12-21')).toBe('2026-12-21')
    expect(diaDaSemana('2026-12-27')).toBe(6)
    expect(intervaloDaSemana('2026-12-21')).toBe('21 a 27 de dezembro')
    expect(intervaloDaSemana('2026-12-28')).toBe('28 de dezembro a 3 de janeiro')
  })
  it('nomeia o dia', () => {
    expect(nomeDoDia('2026-12-22', '2026-12-23')).toBe('Ontem')
    expect(nomeDoDia('2026-12-21', '2026-12-23')).toBe('Segunda-feira')
  })
  it('sugere a refeição', () => {
    expect([7, 12, 16, 20, 23, 1].map(tipoPeloHorario)).toEqual(['cafe', 'almoco', 'lanche', 'janta', 'ceia', 'ceia'])
  })
})

describe('meta', () => {
  const meta = (vigenteDesde: string, proteina: number): MetaRegistrada => ({ vigenteDesde, proteina, carboidrato: 200, gordura: 60, tipoDeDia: 'todos' })
  it('usa a meta que valia no dia quando ela muda no meio da semana', () => {
    const metas = [meta('2026-12-23', 180), meta('2026-12-01', 150)]
    expect(vigente(metas, '2026-12-22')?.proteina).toBe(150)
    expect(vigente(metas, '2026-12-23')?.proteina).toBe(180)
    expect(vigente(metas, '2026-11-01')?.proteina).toBe(150)
    expect(vigente<MetaRegistrada>([], '2026-12-23')).toBeUndefined()
  })
})

describe('alimentos', () => {
  const nomes = (busca: string) => filtrarAlimentos(ALIMENTOS_TACO, busca).map((a) => a.nome)
  it('busca sem acento e por qualquer palavra', () => {
    expect(nomes('feijao')).toEqual(['Feijão carioca cozido', 'Feijão preto cozido'])
    expect(nomes('frango grel')).toEqual(['Peito de frango grelhado'])
    expect(nomes('xyz')).toEqual([])
  })
  it('mostra primeiro o que começa com o termo', () => expect(nomes('pao')[0]).toBe('Pão de forma integral'))
  it('liga o nome dado pela IA ao alimento da tabela', () => {
    expect(acharPeloNome(ALIMENTOS_TACO, 'arroz branco cozido')?.id).toBe('taco-3')
    expect(acharPeloNome(ALIMENTOS_TACO, 'Vinagrete')).toBeUndefined()
  })
})
