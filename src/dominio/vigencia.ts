// Antes do primeiro registro vale o mais antigo, para dias anteriores à criação da conta.
export function vigente<T extends { vigenteDesde: string }>(historico: T[], dia: string): T | undefined {
  const emOrdem = historico.toSorted((a, b) => a.vigenteDesde.localeCompare(b.vigenteDesde))
  return emOrdem.findLast((item) => item.vigenteDesde <= dia) ?? emOrdem[0]
}
