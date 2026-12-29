import type { Macros } from '../dominio/macros'
import { inteiro } from '../dominio/numero'
import './linha-de-macros.css'

export function LinhaDeMacros({ macros, compacta }: { macros: Macros; compacta?: boolean }) {
  return (
    <dl className={compacta ? 'linha-de-macros compacta numero' : 'linha-de-macros numero'}>
      <div className="proteina">
        <dt aria-label="Proteína">{compacta ? 'P' : 'Prot.'}</dt>
        <dd>{inteiro(macros.proteina)} g</dd>
      </div>
      <div className="carboidrato">
        <dt aria-label="Carboidrato">{compacta ? 'C' : 'Carb.'}</dt>
        <dd>{inteiro(macros.carboidrato)} g</dd>
      </div>
      <div className="gordura">
        <dt aria-label="Gordura">{compacta ? 'G' : 'Gord.'}</dt>
        <dd>{inteiro(macros.gordura)} g</dd>
      </div>
    </dl>
  )
}
