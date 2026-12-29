import { useState, type FormEvent } from 'react'
import { useCampos } from '../../componentes/usar-campos'
import { conta } from '../../servicos'
import { ErroDeConta } from '../../servicos/contratos'
import { CampoDeSenha, erroDaSenhaNova, SENHA_FRACA, SENHA_MINIMA } from './campos-de-conta'
import { PaginaDeConta } from './PaginaDeConta'

export function NovaSenha() {
  const [enviando, setEnviando] = useState(false)
  const [falha, setFalha] = useState('')
  const { valores, campo, erro, validar, definirErro } = useCampos({ senha: '' }, (_, texto) => erroDaSenhaNova(texto))

  async function salvar(e: FormEvent) {
    e.preventDefault()
    setFalha('')
    if (enviando || !validar(['senha'])) return
    setEnviando(true)
    try {
      await conta.trocarSenha(valores.senha)
    } catch (motivo) {
      if (motivo instanceof ErroDeConta) definirErro('senha', motivo.motivo === 'senha-igual' ? 'Escolha uma senha diferente da atual.' : SENHA_FRACA)
      else setFalha('A senha não foi trocada. Confira a internet e tente de novo.')
      setEnviando(false)
    }
  }

  return (
    <PaginaDeConta titulo="Nova senha">
      <form className="formulario" noValidate onSubmit={salvar}>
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
        <button className="botao">{enviando ? 'Salvando…' : 'Salvar senha'}</button>
      </form>
    </PaginaDeConta>
  )
}
