export function inteiro(valor: number): string {
  return Math.round(valor).toLocaleString('pt-BR', { useGrouping: 'always' })
}

export function decimal(valor: number, casas = 1): string {
  return valor.toLocaleString('pt-BR', { maximumFractionDigits: casas, useGrouping: false })
}

export function lerNumero(texto: string): number | null {
  const limpo = texto.trim().replace(',', '.')
  return /^\d+(\.\d+)?$/.test(limpo) ? Number(limpo) : null
}

export function lerQuantidade(texto: string): number | null {
  return lerNumero(texto) || null
}
