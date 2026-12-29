import 'fake-indexeddb/auto'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { Refeicao, Registro } from '../../dominio/refeicao'
import { Banco } from './banco'
import { aderenciaDaSemana, aderenciaDoDia, mediaDaSemana, type DiaDoHistorico } from '../../dominio/historico'
import { criarConta, nomeDoBancoAtual } from './conta'
import { criarDados } from './dados'
import { criarLeitorDeFoto, definirResultadoDaProximaFoto, LIMITE_DIARIO } from './leitor-de-foto'

let banco: Banco
const guardado = new Map<string, string>()
vi.stubGlobal('localStorage', {
  getItem: (k: string) => guardado.get(k) ?? null,
  setItem: (k: string, v: string) => guardado.set(k, v),
  removeItem: (k: string) => guardado.delete(k),
})

beforeEach(() => {
  banco = new Banco(`teste-${Math.random()}`)
  guardado.clear()
})
afterEach(() => banco.delete())

const registro = (alimentoId: string, quantidade: number): Registro => ({
  id: alimentoId + quantidade,
  alimentoId,
  nome: alimentoId,
  quantidade,
  unidade: 'g',
  origem: 'manual',
  macros: { kcal: 100, proteina: 1, carboidrato: 1, gordura: 1 },
})
const refeicao = (id: string, data: string, hora: string, registros: Registro[]): Refeicao => ({ id, data, hora, tipo: 'almoco', registros })

describe('dados', () => {
  it('mantém os dados ao reabrir o banco', async () => {
    await criarDados(() => banco).salvarRefeicao(refeicao('a', '2026-12-23', '12:00', [registro('taco-3', 100)]))
    banco.close()
    const reaberto = new Banco(banco.name)
    expect(await criarDados(() => reaberto).refeicoesDoDia('2026-12-23')).toHaveLength(1)
    reaberto.close()
  })
  it('separa por dia, ordena por hora e exclui', async () => {
    const dados = criarDados(() => banco)
    await dados.salvarRefeicao(refeicao('b', '2026-12-23', '19:00', []))
    await dados.salvarRefeicao(refeicao('a', '2026-12-23', '07:00', []))
    await dados.salvarRefeicao(refeicao('c', '2026-12-22', '12:00', []))
    expect((await dados.refeicoesDoDia('2026-12-23')).map((r) => r.id)).toEqual(['a', 'b'])
    await dados.excluirRefeicao('a')
    expect((await dados.refeicoesDoDia('2026-12-23')).map((r) => r.id)).toEqual(['b'])
  })
  it('lista recentes sem repetir, com a última quantidade', async () => {
    const dados = criarDados(() => banco)
    await dados.salvarRefeicao(refeicao('a', '2026-12-22', '12:00', [registro('taco-3', 100), registro('taco-561', 80)]))
    await dados.salvarRefeicao(refeicao('b', '2026-12-23', '12:00', [registro('taco-3', 170)]))
    const recentes = await dados.alimentosRecentes(5)
    expect(recentes.map((r) => [r.id, r.ultimaQuantidade])).toEqual([['taco-3', 170], ['taco-561', 80]])
    expect(await dados.alimentosRecentes(1)).toHaveLength(1)
  })
  it('avisa quando algo muda, até parar de ouvir', async () => {
    const dados = criarDados(() => banco)
    const ouvinte = vi.fn()
    const parar = dados.aoMudar(ouvinte)
    await dados.salvarAtividades('2026-12-23', { treino: true, cardio: false })
    parar()
    await dados.salvarAtividades('2026-12-23', { treino: false, cardio: false })
    expect(ouvinte).toHaveBeenCalledTimes(1)
  })
})

describe('leitor de foto', () => {
  const foto = new Blob()
  const sinal = () => new AbortController().signal
  it('falha pelo motivo escolhido e não gasta o limite', async () => {
    const leitor = criarLeitorDeFoto(() => banco, 0)
    definirResultadoDaProximaFoto('nao-reconhecido')
    await expect(leitor.prato(foto, sinal())).rejects.toMatchObject({ motivo: 'nao-reconhecido' })
    expect(await banco.usoIa.count()).toBe(0)
  })
  it('para no limite diário', async () => {
    const leitor = criarLeitorDeFoto(() => banco, 0)
    for (let i = 0; i < LIMITE_DIARIO; i++) await leitor.prato(foto, sinal())
    await expect(leitor.rotulo(foto, sinal())).rejects.toMatchObject({ motivo: 'limite' })
  })
  it('para quando a tela é fechada', async () => {
    const controle = new AbortController()
    const leitura = criarLeitorDeFoto(() => banco, 50).prato(foto, controle.signal)
    setTimeout(() => controle.abort(), 10)
    await expect(leitura).rejects.toMatchObject({ name: 'AbortError' })
    expect(await banco.usoIa.count()).toBe(0)
  })
})

