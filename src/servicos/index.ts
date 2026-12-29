import type { Servicos } from './contratos'

// Sem a configuração do Supabase, o app usa o banco do próprio navegador.
const { servicos }: { servicos: Servicos } = import.meta.env.VITE_SUPABASE_URL ? await import('./real') : await import('./mock')

export const { conta, dados, leitorDeFoto, importacao, temPainelDeTeste } = servicos
