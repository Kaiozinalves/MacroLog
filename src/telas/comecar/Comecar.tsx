import { BotaoDeVidro } from '../../componentes/BotaoDeVidro'
import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router'
import { useAviso } from '../../componentes/Aviso'
import { CamposDeMeta, useCamposDeMeta } from '../../componentes/CamposDeMeta'
import { CamposDePerfil } from '../../componentes/CamposDePerfil'
import { CamposDeRotina } from '../../componentes/CamposDeRotina'
import { useCampos } from '../../componentes/usar-campos'
import type { Objetivo, Rotina } from '../../dominio/perfil'
import { conta, dados } from '../../servicos'
import '../../componentes/topo.css'
import './comecar.css'

const TITULOS = ['Seu perfil', 'Sua meta por dia', 'Sua rotina']

export function Comecar({ hoje }: { hoje: string }) {
  const navegar = useNavigate()
  const avisar = useAviso()
  const [passo, setPasso] = useState(0)
  const nome = useCampos({ nome: '' }, (_, texto) => (texto.trim() ? undefined : 'Digite seu nome.'))
  const [objetivo, setObjetivo] = useState<Objetivo | null>(null)
  const [semObjetivo, setSemObjetivo] = useState(false)
  const meta = useCamposDeMeta()
  const [rotina, setRotina] = useState<Rotina>({ treino: [], cardio: [] })

  async function continuar(e: FormEvent) {
    e.preventDefault()
    if (passo === 0) {
      setSemObjetivo(!objetivo)
      if (nome.validar(['nome']) && objetivo) setPasso(1)
      return
    }
    if (passo === 1) {
      if (meta.validarMeta()) setPasso(2)
      return
    }
    try {
      await dados.salvarMeta({ ...meta.meta, vigenteDesde: hoje, tipoDeDia: 'todos' })
      await dados.salvarRotina({ ...rotina, vigenteDesde: hoje })
      // O perfil vai por último: é ele que indica que o primeiro acesso terminou.
      await dados.salvarPerfil({ nome: nome.valores.nome.trim(), objetivo: objetivo! })
      navegar('/', { replace: true })
    } catch {
      avisar({ texto: 'Seus dados não foram salvos. Tente de novo.' })
    }
  }

  return (
    <div className="tela comecar">
      <header className="topo topo-fixo">
        <BotaoDeVidro onClick={() => (passo === 0 ? conta.sair() : setPasso(passo - 1))}>{passo === 0 ? 'Sair' : 'Voltar'}</BotaoDeVidro>
        <span>Passo {passo + 1} de 3</span>
      </header>
      <form className="formulario" noValidate onSubmit={continuar}>
        <h1>{TITULOS[passo]}</h1>
        {passo === 0 && (
          <CamposDePerfil
            campoDeNome={nome.campo('nome')}
            erroDoNome={nome.erro('nome')}
            objetivo={objetivo}
            erroDoObjetivo={semObjetivo ? 'Escolha um objetivo.' : undefined}
            aoMudarObjetivo={(novo) => {
              setObjetivo(novo)
              setSemObjetivo(false)
            }}
          />
        )}
        {passo === 1 && <CamposDeMeta {...meta} />}
        {passo === 2 && (
          <>
            <p>Marque os dias em que você costuma treinar e fazer cardio.</p>
            <CamposDeRotina rotina={rotina} aoMudar={setRotina} />
          </>
        )}
        <footer>
          <button className="botao">{passo === 2 ? 'Abrir o diário' : 'Continuar'}</button>
        </footer>
      </form>
    </div>
  )
}
