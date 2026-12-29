import 'fake-indexeddb/auto'
import { readFileSync } from 'node:fs'
import { PGlite } from '@electric-sql/pglite'
import { expect, it, vi } from 'vitest'
import type { Refeicao } from '../src/dominio/refeicao'
import type { ServicoDeDados } from '../src/servicos/contratos'
import { Banco } from '../src/servicos/mock/banco'
import { criarDados as criarDadosLocais } from '../src/servicos/mock/dados'
import { criarImportacao } from '../src/servicos/real/importacao'
import { alimentoDaLinha, linhaDoAlimento, refeicaoDaLinha } from '../src/servicos/real/linhas'

const registro = { id: 'i1', nome: 'Pão', quantidade: 50, unidade: 'g' as const, medida: { tipo: 'fatia' as const, peso: 25 }, emMedida: true, origem: 'manual' as const, alimentoId: 'taco-52', macros: { kcal: 126.5, proteina: 4.7, carboidrato: 24.95, gordura: 1.85 } }
const refeicao: Refeicao = { id: 'r1', data: '2026-12-28', hora: '10:00', tipo: 'cafe', registros: [registro] }

async function aparelhoComDados() {
  const aparelho = new Banco('macros')
  await Promise.all(aparelho.tables.map((t) => t.clear()))
  const locais = criarDadosLocais(() => aparelho)
  await locais.salvarMeta({ proteina: 160, carboidrato: 240, gordura: 75, vigenteDesde: '2026-12-28', tipoDeDia: 'todos' })
  await locais.salvarRotina({ treino: [0], cardio: [6], vigenteDesde: '2026-12-28' })
  await locais.salvarAtividades('2026-12-28', { treino: true, cardio: true })
  await locais.salvarRefeicao(refeicao)
  await locais.salvarPerfil({ nome: 'Ana', objetivo: 'cutting' })
  return aparelho
}

it('copia tudo, pode repetir sem duplicar e não apaga o aparelho', async () => {
  const aparelho = await aparelhoComDados()
  const destino = criarDadosLocais(() => conta)
  const conta = new Banco('conta')
  const importacao = criarImportacao(destino)
  expect(await importacao.resumo()).toEqual({ nome: 'Ana', refeicoes: 1, alimentos: 0 })
  await importacao.trazer()
  await importacao.trazer()
  expect(await destino.refeicoesDoDia('2026-12-28')).toEqual([refeicao])
  expect(await destino.atividadesDoDia('2026-12-28')).toEqual({ treino: true, cardio: true })
  expect(await destino.perfil()).toEqual({ nome: 'Ana', objetivo: 'cutting' })
  expect(await aparelho.refeicoes.count()).toBe(1)
})

it('não dá a conta como pronta se faltar uma refeição', async () => {
  await aparelhoComDados()
  const salvarPerfil = vi.fn()
  const nada = async () => {}
  const destino = { salvarAlimento: nada, salvarMeta: nada, salvarRotina: nada, salvarAtividades: nada, salvarRefeicao: nada, refeicoesDoDia: async () => [], salvarPerfil } as unknown as ServicoDeDados
  await expect(criarImportacao(destino).trazer()).rejects.toThrow(/incompletas/)
  expect(salvarPerfil).not.toHaveBeenCalled()
})

it('a cópia de segurança real entra no banco e volta idêntica', async ({ skip }) => {
  let copia
  try {
    copia = JSON.parse(readFileSync('backup/macros-2026-12-28.json', 'utf8')).tabelas
  } catch {
    return skip()
  }
  const db = new PGlite()
  await db.exec(`create role anon; create role authenticated; create schema auth; create table auth.users (id uuid primary key);
    create function auth.uid() returns uuid language sql stable as $$ select '00000000-0000-0000-0000-00000000000a'::uuid $$;
    insert into auth.users values (auth.uid());`)
  await db.exec(readFileSync('supabase/migrations/20261228000000_inicial.sql', 'utf8'))
  const semVazios = (valor: unknown) => JSON.parse(JSON.stringify(valor))
  for (const r of copia.refeicoes.valores) {
    await db.query('select salvar_refeicao($1::jsonb)', [JSON.stringify(r)])
    const [linha] = (await db.query<never>(`select id, data::text, hora, tipo, (select json_agg(g order by posicao) from registros g where g.refeicao = f.id) as registros from refeicoes f where id = $1`, [r.id])).rows
    const esperada = { ...r, registros: r.registros.map((i: object) => ({ estimado: false, ...i })) }
    expect(semVazios(refeicaoDaLinha(linha))).toEqual(esperada)
  }
  for (const a of copia.alimentos.valores) expect(semVazios(alimentoDaLinha(linhaDoAlimento(a)))).toEqual({ arquivado: false, ...a })
}, 60000)