describe('semana', () => {
  const meta = (vigenteDesde: string, proteina: number) => ({ vigenteDesde, proteina, carboidrato: 200, gordura: 60, tipoDeDia: 'todos' as const })
  it('usa a meta e a rotina de cada dia e só conta dias com registro na média', async () => {
    const dados = criarDados(() => banco)
    await dados.salvarMeta(meta('2026-12-01', 150))
    await dados.salvarMeta(meta('2026-12-23', 180))
    await dados.salvarRotina({ vigenteDesde: '2026-12-01', treino: [0, 2], cardio: [] })
    await dados.salvarRotina({ vigenteDesde: '2026-12-23', treino: [], cardio: [6] })
    await dados.salvarRefeicao(refeicao('a', '2026-12-21', '12:00', [registro('x', 100), registro('y', 100)]))
    await dados.salvarRefeicao(refeicao('b', '2026-12-27', '12:00', [registro('x', 100)]))
    await dados.salvarRefeicao(refeicao('fora', '2026-12-28', '12:00', [registro('x', 100)]))
    const semana = await dados.semana('2026-12-21')
    expect(semana.map((d) => d.meta.proteina)).toEqual([150, 150, 180, 180, 180, 180, 180])
    expect(semana.map((d) => d.planejado.treino)).toEqual([true, false, false, false, false, false, false])
    expect(semana[6].planejado.cardio).toBe(true)
    const media = mediaDaSemana(semana)!
    expect(media.dias).toBe(2)
    expect(media.consumido.kcal).toBe(150)
    expect(media.meta.proteina).toBe(165)
    expect(mediaDaSemana(await dados.semana('2026-11-02'))).toBeNull()
  })
  it('esconde alimento arquivado', async () => {
    const dados = criarDados(() => banco)
    const whey = { id: 'w', nome: 'Whey', unidade: 'g' as const, origem: 'proprio' as const, por100: { kcal: 400, proteina: 80, carboidrato: 10, gordura: 5 } }
    await dados.salvarAlimento(whey)
    expect(await dados.alimentosProprios()).toHaveLength(1)
    await dados.salvarAlimento({ ...whey, arquivado: true })
    expect(await dados.alimentosProprios()).toHaveLength(0)
    expect((await dados.alimentos()).some((a) => a.id === 'w')).toBe(false)
  })
})

describe('aderência', () => {
  const dia = (chave: string, proteina: number, carboidrato: number, gordura: number, temRegistro = true): DiaDoHistorico => ({
    dia: chave,
    temRegistro,
    consumido: { kcal: 0, proteina, carboidrato, gordura },
    meta: { proteina: 100, carboidrato: 200, gordura: 50, vigenteDesde: '2026-01-01', tipoDeDia: 'todos' },
    feito: { treino: false, cardio: false },
    planejado: { treino: false, cardio: false },
  })
  it('desconta por faltar ou passar, menos proteína a mais, sem ficar negativa', () => {
    expect(aderenciaDoDia(dia('2026-12-21', 100, 200, 50))).toBe(1)
    expect(aderenciaDoDia(dia('2026-12-21', 70, 200, 50))).toBeCloseTo(0.9)
    expect(aderenciaDoDia(dia('2026-12-21', 130, 200, 50))).toBe(1)
    expect(aderenciaDoDia(dia('2026-12-21', 100, 260, 50))).toBeCloseTo(0.9)
    expect(aderenciaDoDia(dia('2026-12-21', 100, 200, 65))).toBeCloseTo(0.9)
    expect(aderenciaDoDia(dia('2026-12-21', 100, 900, 50))).toBeCloseTo(2 / 3)
  })
  it('na semana ignora hoje e dias sem registro', () => {
    const semana = [dia('2026-12-21', 100, 200, 50), dia('2026-12-22', 0, 0, 0, false), dia('2026-12-23', 10, 10, 10)]
    expect(aderenciaDaSemana(semana, '2026-12-23')).toEqual({ dias: 1, valor: 1 })
    expect(aderenciaDaSemana([semana[2]], '2026-12-23')).toBeNull()
  })
})

describe('conta', () => {
  it('separa os dados por conta, recusa e-mail repetido e desconhecido', async () => {
    const conta = criarConta(0)
    await expect(conta.entrar('a@x.com', 'qualquer1')).rejects.toMatchObject({ motivo: 'credenciais' })
    await conta.criar(' A@x.com ', 'segredo-123')
    expect(nomeDoBancoAtual()).toBe('macros')
    await expect(conta.criar('a@x.com', 'segredo-123')).rejects.toMatchObject({ motivo: 'email-em-uso' })
    await conta.sair()
    expect(await conta.sessao()).toBeNull()
    await conta.criar('b@x.com', 'segredo-123')
    expect(nomeDoBancoAtual()).toBe('macros-b@x.com')
    await conta.entrar('a@x.com', 'segredo-123')
    expect(nomeDoBancoAtual()).toBe('macros')
    expect([...guardado.values()].join()).not.toContain('segredo-123')
  })
})
