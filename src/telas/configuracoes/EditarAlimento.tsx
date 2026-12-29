import { Navigate, useParams } from 'react-router'
import { useAviso } from '../../componentes/Aviso'
import { Topo } from '../../componentes/Topo'
import { useVoltar } from '../../componentes/usar-voltar'
import type { Alimento } from '../../dominio/alimento'
import { dados } from '../../servicos'
import { useDados } from '../../servicos/usar-dados'
import { FormularioDeAlimento } from '../alimento/FormularioDeAlimento'
import './configuracoes.css'

const LISTA = '/configuracoes/alimentos'

export function NovoAlimento() {
  const voltar = useVoltar(LISTA)
  return (
    <div className="tela">
      <Topo titulo="Cadastrar alimento" acao="Cancelar" aoVoltar={voltar} />
      <FormularioDeAlimento inicial={{}} textoDoBotao="Salvar alimento" aoSalvar={voltar} />
    </div>
  )
}

export function EditarAlimento() {
  const { id } = useParams()
  const voltar = useVoltar(LISTA)
  const avisar = useAviso()
  const alimentos = useDados(() => dados.alimentosProprios(), [])
  if (!alimentos) return null
  const alimento = alimentos.find((a) => a.id === id)
  if (!alimento) return <Navigate to={LISTA} replace />

  async function excluir(excluido: Alimento) {
    try {
      voltar()
      await dados.salvarAlimento({ ...excluido, arquivado: true })
      avisar({
        texto: `${excluido.nome} excluído dos seus alimentos.`,
        acao: { nome: 'Desfazer', executar: () => dados.salvarAlimento(excluido).catch(() => avisar({ texto: 'O alimento não voltou. Confira a internet.' })) },
      })
    } catch {
      avisar({ texto: 'O alimento não foi excluído. Tente de novo.' })
    }
  }

  return (
    <div className="tela">
      <Topo titulo="Editar alimento" acao="Cancelar" aoVoltar={voltar} />
      <FormularioDeAlimento
        existente={alimento}
        inicial={{ nome: alimento.nome, marca: alimento.marca, unidade: alimento.unidade, porcao: 100, macros: alimento.por100 }}
        textoDoBotao="Salvar alimento"
        aoSalvar={voltar}
      >
        <p className="observacao">Refeições já salvas não mudam.</p>
        <button type="button" className="excluir" onClick={() => excluir(alimento)}>
          Excluir alimento
        </button>
      </FormularioDeAlimento>
    </div>
  )
}
