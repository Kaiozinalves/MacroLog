import { lazy, Suspense, useState } from 'react'
import { Navigate, Outlet, Route, Routes } from 'react-router'
import { ProvedorDeAviso } from './componentes/Aviso'
import { ComNavegacao } from './componentes/Navegacao'
import { FalhaGeral } from './componentes/FalhaGeral'
import { dados, importacao, leitorDeFoto, temPainelDeTeste } from './servicos'
import { useDados, useSessao } from './servicos/usar-dados'
import { BuscarAlimento } from './telas/alimento/BuscarAlimento'
import { CadastrarAlimento } from './telas/alimento/CadastrarAlimento'
import { Comecar } from './telas/comecar/Comecar'
import { Configuracoes } from './telas/configuracoes/Configuracoes'
import { EditarAlimento, NovoAlimento } from './telas/configuracoes/EditarAlimento'
import { EditarMeta } from './telas/configuracoes/EditarMeta'
import { EditarPerfil } from './telas/configuracoes/EditarPerfil'
import { EditarRotina } from './telas/configuracoes/EditarRotina'
import { MeusAlimentos } from './telas/configuracoes/MeusAlimentos'
import { CriarConta } from './telas/conta/CriarConta'
import { Entrar } from './telas/conta/Entrar'
import { NovaSenha } from './telas/conta/NovaSenha'
import { RecuperarSenha } from './telas/conta/RecuperarSenha'
import { Diario } from './telas/diario/Diario'
import { useHoje } from './telas/diario/usar-hoje'
import { TrazerDados } from './telas/importar/TrazerDados'
import { Historico } from './telas/historico/Historico'
import { EditarRefeicao } from './telas/refeicao/EditarRefeicao'
import { LerPrato } from './telas/refeicao/LerPrato'
import { LerRotulo } from './telas/refeicao/LerRotulo'
import { ProvedorDeRascunho, useRascunho } from './telas/refeicao/rascunho'

const PainelDeTeste = lazy(() => import('./dev/PainelDeTeste'))

export function App() {
  const sessao = useSessao()

  return (
    <FalhaGeral>
      <ProvedorDeAviso>
        {sessao === null && (
          <Routes>
            <Route path="/entrar" element={<Entrar />} />
            <Route path="/criar-conta" element={<CriarConta />} />
            <Route path="/recuperar-senha" element={<RecuperarSenha />} />
            <Route path="*" element={<Navigate to="/entrar" replace />} />
          </Routes>
        )}
        {sessao?.trocandoSenha && <NovaSenha />}
        {sessao && !sessao.trocandoSenha && <AppDaConta key={sessao.email} email={sessao.email} />}
      </ProvedorDeAviso>
    </FalhaGeral>
  )
}

function AppDaConta({ email }: { email: string }) {
  const hoje = useHoje()
  const [diaEscolhido, setDiaEscolhido] = useState<string | null>(null)
  const perfil = useDados(() => dados.perfil(), [])
  const mudarDia = (dia: string) => setDiaEscolhido(dia === hoje ? null : dia)

  if (perfil === undefined) return null
  if (perfil === null) return <PrimeiroAcesso hoje={hoje} />

  return (
    <ProvedorDeRascunho>
      <Routes>
        <Route element={<ComNavegacao dia={diaEscolhido ?? hoje} hoje={hoje} />}>
          <Route path="/" element={<Diario dia={diaEscolhido ?? hoje} hoje={hoje} aoMudarDia={mudarDia} />} />
          <Route path="/historico" element={<Historico hoje={hoje} aoAbrirDia={mudarDia} />} />
          <Route path="/configuracoes" element={<Configuracoes hoje={hoje} email={email} />} />
        </Route>
        <Route path="/configuracoes">
          <Route path="perfil" element={<EditarPerfil perfil={perfil} />} />
          <Route path="metas" element={<EditarMeta hoje={hoje} />} />
          <Route path="rotina" element={<EditarRotina hoje={hoje} />} />
          <Route path="alimentos" element={<MeusAlimentos />} />
          <Route path="alimentos/novo" element={<NovoAlimento />} />
          <Route path="alimentos/:id" element={<EditarAlimento />} />
        </Route>
        <Route path="/refeicao" element={<ComRascunho />}>
          <Route index element={<Editor />} />
          <Route path="buscar" element={<BuscarAlimento />} />
          {leitorDeFoto && <Route path="prato" element={<LerPrato />} />}
          {leitorDeFoto && <Route path="rotulo" element={<LerRotulo />} />}
          <Route path="alimento" element={<CadastrarAlimento />} />
        </Route>
        {temPainelDeTeste && (
          <Route
            path="/dev"
            element={
              <Suspense>
                <PainelDeTeste />
              </Suspense>
            }
          />
        )}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </ProvedorDeRascunho>
  )
}

function PrimeiroAcesso({ hoje }: { hoje: string }) {
  const noAparelho = useDados(async () => (await importacao?.resumo()) ?? null, [])
  const [recusou, setRecusou] = useState(false)

  if (noAparelho === undefined) return null
  if (noAparelho && !recusou) return <TrazerDados resumo={noAparelho} aoRecusar={() => setRecusou(true)} />
  return (
    <Routes>
      <Route path="/comecar" element={<Comecar hoje={hoje} />} />
      <Route path="*" element={<Navigate to="/comecar" replace />} />
    </Routes>
  )
}

function ComRascunho() {
  return useRascunho().rascunho ? <Outlet /> : <Navigate to="/" replace />
}

function Editor() {
  return <EditarRefeicao rascunho={useRascunho().rascunho!} />
}
