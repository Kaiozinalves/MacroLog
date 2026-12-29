import type { FormEvent } from 'react'
import { useAviso } from '../../componentes/Aviso'
import { CamposDeMeta, useCamposDeMeta } from '../../componentes/CamposDeMeta'
import { Topo } from '../../componentes/Topo'
import { useVoltar } from '../../componentes/usar-voltar'
import type { Meta } from '../../dominio/macros'
import { dados } from '../../servicos'
import { useDados } from '../../servicos/usar-dados'

export function EditarMeta({ hoje }: { hoje: string }) {
  const voltar = useVoltar('/configuracoes')
  const meta = useDados(() => dados.metaDoDia(hoje), [hoje])

  return (
    <div className="tela">
      <Topo titulo="Meta por dia" acao="Cancelar" aoVoltar={voltar} />
      {meta && <Formulario meta={meta} hoje={hoje} aoSalvar={voltar} />}
    </div>
  )
}

function Formulario({ meta, hoje, aoSalvar }: { meta: Meta; hoje: string; aoSalvar: () => void }) {
  const avisar = useAviso()
  const campos = useCamposDeMeta(meta)

  async function salvar(e: FormEvent) {
    e.preventDefault()
    if (!campos.validarMeta()) return
    try {
      await dados.salvarMeta({ ...campos.meta, vigenteDesde: hoje, tipoDeDia: 'todos' })
      aoSalvar()
    } catch {
      avisar({ texto: 'A meta não foi salva. Tente de novo.' })
    }
  }

  return (
    <form className="formulario" noValidate onSubmit={salvar}>
      <CamposDeMeta {...campos} />
      <p className="observacao">Vale a partir de hoje. Os dias anteriores continuam com a meta que tinham.</p>
      <footer>
        <button className="botao">Salvar meta</button>
      </footer>
    </form>
  )
}
