export type Tema = 'automatico' | 'claro' | 'escuro'

declare global {
  interface Window {
    // Definida no index.html.
    aplicarTema(): void
  }
}

export function temaEscolhido(): Tema {
  const salvo = localStorage.getItem('tema')
  return salvo === 'claro' || salvo === 'escuro' ? salvo : 'automatico'
}

export function escolherTema(tema: Tema) {
  if (tema === 'automatico') localStorage.removeItem('tema')
  else localStorage.setItem('tema', tema)
  window.aplicarTema()
}
