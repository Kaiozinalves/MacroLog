export function chaveDoDia(data: Date): string {
  const mes = String(data.getMonth() + 1).padStart(2, '0')
  const dia = String(data.getDate()).padStart(2, '0')
  return `${data.getFullYear()}-${mes}-${dia}`
}

export function somarDias(chave: string, dias: number): string {
  const [ano, mes, dia] = chave.split('-').map(Number)
  return chaveDoDia(new Date(ano, mes - 1, dia + dias))
}

export function horaAtual(data: Date): string {
  return `${String(data.getHours()).padStart(2, '0')}:${String(data.getMinutes()).padStart(2, '0')}`
}

export function nomeDoDia(chave: string, hoje: string): string {
  if (chave === hoje) return 'Hoje'
  if (chave === somarDias(hoje, -1)) return 'Ontem'
  const [ano, mes, dia] = chave.split('-').map(Number)
  const nome = new Date(ano, mes - 1, dia).toLocaleDateString('pt-BR', { weekday: 'long' })
  return nome[0].toUpperCase() + nome.slice(1)
}

export function dataPorExtenso(chave: string): string {
  const [ano, mes, dia] = chave.split('-').map(Number)
  return new Date(ano, mes - 1, dia).toLocaleDateString('pt-BR', { day: 'numeric', month: 'long' })
}

export const DIAS_DA_SEMANA = ['Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado', 'Domingo']

export function diaDaSemana(chave: string): number {
  const [ano, mes, dia] = chave.split('-').map(Number)
  return (new Date(ano, mes - 1, dia).getDay() + 6) % 7
}

export function inicioDaSemana(chave: string): string {
  return somarDias(chave, -diaDaSemana(chave))
}

export function intervaloDaSemana(inicio: string): string {
  const fim = somarDias(inicio, 6)
  if (inicio.slice(0, 7) === fim.slice(0, 7)) return `${Number(inicio.slice(8))} a ${dataPorExtenso(fim)}`
  return `${dataPorExtenso(inicio)} a ${dataPorExtenso(fim)}`
}
