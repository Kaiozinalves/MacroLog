import { useState, type FormEvent } from 'react'
import { Link } from 'react-router'
import { useCampos } from '../../componentes/usar-campos'
import { conta } from '../../servicos'
import { ErroDeConta } from '../../servicos/contratos'
import { CampoDeSenha, erroDaSenhaNova, erroDoEmail, SENHA_FRACA, SENHA_MINIMA } from './campos-de-conta'
import { PaginaDeConta } from './PaginaDeConta'

export function CriarConta() {
  const [enviando, setEnviando] = useState(false)
  const [falha, setFalha] = useState('')
  const [confirmar, setConfirmar] = useState(false)
  const { valores, campo, erro, validar, definirErro } = useCampos({ email: '', senha: '' }, (nome, texto) => {
    if (nome === 'email') return erroDoEmail(texto)
    return erroDaSenhaNova(texto)
  })

  async function criar(e: FormEvent) {
    e.preventDefault()
    setFalha('')
    if (enviando || !validar(['email', 'senha'])) return
    setEnviando(true)
    try {
      await conta.criar(valores.email, valores.senha)
    } catch (motivo) {
      if (!(motivo instanceof ErroDeConta)) setFalha('A conta não foi criada. Confira a internet e tente de novo.')
      else if (motivo.motivo === 'confirmar-email') setConfirmar(true)
      else if (motivo.motivo === 'senha-fraca') definirErro('senha', SENHA_FRACA)
      else definirErro('email', 'Já existe uma conta com este e-mail.')
      setEnviando(false)
    }
  }

  if (confirmar)
    return (
      <PaginaDeConta titulo="Confirme seu e-mail">
        <p role="status">Enviamos um link para {valores.email.trim()}. Abra-o neste aparelho para entrar.</p>
        <Link to="/entrar">Ir para entrar</Link>
      </PaginaDeConta>
    )

  return (
    <PaginaDeConta titulo="Criar conta">
      <form className="formulario" noValidate onSubmit={criar}>
        <div className="campo">
          <label htmlFor="campo-email">E-mail</label>
          <input {...campo('email')} type="email" autoComplete="email" autoCapitalize="none" />
          {erro('email')}
        </div>
        <div className="campo">
          <label htmlFor="campo-senha">Senha (mínimo de {SENHA_MINIMA} caracteres)</label>
          <CampoDeSenha campo={campo('senha')} tipo="new-password" />
          {erro('senha')}
        </div>
        {falha && (
          <p className="erro" role="alert">
            {falha}
          </p>
        )}
        <button className="botao">{enviando ? 'Criando…' : 'Criar conta'}</button>
      </form>
      <p className="conta-outra">
        Já tem conta? <Link to="/entrar">Entrar</Link>
      </p>
    </PaginaDeConta>
  )
}
