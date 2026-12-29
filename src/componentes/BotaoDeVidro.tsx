import type { ComponentProps } from 'react'
import { useVidro } from './vidro'

const OPTICA = { borda: 14, forca: 44, desfoque: 1.5 }

export function BotaoDeVidro({ className = '', ...props }: ComponentProps<'button'>) {
  return <button {...props} ref={useVidro<HTMLButtonElement>(OPTICA)} className={`vidro ${className}`} />
}
