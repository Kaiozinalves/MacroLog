import { CaretRight, Plus } from '@phosphor-icons/react'
import { Link, useNavigate } from 'react-router'
import { Topo } from '../../componentes/Topo'
import { useVoltar } from '../../componentes/usar-voltar'
import { inteiro } from '../../dominio/numero'
import { dados } from '../../servicos'
import { useDados } from '../../servicos/usar-dados'
import './configuracoes.css'

export function MeusAlimentos() {
  const navegar = useNavigate()
  const voltar = useVoltar('/configuracoes')
  const alimentos = useDados(() => dados.alimentosProprios(), [])

  return (
    <div className="tela configuracoes">
      <Topo titulo="Meus alimentos" acao="Voltar" aoVoltar={voltar} />
      {alimentos && (
        <main>
          {alimentos.length === 0 && <p>Os produtos que você cadastrar, à mão ou pela foto do rótulo, ficam aqui.</p>}
          <ul>
            {alimentos.map((a) => (
              <li key={a.id}>
                <Link to={a.id}>
                  <span>
                    {a.nome} {a.marca}
                    <small className="numero">
                      {inteiro(a.por100.kcal)} kcal em 100 {a.unidade}
                    </small>
                  </span>
                  <CaretRight size={18} />
                </Link>
              </li>
            ))}
          </ul>
          <button className="botao botao-secundario" onClick={() => navegar('novo')}>
            <Plus size={18} weight="bold" />
            Cadastrar alimento
          </button>
        </main>
      )}
    </div>
  )
}
