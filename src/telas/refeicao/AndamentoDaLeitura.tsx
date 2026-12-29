import { useRef } from 'react'
import { Foto } from '../../componentes/Foto'
import type { Leitura } from './usar-leitura'
import './andamento.css'

type Falha = Extract<Leitura<unknown>, { estado: 'falhou' }>['motivo']

type Props = {
  foto: File
  leitura: Leitura<unknown>
  textoLendo: string
  mensagens: Record<Falha, { titulo: string; ajuda: string }>
  alternativa: string
  aoTentarDeNovo: () => void
  aoTrocarFoto: (foto: File) => void
  aoUsarAlternativa: () => void
}

export function AndamentoDaLeitura({ foto, leitura, textoLendo, mensagens, alternativa, aoTentarDeNovo, aoTrocarFoto, aoUsarAlternativa }: Props) {
  const arquivo = useRef<HTMLInputElement>(null)

  return (
    <main className="andamento">
      <Foto arquivo={foto} descricao="Foto escolhida" />
      {leitura.estado === 'lendo' && (
        <>
          <h2 role="status">{textoLendo}</h2>
          {[70, 55, 62].map((largura) => (
            <div key={largura} className="esqueleto" style={{ width: `${largura}%` }} />
          ))}
        </>
      )}
      {leitura.estado === 'falhou' && (
        <div role="alert">
          <h2>{mensagens[leitura.motivo].titulo}</h2>
          <p>{mensagens[leitura.motivo].ajuda}</p>
          {leitura.motivo === 'falha' && (
            <button className="botao" onClick={aoTentarDeNovo}>
              Tentar de novo
            </button>
          )}
          {(leitura.motivo === 'nao-reconhecido' || leitura.motivo === 'imagem') && (
            <button className="botao" onClick={() => arquivo.current?.click()}>
              Escolher outra foto
            </button>
          )}
          <button className={leitura.motivo === 'limite' ? 'botao' : 'botao botao-secundario'} onClick={aoUsarAlternativa}>
            {alternativa}
          </button>
        </div>
      )}
      <input
        ref={arquivo}
        data-foto="outra"
        type="file"
        accept="image/*"
        hidden
        onChange={(e) => e.target.files?.[0] && aoTrocarFoto(e.target.files[0])}
      />
    </main>
  )
}
