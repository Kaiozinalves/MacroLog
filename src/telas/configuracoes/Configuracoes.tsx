import { CaretRight } from '@phosphor-icons/react'
import { Link } from 'react-router'
import { DIAS_DA_SEMANA } from '../../dominio/data'
import { decimal } from '../../dominio/numero'
import { OBJETIVOS } from '../../dominio/perfil'
import { conta, dados } from '../../servicos'
import { useDados } from '../../servicos/usar-dados'
import { EscolhaDeTema } from './EscolhaDeTema'
import './configuracoes.css'

const listarDias = (dias: number[]) => (dias.length === 0 ? 'nenhum dia' : dias.map((d) => DIAS_DA_SEMANA[d].slice(0, 3).toLowerCase()).join(', '))

export function Configuracoes({ hoje, email }: { hoje: string; email: string }) {
  const atual = useDados(async () => {
    const [perfil, meta, rotina, alimentos] = await Promise.all([
      dados.perfil(),
      dados.metaDoDia(hoje),
      dados.rotinaDoDia(hoje),
      dados.alimentosProprios(),
    ])
    return { perfil, meta, rotina, alimentos }
  }, [hoje])

  return (
    <div className="tela configuracoes com-barra">
      <h1>Ajustes</h1>
      <main>
        {atual?.perfil && (
          <ul>
            <Linha para="perfil" nome="Perfil" valor={`${atual.perfil.nome}, ${OBJETIVOS[atual.perfil.objetivo].nome.toLowerCase()}`} />
            <Linha
              para="metas"
              nome="Meta por dia"
              valor={`Proteína ${decimal(atual.meta.proteina)}\u00a0g, carboidrato ${decimal(atual.meta.carboidrato)}\u00a0g, gordura ${decimal(atual.meta.gordura)}\u00a0g`}
            />
            <Linha para="rotina" nome="Rotina" valor={`Treino: ${listarDias(atual.rotina.treino)}. Cardio: ${listarDias(atual.rotina.cardio)}.`} />
            <Linha
              para="alimentos"
              nome="Meus alimentos"
              valor={atual.alimentos.length === 1 ? '1 alimento cadastrado' : `${atual.alimentos.length} alimentos cadastrados`}
            />
          </ul>
        )}
        <EscolhaDeTema />
        <div className="configuracoes-conta">
          <p>{email}</p>
          <button className="botao botao-secundario" onClick={() => conta.sair()}>
            Sair da conta
          </button>
        </div>
      </main>
    </div>
  )
}

function Linha({ para, nome, valor }: { para: string; nome: string; valor: string }) {
  return (
    <li>
      <Link to={para}>
        <span>
          {nome}
          <small className="numero">{valor}</small>
        </span>
        <CaretRight size={18} />
      </Link>
    </li>
  )
}
