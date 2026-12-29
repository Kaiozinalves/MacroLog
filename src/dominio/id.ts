// crypto.randomUUID não existe fora de HTTPS, e o app é testado no celular pelo endereço da rede local.
export function novoId(): string {
  return Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, '0')).join('')
}
