// Mola no formato da Apple: resposta em segundos e amortecimento de 0 a 1 (1 não ultrapassa o alvo).
export class Mola {
  velocidade = 0
  alvo: number

  constructor(public valor: number) {
    this.alvo = valor
  }

  fixar(valor: number) {
    this.valor = this.alvo = valor
    this.velocidade = 0
  }

  avancar(segundos: number, resposta: number, amortecimento: number) {
    const rigidez = (2 * Math.PI / resposta) ** 2
    const atrito = (4 * Math.PI * amortecimento) / resposta
    const passos = Math.ceil(segundos / 0.004)
    const dt = segundos / passos
    for (let i = 0; i < passos; i++) {
      this.velocidade += (rigidez * (this.alvo - this.valor) - atrito * this.velocidade) * dt
      this.valor += this.velocidade * dt
    }
  }

  get parada() {
    return Math.abs(this.alvo - this.valor) < 0.1 && Math.abs(this.velocidade) < 5
  }
}
