import { inteiro } from '../../dominio/numero'

type Trecho = { id: string; kcal: number }

export function Regua({ trechos, meta }: { trechos: Trecho[]; meta: number }) {
  const consumido = trechos.reduce((total, t) => total + t.kcal, 0)
  const escala = Math.max(meta, consumido)
  const posicao = (kcal: number) => `${(kcal / escala) * 100}%`
  const marcas = Array.from({ length: Math.floor(escala / 100) + 1 }, (_, i) => i * 100)

  return (
    <div className="regua" role="img" aria-label={`${inteiro(consumido)} de ${inteiro(meta)} kcal consumidas`}>
      <div className="regua-trilho">
        {trechos.map((t) => (
          <span key={t.id} className="regua-trecho" style={{ width: posicao(t.kcal) }} />
        ))}
        {consumido > meta && <span className="regua-excedente" style={{ left: posicao(meta) }} />}
      </div>
      <div className="regua-marcas numero">
        {marcas.map((kcal) => (
          <span key={kcal} className={kcal % 500 === 0 ? 'maior' : undefined} style={{ left: posicao(kcal) }}>
            {kcal % 500 === 0 && <span>{inteiro(kcal)}</span>}
          </span>
        ))}
      </div>
    </div>
  )
}
