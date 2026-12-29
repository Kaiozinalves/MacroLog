import { useState } from 'react'
import { importacao } from '../../servicos'
import type { ResumoDoAparelho } from '../../servicos/contratos'
import { PaginaDeConta } from '../conta/PaginaDeConta'

const contar = (n: number, singular: string, plural: string) => `${n} ${n === 1 ? singular : plural}`

export function TrazerDados({ resumo, aoRecusar }: { resumo: ResumoDoAparelho; aoRecusar: () => void }) {
  const [estado, setEstado] = useState<'parado' | 'trazendo' | 'falhou'>('parado')

  async function trazer() {
    setEstado('trazendo')
    try {
      await importacao!.trazer()
    } catch {
      setEstado('falhou')
    }
  }

  return (
    <PaginaDeConta titulo="Trazer seus registros?">
      <p>
        Este aparelho tem dados de {resumo.nome}: {contar(resumo.refeicoes, 'refeição', 'refeições')} e{' '}
        {contar(resumo.alimentos, 'alimento cadastrado', 'alimentos cadastrados')}, além de meta, rotina, treinos e cardios.
      </p>
      {estado === 'falhou' && (
        <p className="erro" role="alert">
          Nem tudo foi copiado. Confira a internet e tente de novo; nada será duplicado.
        </p>
      )}
      <button className="botao" disabled={estado === 'trazendo'} onClick={trazer}>
        {estado === 'trazendo' ? 'Trazendo…' : 'Trazer para minha conta'}
      </button>
      <button className="botao botao-secundario" disabled={estado === 'trazendo'} onClick={aoRecusar}>
        Começar do zero
      </button>
    </PaginaDeConta>
  )
}
