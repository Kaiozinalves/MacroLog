import { useState, type FormEvent } from 'react'
import { Link } from 'react-router'
import { useCampos } from '../../componentes/usar-campos'
import { conta } from '../../servicos'
import { erroDoEmail } from './campos-de-conta'
import { PaginaDeConta } from './PaginaDeConta'

export function RecuperarSenha() {
  const [estado, setEstado] = useState<'editando' | 'enviando' | 'enviado' | 'falhou'>('editando')
  const { valores, campo, erro, validar } = useCampos({ email: '' }, (_, texto) => erroDoEmail(texto))

  async function enviar(e: FormEvent) {
    e.preventDefault()
    if (estado === 'enviando' || !validar(['email'])) return
    setEstado('enviando')
    try {
      await conta.recuperarSenha(valores.email)
      setEstado('enviado')
    } catch {
      setEstado('falhou')
    }
  }

  if (estado === 'enviado')
    return (
      <PaginaDeConta titulo="Confira seu e-mail">
        <p role="status">Se houver uma conta com {valores.email.trim()}, o link para criar uma nova senha chega em alguns minutos.</p>
        <Link to="/entrar">Voltar para entrar</Link>
      </PaginaDeConta>
    )

  return (
    <PaginaDeConta titulo="Recuperar senha">
      <form className="formulario" noValidate onSubmit={enviar}>
        <div className="campo">
          <label htmlFor="campo-email">E-mail da conta</label>
          <input {...campo('email')} type="email" autoComplete="email" autoCapitalize="none" />
          {erro('email')}
        </div>
        {estado === 'falhou' && (
          <p className="erro" role="alert">
            O link não foi enviado. Confira a internet e tente de novo.
          </p>
        )}
        <button className="botao">{estado === 'enviando' ? 'Enviando…' : 'Enviar link'}</button>
      </form>
      <p className="conta-outra">
        <Link to="/entrar">Voltar para entrar</Link>
      </p>
    </PaginaDeConta>
  )
}
