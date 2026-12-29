import { useLocation, useNavigate } from 'react-router'

export function useVoltar(padrao: string) {
  const navegar = useNavigate()
  const { key } = useLocation()
  return () => (key === 'default' ? navegar(padrao, { replace: true }) : navegar(-1))
}
