import { useState, type FormEvent, type ReactNode } from 'react'
import { useAviso } from '../../componentes/Aviso'
import { Lente } from '../../componentes/Lente'
import { useCampos } from '../../componentes/usar-campos'
import type { Alimento, Unidade } from '../../dominio/alimento'
import { novoId } from '../../dominio/id'
import { MEDIDAS, type TipoDeMedida } from '../../dominio/medida'
import { caloriasPelosMacros, porcaoPara100 } from '../../dominio/macros'
import { decimal, inteiro, lerNumero, lerQuantidade } from '../../dominio/numero'
import { dados } from '../../servicos'
import type { RotuloLido } from '../../servicos/contratos'

const UNIDADES: Unidade[] = ['g', 'ml']

const NUTRIENTES = [
  { chave: 'kcal', nome: 'Calorias', medida: 'kcal' },
  { chave: 'proteina', nome: 'Proteína', medida: 'g' },
  { chave: 'carboidrato', nome: 'Carboidrato', medida: 'g' },
  { chave: 'gordura', nome: 'Gordura', medida: 'g' },
] as const

type Campo = 'nome' | 'marca' | 'porcao' | 'peso' | (typeof NUTRIENTES)[number]['chave']

const NOMES_DAS_MEDIDAS: Record<TipoDeMedida, string> = {
  unidade: 'Unidade',
  fatia: 'Fatia',
  colher: 'Colher de sopa',
  scoop: 'Scoop',
  pote: 'Pote',
}

const ORDEM: Campo[] = ['nome', 'porcao', 'peso', 'kcal', 'proteina', 'carboidrato', 'gordura']

function erroDoCampo(campo: Campo, texto: string): string | undefined {
  if (campo === 'nome') return texto.trim() ? undefined : 'Dê um nome ao alimento.'
  if (campo === 'porcao') return lerQuantidade(texto) ? undefined : 'Informe o tamanho da porção.'
  if (campo === 'peso') return lerQuantidade(texto) ? undefined : 'Informe o peso.'
  if (campo === 'marca') return undefined
  return lerNumero(texto) === null ? 'Informe um número. Pode ser 0.' : undefined
}

type Props = {
  inicial: Partial<RotuloLido>
  existente?: Alimento
  foto?: ReactNode
  children?: ReactNode
  textoDoBotao?: string
  aoSalvar: (alimento: Alimento, porcao: number) => void
}

export function FormularioDeAlimento({ inicial, existente, foto, children, textoDoBotao = 'Salvar e adicionar', aoSalvar }: Props) {
  const avisar = useAviso()
  const [unidade, setUnidade] = useState<Unidade>(inicial.unidade ?? 'g')
  const [tipoDeMedida, setTipoDeMedida] = useState<TipoDeMedida | ''>(existente?.medida?.tipo ?? '')
  const inicialDo = (chave: (typeof NUTRIENTES)[number]['chave']) => (inicial.macros ? decimal(inicial.macros[chave], 2) : '')
  const { valores, campo, erro, validar } = useCampos<Campo>(
    {
      nome: inicial.nome ?? '',
      marca: inicial.marca ?? '',
      porcao: decimal(inicial.porcao ?? 100),
      peso: existente?.medida ? decimal(existente.medida.peso, 2) : '',
      kcal: inicialDo('kcal'),
      proteina: inicialDo('proteina'),
      carboidrato: inicialDo('carboidrato'),
      gordura: inicialDo('gordura'),
    },
    erroDoCampo,
  )

  const [kcal, proteina, carboidrato, gordura] = NUTRIENTES.map(({ chave }) => lerNumero(valores[chave]))
  const completos = kcal !== null && proteina !== null && carboidrato !== null && gordura !== null
  const kcalEsperada = completos ? caloriasPelosMacros({ proteina, carboidrato, gordura }) : 0
  const divergente = completos && Math.abs(kcalEsperada - kcal) > Math.max(20, kcal * 0.25)

  async function salvar(e: FormEvent) {
    e.preventDefault()
    if (!validar(tipoDeMedida ? ORDEM : ORDEM.filter((c) => c !== 'peso'))) return
    if (!completos) return

    const porcao = lerQuantidade(valores.porcao)!
    const alimento: Alimento = {
      id: existente?.id ?? novoId(),
      nome: valores.nome.trim(),
      marca: valores.marca.trim() || undefined,
      unidade,
      por100: porcaoPara100({ kcal, proteina, carboidrato, gordura }, porcao),
      medida: tipoDeMedida ? { tipo: tipoDeMedida, peso: lerQuantidade(valores.peso)! } : undefined,
      origem: 'proprio',
    }
    try {
      await dados.salvarAlimento(alimento)
    } catch {
      return avisar({ texto: 'O alimento não foi salvo. Tente de novo.' })
    }
    aoSalvar(alimento, porcao)
  }

  return (
    <form className="formulario" noValidate onSubmit={salvar}>
      {foto}
      <div className="campo">
        <label htmlFor="campo-nome">Nome</label>
        <input {...campo('nome')} />
        {erro('nome')}
      </div>
      <div className="campo">
        <label htmlFor="campo-marca">Marca (opcional)</label>
        <input {...campo('marca')} />
      </div>
      <div className="campo">
        <label htmlFor="campo-porcao">Tamanho da porção</label>
        <div className="porcao">
          <input {...campo('porcao')} inputMode="decimal" className="numero" />
          <fieldset className="segmentos">
            <legend className="so-leitor">Unidade</legend>
            <Lente ativo={UNIDADES.indexOf(unidade)} aoEscolher={(i) => setUnidade(UNIDADES[i])} />
            {UNIDADES.map((u) => (
              <label key={u} data-opcao>
                <input className="so-leitor" type="radio" name="unidade" checked={unidade === u} onChange={() => setUnidade(u)} />
                {u}
              </label>
            ))}
          </fieldset>
        </div>
        {erro('porcao')}
      </div>

      <h2>Valores nessa porção</h2>
      {NUTRIENTES.map(({ chave, nome, medida }) => (
        <div key={chave} className="nutriente">
          <label htmlFor={`campo-${chave}`}>{nome}</label>
          <div className="com-medida">
            <input {...campo(chave)} inputMode="decimal" className="numero" />
            <span aria-hidden="true">{medida}</span>
          </div>
          {erro(chave)}
        </div>
      ))}
      <p className="divergencia" role="status">
        {divergente && `Os macros somam cerca de ${inteiro(kcalEsperada)} kcal. Confira se algum valor está trocado.`}
      </p>

      <h2>Contar por</h2>
      <div className="porcao">
        <select aria-label="Contar por" value={tipoDeMedida} onChange={(e) => setTipoDeMedida(e.target.value as TipoDeMedida | '')}>
          <option value="">Só {unidade}</option>
          {Object.entries(NOMES_DAS_MEDIDAS).map(([tipo, nome]) => (
            <option key={tipo} value={tipo}>
              {nome}
            </option>
          ))}
        </select>
      </div>
      {tipoDeMedida && (
        <div className="nutriente">
          <label htmlFor="campo-peso">Peso de 1 {MEDIDAS[tipoDeMedida].singular}</label>
          <div className="com-medida">
            <input {...campo('peso')} inputMode="decimal" className="numero" />
            <span aria-hidden="true">{unidade}</span>
          </div>
          {erro('peso')}
        </div>
      )}

      {children}

      <footer>
        <button className="botao">{textoDoBotao}</button>
      </footer>
    </form>
  )
}
