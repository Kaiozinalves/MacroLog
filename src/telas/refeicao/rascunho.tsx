import { createContext, useContext, useState, type ReactNode } from 'react'
import { horaAtual } from '../../dominio/data'
import type { Alimento, Unidade } from '../../dominio/alimento'
import { novoId } from '../../dominio/id'
import { valorNaMedida, type Medida } from '../../dominio/medida'
import { macrosDaQuantidade, type Macros } from '../../dominio/macros'
import { lerQuantidade } from '../../dominio/numero'
import { por100DoRegistro, tipoPeloHorario, type Refeicao, type Registro, type TipoDeRefeicao } from '../../dominio/refeicao'

export type ItemDoRascunho = {
  id: string
  nome: string
  unidade: Unidade
  por100: Macros
  texto: string
  medida?: Medida
  emMedida: boolean
  origem: Registro['origem']
  removido: boolean
  alimentoId?: string
  estimado?: boolean
  fotoId?: string
}

export type Rascunho = {
  id: string
  existente: boolean
  alterado: boolean
  dia: string
  tipo: TipoDeRefeicao
  hora: string
  itens: ItemDoRascunho[]
  fotosNovas: Record<string, Blob>
  itemEmFoco?: string
}

type Contexto = {
  rascunho: Rascunho | null
  fotoPendente: File | null
  iniciar: (dia: string) => void
  abrir: (refeicao: Refeicao) => void
  mudar: (mudanca: Partial<Rascunho>) => void
  mudarItem: (id: string, mudanca: Partial<ItemDoRascunho>) => void
  adicionar: (itens: ItemDoRascunho[], fotos?: Record<string, Blob>) => void
  definirFotoPendente: (foto: File) => void
}

const ContextoDoRascunho = createContext<Contexto | null>(null)

export function useRascunho(): Contexto {
  return useContext(ContextoDoRascunho)!
}

export function quantidadeDoItem({ texto, medida, emMedida }: ItemDoRascunho): number | null {
  const valor = lerQuantidade(texto)
  return valor && medida && emMedida ? valor * medida.peso : valor
}

export function itemDoAlimento(alimento: Alimento, quantidade: number, origem: Registro['origem'], emMedida = Boolean(alimento.medida)): ItemDoRascunho {
  const { unidade, medida } = alimento
  return {
    id: novoId(),
    nome: alimento.marca ? `${alimento.nome} ${alimento.marca}` : alimento.nome,
    unidade,
    medida,
    emMedida,
    por100: alimento.por100,
    texto: valorNaMedida({ quantidade, unidade, medida, emMedida }),
    origem,
    removido: false,
    alimentoId: alimento.id,
  }
}

export function refeicaoDoRascunho(r: Rascunho): Refeicao {
  return {
    id: r.id,
    data: r.dia,
    hora: r.hora,
    tipo: r.tipo,
    registros: r.itens
      .filter((i) => !i.removido)
      .map((item) => {
        const { id, nome, unidade, medida, emMedida, origem, alimentoId, estimado, fotoId, por100 } = item
        const quantidade = quantidadeDoItem(item)!
        return { id, nome, unidade, medida, emMedida, origem, alimentoId, estimado, fotoId, quantidade, macros: macrosDaQuantidade(por100, quantidade) }
      }),
  }
}

export function ProvedorDeRascunho({ children }: { children: ReactNode }) {
  const [rascunho, setRascunho] = useState<Rascunho | null>(null)
  const [fotoPendente, definirFotoPendente] = useState<File | null>(null)

  const mudar = (mudanca: Partial<Rascunho>) => setRascunho((r) => r && { ...r, alterado: true, ...mudanca })

  const contexto: Contexto = {
    rascunho,
    fotoPendente,
    definirFotoPendente,
    mudar,
    iniciar(dia) {
      const agora = new Date()
      setRascunho({
        id: novoId(),
        existente: false,
        alterado: false,
        dia,
        tipo: tipoPeloHorario(agora.getHours()),
        hora: horaAtual(agora),
        itens: [],
        fotosNovas: {},
      })
    },
    abrir(refeicao) {
      setRascunho({
        id: refeicao.id,
        existente: true,
        alterado: false,
        dia: refeicao.data,
        tipo: refeicao.tipo,
        hora: refeicao.hora,
        itens: refeicao.registros.map((registro) => ({
          ...registro,
          por100: por100DoRegistro(registro),
          emMedida: Boolean(registro.emMedida),
          texto: valorNaMedida(registro),
          removido: false,
        })),
        fotosNovas: {},
      })
    },
    mudarItem(id, mudanca) {
      setRascunho((r) => r && { ...r, alterado: true, itens: r.itens.map((i) => (i.id === id ? { ...i, ...mudanca } : i)) })
    },
    adicionar(itens, fotos = {}) {
      setRascunho(
        (r) =>
          r && {
            ...r,
            alterado: true,
            itens: [...r.itens, ...itens],
            fotosNovas: { ...r.fotosNovas, ...fotos },
            itemEmFoco: itens.length === 1 ? itens[0].id : undefined,
          },
      )
    },
  }

  return <ContextoDoRascunho value={contexto}>{children}</ContextoDoRascunho>
}
