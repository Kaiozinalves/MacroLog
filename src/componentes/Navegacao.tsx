import { ChartBar, GearSix, Notebook, Plus } from '@phosphor-icons/react'
import { useRef } from 'react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router'
import { usePassos } from '../telas/refeicao/passos'
import { useRascunho } from '../telas/refeicao/rascunho'
import { leitorDeFoto } from '../servicos'
import { AdicionarAlimento } from './AdicionarAlimento'
import { Lente } from './Lente'
import { useVidro } from './vidro'
import './navegacao.css'

const DESTINOS = [
  { para: '/', nome: 'Diário', Icone: Notebook },
  { para: '/historico', nome: 'Histórico', Icone: ChartBar },
  { para: '/configuracoes', nome: 'Ajustes', Icone: GearSix },
]

export function ComNavegacao({ dia, hoje }: { dia: string; hoje: string }) {
  const navegar = useNavigate()
  const { pathname } = useLocation()
  const { iniciar } = useRascunho()
  const { comecar } = usePassos()
  const dialogo = useRef<HTMLDialogElement>(null)
  const barra = useVidro<HTMLSpanElement>()
  const botao = useVidro<HTMLButtonElement>()

  return (
    <>
      <Outlet />
      <div className="barra-flutuante">
        <nav className="navegacao" aria-label="Principal">
          <span ref={barra} className="vidro navegacao-fundo" />
          <Lente refrata ativo={DESTINOS.findIndex((d) => d.para === pathname)} aoEscolher={(i) => navegar(DESTINOS[i].para)} />
          {DESTINOS.map(({ para, nome, Icone }) => (
            <NavLink key={para} to={para} end data-opcao>
              {({ isActive }) => (
                <>
                  <Icone size={24} weight={isActive ? 'fill' : 'regular'} />
                  {nome}
                </>
              )}
            </NavLink>
          ))}
        </nav>
        <button
          ref={botao}
          className="vidro adicionar"
          aria-label="Adicionar refeição"
          onClick={() => {
            iniciar(pathname === '/' ? dia : hoje)
            if (leitorDeFoto) dialogo.current?.showModal()
            else comecar(false).aoBuscar()
          }}
        >
          <Plus size={26} weight="bold" />
        </button>
      </div>
      <AdicionarAlimento titulo="Adicionar refeição" dialogo={dialogo} {...comecar(false)} />
    </>
  )
}
