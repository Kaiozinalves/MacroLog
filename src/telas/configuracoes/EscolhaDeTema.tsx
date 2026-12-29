import { useState } from 'react'
import { Lente } from '../../componentes/Lente'
import { escolherTema, temaEscolhido, type Tema } from '../../componentes/tema'

const TEMAS: { chave: Tema; nome: string }[] = [
  { chave: 'automatico', nome: 'Automático' },
  { chave: 'claro', nome: 'Claro' },
  { chave: 'escuro', nome: 'Escuro' },
]

export function EscolhaDeTema() {
  const [tema, setTema] = useState(temaEscolhido)

  function mudar(novo: Tema) {
    setTema(novo)
    escolherTema(novo)
  }

  return (
    <section className="configuracoes-tema">
      <h2>Tema</h2>
      <fieldset className="segmentos">
        <legend className="so-leitor">Tema</legend>
        <Lente ativo={TEMAS.findIndex((t) => t.chave === tema)} aoEscolher={(i) => mudar(TEMAS[i].chave)} />
        {TEMAS.map((t) => (
          <label key={t.chave} data-opcao>
            <input className="so-leitor" type="radio" name="tema" checked={tema === t.chave} onChange={() => mudar(t.chave)} />
            {t.nome}
          </label>
        ))}
      </fieldset>
      <p>Automático acompanha o tema do aparelho.</p>
    </section>
  )
}
