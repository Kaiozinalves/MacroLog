import { readFileSync } from 'node:fs'
import { PGlite } from '@electric-sql/pglite'
import { beforeAll, describe, expect, it } from 'vitest'

const ANA = '00000000-0000-0000-0000-00000000000a'
const BIA = '00000000-0000-0000-0000-00000000000b'
const TABELAS = ['perfis', 'metas', 'rotinas', 'atividades', 'alimentos', 'refeicoes', 'registros']

const db = new PGlite()

// Imita o que o Supabase já traz pronto: usuários, papéis e auth.uid().
beforeAll(async () => {
  await db.exec(`
    create role anon; create role authenticated;
    create schema auth; grant usage on schema auth to authenticated, anon;
    create table auth.users (id uuid primary key);
    create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('app.uid', true), '')::uuid $$;
    insert into auth.users values ('${ANA}'), ('${BIA}');
  `)
  await db.exec(readFileSync('supabase/migrations/20261228000000_inicial.sql', 'utf8'))
}, 60000)

function como<T>(usuario: string | null, sql: string, valores: unknown[] = []) {
  return db.transaction(async (t) => {
    await t.query(`select set_config('app.uid', $1, true)`, [usuario ?? ''])
    await t.exec(`set local role ${usuario ? 'authenticated' : 'anon'}`)
    return (await t.query<T>(sql, valores)).rows
  })
}

const registro = (id: string, quantidade = 100) => ({
  id, nome: 'Arroz', quantidade, unidade: 'g', origem: 'manual', alimentoId: 'taco-3', emMedida: true,
  medida: { tipo: 'fatia', peso: 25 }, macros: { kcal: 62.99999999999999, proteina: 2.9749999999999996, carboidrato: 1, gordura: 0 },
})
const refeicao = (id: string, registros: object[], tipo = 'almoco') => ({ id, data: '2026-12-28', hora: '17:30', tipo, registros })
const salvar = (usuario: string | null, r: object) => como(usuario, 'select public.salvar_refeicao($1::jsonb)', [JSON.stringify(r)])

describe('banco', () => {
  it('grava a refeição com os registros na ordem e sem perder precisão', async () => {
    await salvar(ANA, refeicao('r1', [registro('b'), registro('a', 50)]))
    const linhas = await como<{ id: string; proteina: number; medida: object }>(ANA, 'select id, proteina, medida from registros order by posicao')
    expect(linhas.map((l) => l.id)).toEqual(['b', 'a'])
    expect(linhas[0].proteina).toBe(2.9749999999999996)
    expect(linhas[0].medida).toEqual({ tipo: 'fatia', peso: 25 })
  })

  it('ao salvar de novo troca os registros, e se um for inválido nada muda', async () => {
    await salvar(ANA, refeicao('r1', [registro('c')], 'janta'))
    await expect(salvar(ANA, refeicao('r1', [registro('d'), registro('e', -1)]))).rejects.toThrow()
    expect(await como(ANA, 'select id from registros')).toEqual([{ id: 'c' }])
    expect(await como(ANA, 'select tipo from refeicoes')).toEqual([{ tipo: 'janta' }])
  })

  it('cada pessoa só vê e só altera o que é seu', async () => {
    await como(ANA, `insert into perfis (nome, objetivo) values ('Ana', 'cutting')`)
    await como(ANA, `insert into metas (vigente_desde, proteina, carboidrato, gordura) values ('2026-12-28', 1, 1, 1)`)
    await como(ANA, `insert into rotinas (vigente_desde, treino) values ('2026-12-28', '{0,6}')`)
    await como(ANA, `insert into atividades (dia, treino) values ('2026-12-28', true)`)
    await como(ANA, `insert into alimentos (id, nome, unidade, kcal, proteina, carboidrato, gordura) values ('w', 'Whey', 'g', 1, 1, 1, 1)`)
    for (const tabela of TABELAS) {
      expect(await como(ANA, `select 1 from ${tabela}`), tabela).toHaveLength(1)
      expect(await como(BIA, `select 1 from ${tabela}`), tabela).toHaveLength(0)
      expect(await como(BIA, `delete from ${tabela} returning 1`), tabela).toHaveLength(0)
      await expect(como(null, `select 1 from ${tabela}`), tabela).rejects.toThrow(/permission denied/)
    }
    await expect(como(BIA, `insert into atividades (usuario, dia) values ('${ANA}', '2026-12-29')`)).rejects.toThrow(/row-level security/)
    await expect(salvar(null, refeicao('x', []))).rejects.toThrow(/permission denied/)
  })

  it('duas pessoas podem ter o mesmo identificador, e excluir a refeição leva os registros', async () => {
    await salvar(BIA, refeicao('r1', [registro('c')]))
    await como(BIA, `delete from refeicoes where id = 'r1'`)
    expect(await como(BIA, 'select 1 from registros')).toHaveLength(0)
    expect(await como(ANA, 'select 1 from registros')).toHaveLength(1)
  })
})
