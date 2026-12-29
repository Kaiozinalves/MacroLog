import type { SupabaseClient } from '@supabase/supabase-js'
import { ErroDeConta, type MotivoDeRecusa, type ServicoDeConta } from '../contratos'

const MOTIVOS: Record<string, MotivoDeRecusa> = {
  invalid_credentials: 'credenciais',
  user_already_exists: 'email-em-uso',
  email_exists: 'email-em-uso',
  email_not_confirmed: 'confirmar-email',
  weak_password: 'senha-fraca',
  same_password: 'senha-igual',
}

function conferir(erro: { code?: string } | null) {
  if (!erro) return
  const motivo = MOTIVOS[erro.code ?? '']
  throw motivo ? new ErroDeConta(motivo) : erro
}

export function criarConta(supabase: SupabaseClient): ServicoDeConta {
  const ouvintes = new Set<() => void>()
  let trocandoSenha = false

  supabase.auth.onAuthStateChange((evento) => {
    if (evento === 'PASSWORD_RECOVERY') trocandoSenha = true
    // O Supabase trava se for chamado de dentro deste aviso.
    setTimeout(() => ouvintes.forEach((ouvinte) => ouvinte()))
  })

  return {
    async sessao() {
      const { data } = await supabase.auth.getSession()
      return data.session ? { email: data.session.user.email ?? '', trocandoSenha } : null
    },
    async entrar(email, senha) {
      conferir((await supabase.auth.signInWithPassword({ email: email.trim(), password: senha })).error)
    },
    async criar(email, senha) {
      const { data, error } = await supabase.auth.signUp({ email: email.trim(), password: senha, options: { emailRedirectTo: location.origin } })
      conferir(error)
      if (data.session) return
      // Para um e-mail já cadastrado, o Supabase responde sem erro e sem identidades.
      throw new ErroDeConta(data.user?.identities?.length === 0 ? 'email-em-uso' : 'confirmar-email')
    },
    async recuperarSenha(email) {
      conferir((await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo: location.origin })).error)
    },
    async trocarSenha(senha) {
      conferir((await supabase.auth.updateUser({ password: senha })).error)
      trocandoSenha = false
      ouvintes.forEach((ouvinte) => ouvinte())
    },
    async sair() {
      trocandoSenha = false
      conferir((await supabase.auth.signOut({ scope: 'local' })).error)
    },
    aoMudar(ouvinte) {
      ouvintes.add(ouvinte)
      return () => ouvintes.delete(ouvinte)
    },
  }
}
