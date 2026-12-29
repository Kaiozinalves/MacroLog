export const OBJETIVOS = {
  cutting: { nome: 'Cutting', descricao: 'Perder gordura' },
  bulking: { nome: 'Bulking', descricao: 'Ganhar massa' },
  manutencao: { nome: 'Manutenção', descricao: 'Manter o peso' },
} as const

export type Objetivo = keyof typeof OBJETIVOS

export type Perfil = { nome: string; objetivo: Objetivo }

// Dias da semana de 0 (segunda) a 6 (domingo).
export type Rotina = { treino: number[]; cardio: number[] }

export type RotinaRegistrada = Rotina & { vigenteDesde: string }
