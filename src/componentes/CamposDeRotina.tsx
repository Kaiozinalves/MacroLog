import { DIAS_DA_SEMANA } from '../dominio/data'
import type { Rotina } from '../dominio/perfil'

const ATIVIDADES = [
  { chave: 'treino', nome: 'Treino' },
  { chave: 'cardio', nome: 'Cardio' },
] as const

export function CamposDeRotina({ rotina, aoMudar }: { rotina: Rotina; aoMudar: (rotina: Rotina) => void }) {
  return ATIVIDADES.map(({ chave, nome }) => (
    <fieldset key={chave} className="dias">
      <legend>{nome}</legend>
      {DIAS_DA_SEMANA.map((dia, i) => (
        <label key={dia}>
          <input
            className="so-leitor"
            type="checkbox"
            aria-label={`${nome}: ${dia}`}
            checked={rotina[chave].includes(i)}
            onChange={(e) =>
              aoMudar({ ...rotina, [chave]: e.target.checked ? [...rotina[chave], i].sort() : rotina[chave].filter((d) => d !== i) })
            }
          />
          {dia.slice(0, 3)}
        </label>
      ))}
    </fieldset>
  ))
}
