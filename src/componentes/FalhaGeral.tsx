import { Component, type ReactNode } from 'react'

export class FalhaGeral extends Component<{ children: ReactNode }, { falhou: boolean }> {
  state = { falhou: false }

  static getDerivedStateFromError() {
    return { falhou: true }
  }

  render() {
    if (!this.state.falhou) return this.props.children
    return (
      <main className="tela falha-geral">
        <h1>Não foi possível abrir seus dados</h1>
        <p>O que você já salvou continua guardado. Confira a internet e recarregue o app.</p>
        <button className="botao" onClick={() => location.reload()}>
          Recarregar
        </button>
      </main>
    )
  }
}
