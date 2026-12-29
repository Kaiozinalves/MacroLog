import type { Meta } from './macros'

export type MetaRegistrada = Meta & { vigenteDesde: string; tipoDeDia: 'todos' | 'treino' | 'descanso' }
