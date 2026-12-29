import type { ReactNode } from 'react'
import { Lente } from './Lente'
import { OBJETIVOS, type Objetivo } from '../dominio/perfil'

const CHAVES = Object.keys(OBJETIVOS) as Objetivo[]

type Props = {
  campoDeNome: object
  erroDoNome: ReactNode
  objetivo: Objetivo | null
  erroDoObjetivo?: string
  aoMudarObjetivo: (objetivo: Objetivo) => void
}

export function CamposDePerfil({ campoDeNome, erroDoNome, objetivo, erroDoObjetivo, aoMudarObjetivo }: Props) {
  return (
    <>
      <div className="campo">
        <label htmlFor="campo-nome">Nome</label>
        <input {...campoDeNome} autoComplete="given-name" />
        {erroDoNome}
      </div>
      <fieldset className="opcoes">
        <legend>Objetivo</legend>
        <div>
          <Lente arrastavel={false} ativo={objetivo ? CHAVES.indexOf(objetivo) : -1} aoEscolher={(i) => aoMudarObjetivo(CHAVES[i])} />
          {CHAVES.map((chave) => (
            <label key={chave} data-opcao>
              <input type="radio" name="objetivo" checked={objetivo === chave} onChange={() => aoMudarObjetivo(chave)} />
              <span>
                {OBJETIVOS[chave].nome}
                <small>{OBJETIVOS[chave].descricao}</small>
              </span>
            </label>
          ))}
        </div>
        {erroDoObjetivo && (
          <p className="erro" role="alert">
            {erroDoObjetivo}
          </p>
        )}
      </fieldset>
    </>
  )
}
