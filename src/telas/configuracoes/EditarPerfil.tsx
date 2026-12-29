import { useState, type FormEvent } from 'react'
import { useAviso } from '../../componentes/Aviso'
import { CamposDePerfil } from '../../componentes/CamposDePerfil'
import { Topo } from '../../componentes/Topo'
import { useCampos } from '../../componentes/usar-campos'
import { useVoltar } from '../../componentes/usar-voltar'
import type { Perfil } from '../../dominio/perfil'
import { dados } from '../../servicos'

export function EditarPerfil({ perfil }: { perfil: Perfil }) {
  const voltar = useVoltar('/configuracoes')
  const avisar = useAviso()
  const { valores, campo, erro, validar } = useCampos({ nome: perfil.nome }, (_, texto) => (texto.trim() ? undefined : 'Digite seu nome.'))
  const [objetivo, setObjetivo] = useState(perfil.objetivo)

  async function salvar(e: FormEvent) {
    e.preventDefault()
    if (!validar(['nome'])) return
    try {
      await dados.salvarPerfil({ nome: valores.nome.trim(), objetivo })
      voltar()
    } catch {
      avisar({ texto: 'O perfil não foi salvo. Tente de novo.' })
    }
  }

  return (
    <div className="tela">
      <Topo titulo="Perfil" acao="Cancelar" aoVoltar={voltar} />
      <form className="formulario" noValidate onSubmit={salvar}>
        <CamposDePerfil campoDeNome={campo('nome')} erroDoNome={erro('nome')} objetivo={objetivo} aoMudarObjetivo={setObjetivo} />
        <footer>
          <button className="botao">Salvar perfil</button>
        </footer>
      </form>
    </div>
  )
}
