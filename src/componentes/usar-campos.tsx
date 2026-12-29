import { useState } from 'react'
import './formulario.css'

type Validar<C extends string> = (campo: C, texto: string) => string | undefined

export function useCampos<C extends string>(iniciais: Record<C, string>, validarCampo: Validar<C>) {
  const [valores, setValores] = useState(iniciais)
  const [erros, setErros] = useState<Partial<Record<C, string>>>({})

  const definirErro = (nome: C, erro: string | undefined) => setErros((atuais) => ({ ...atuais, [nome]: erro }))

  return {
    valores,
    definirErro,
    campo: (nome: C) => ({
      id: `campo-${nome}`,
      value: valores[nome],
      'aria-invalid': Boolean(erros[nome]),
      'aria-describedby': erros[nome] ? `erro-${nome}` : undefined,
      autoComplete: 'off',
      onChange: (e: { target: { value: string } }) => {
        const texto = e.target.value
        setValores((atuais) => ({ ...atuais, [nome]: texto }))
        definirErro(nome, undefined)
      },
      onBlur: () => valores[nome] && definirErro(nome, validarCampo(nome, valores[nome])),
    }),
    erro: (nome: C) =>
      erros[nome] && (
        <p id={`erro-${nome}`} className="erro" role="alert">
          {erros[nome]}
        </p>
      ),
    validar(ordem: C[]): boolean {
      const encontrados: Partial<Record<C, string>> = {}
      for (const nome of ordem) encontrados[nome] = validarCampo(nome, valores[nome])
      setErros(encontrados)
      const primeiro = ordem.find((nome) => encontrados[nome])
      if (primeiro) document.getElementById(`campo-${primeiro}`)?.focus()
      return !primeiro
    },
  }
}
