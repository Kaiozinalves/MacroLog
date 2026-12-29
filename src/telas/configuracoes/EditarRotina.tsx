import { useState, type FormEvent } from 'react'
import { useAviso } from '../../componentes/Aviso'
import { CamposDeRotina } from '../../componentes/CamposDeRotina'
import '../../componentes/formulario.css'
import { Topo } from '../../componentes/Topo'
import { useVoltar } from '../../componentes/usar-voltar'
import type { Rotina } from '../../dominio/perfil'
import { dados } from '../../servicos'
import { useDados } from '../../servicos/usar-dados'

export function EditarRotina({ hoje }: { hoje: string }) {
  const voltar = useVoltar('/configuracoes')
  const avisar = useAviso()
  const atual = useDados(() => dados.rotinaDoDia(hoje), [hoje])
  const [alterada, setAlterada] = useState<Rotina | null>(null)
  const rotina = alterada ?? atual

  async function salvar(e: FormEvent) {
    e.preventDefault()
    if (!rotina) return
    try {
      await dados.salvarRotina({ treino: rotina.treino, cardio: rotina.cardio, vigenteDesde: hoje })
      voltar()
    } catch {
      avisar({ texto: 'A rotina não foi salva. Tente de novo.' })
    }
  }

  return (
    <div className="tela">
      <Topo titulo="Rotina" acao="Cancelar" aoVoltar={voltar} />
      {rotina && (
        <form className="formulario" onSubmit={salvar}>
          <CamposDeRotina rotina={rotina} aoMudar={setAlterada} />
          <p className="observacao">Vale a partir de hoje. As semanas anteriores continuam com a rotina que tinham.</p>
          <footer>
            <button className="botao">Salvar rotina</button>
          </footer>
        </form>
      )}
    </div>
  )
}
