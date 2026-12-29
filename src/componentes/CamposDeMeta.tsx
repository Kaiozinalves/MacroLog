import { caloriasPelosMacros, type Meta } from '../dominio/macros'
import { decimal, inteiro, lerQuantidade } from '../dominio/numero'
import { useCampos } from './usar-campos'

const MACROS = [
  { chave: 'proteina', nome: 'Proteína' },
  { chave: 'carboidrato', nome: 'Carboidrato' },
  { chave: 'gordura', nome: 'Gordura' },
] as const

const LIMITE = 1500

export function useCamposDeMeta(inicial?: Meta) {
  const campos = useCampos(
    {
      proteina: inicial ? decimal(inicial.proteina) : '',
      carboidrato: inicial ? decimal(inicial.carboidrato) : '',
      gordura: inicial ? decimal(inicial.gordura) : '',
    },
    (_, texto) => {
      const valor = lerQuantidade(texto)
      if (!valor) return 'Informe os gramas por dia.'
      return valor > LIMITE ? `Informe até ${inteiro(LIMITE)} g.` : undefined
    },
  )
  const ler = (chave: keyof Meta) => lerQuantidade(campos.valores[chave]) ?? 0
  const meta: Meta = { proteina: ler('proteina'), carboidrato: ler('carboidrato'), gordura: ler('gordura') }
  return { ...campos, meta, validarMeta: () => campos.validar(['proteina', 'carboidrato', 'gordura']) }
}

export function CamposDeMeta({ campo, erro, meta }: ReturnType<typeof useCamposDeMeta>) {
  return (
    <>
      {MACROS.map(({ chave, nome }) => (
        <div key={chave} className="nutriente">
          <label htmlFor={`campo-${chave}`}>{nome}</label>
          <div className="com-medida">
            <input {...campo(chave)} inputMode="decimal" className="numero" />
            <span aria-hidden="true">g</span>
          </div>
          {erro(chave)}
        </div>
      ))}
      <p className="total-da-meta" aria-live="polite">
        Calorias por dia <strong className="numero">{inteiro(caloriasPelosMacros(meta))} kcal</strong>
      </p>
    </>
  )
}
