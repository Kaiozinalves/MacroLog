import { useState } from 'react'

export const SENHA_MINIMA = 8
export const SENHA_FRACA = 'Esta senha é fácil de adivinhar. Escolha outra.'

export const erroDaSenhaNova = (texto: string) => (texto.length >= SENHA_MINIMA ? undefined : `Use pelo menos ${SENHA_MINIMA} caracteres.`)

export function erroDoEmail(texto: string): string | undefined {
  return /^\S+@\S+\.\S+$/.test(texto.trim()) ? undefined : 'Confira o e-mail. Exemplo: nome@email.com'
}

export function CampoDeSenha({ campo, tipo }: { campo: object; tipo: 'current-password' | 'new-password' }) {
  const [visivel, setVisivel] = useState(false)
  return (
    <div className="senha">
      <input {...campo} type={visivel ? 'text' : 'password'} autoComplete={tipo} />
      <button type="button" aria-label={visivel ? 'Ocultar senha' : 'Mostrar senha'} onClick={() => setVisivel(!visivel)}>
        {visivel ? 'Ocultar' : 'Mostrar'}
      </button>
    </div>
  )
}
