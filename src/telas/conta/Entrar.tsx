import { useState, type FormEvent } from 'react'
import { Link } from 'react-router'
import { useCampos } from '../../componentes/usar-campos'
import { conta } from '../../servicos'
import { ErroDeConta } from '../../servicos/contratos'
import { CampoDeSenha, erroDoEmail } from './campos-de-conta'
import { PaginaDeConta } from './PaginaDeConta'

export function Entrar() {
  const [enviando, setEnviando] = useState(false)
  const [recusa, setRecusa] = useState('')
  const { valores, campo, erro, validar } = useCampos({ email: '', senha: '' }, (nome, texto) =>
    nome === 'email' ? erroDoEmail(texto) : texto ? undefined : 'Digite sua senha.',
  )

  async function entrar(e: FormEvent) {
    e.preventDefault()
    setRecusa('')
    if (enviando || !validar(['email', 'senha'])) return
    setEnviando(true)
    try {
      await conta.entrar(valores.email, valores.senha)
    } catch (motivo) {
      setRecusa(
        motivo instanceof ErroDeConta
          ? motivo.motivo === 'confirmar-email'
            ? 'Confirme seu e-mail pelo link que enviamos e entre de novo.'
            : 'E-mail ou senha não conferem. Tente de novo ou crie uma conta.'
          : 'Não foi possível entrar. Confira a internet e tente de novo.',
      )
      setEnviando(false)
    }
  }

  return (
    <PaginaDeConta titulo="Entrar">
      <form className="formulario" noValidate onSubmit={entrar}>
        <div className="campo">
          <label htmlFor="campo-email">E-mail</label>
          <input {...campo('email')} type="email" autoComplete="email" autoCapitalize="none" />
          {erro('email')}
        </div>
        <div className="campo">
          <label htmlFor="campo-senha">Senha</label>
          <CampoDeSenha campo={campo('senha')} tipo="current-password" />
          {erro('senha')}
        </div>
        {recusa && (
          <p className="erro" role="alert">
            {recusa}
          </p>
        )}
        <button className="botao">{enviando ? 'Entrando…' : 'Entrar'}</button>
      </form>
      <p className="conta-outra">
        <Link to="/recuperar-senha">Esqueci a senha</Link>
        <br />
        Ainda não tem conta? <Link to="/criar-conta">Criar conta</Link>
      </p>
    </PaginaDeConta>
  )
}
