import { Barcode, Camera, MagnifyingGlass, X } from '@phosphor-icons/react'
import { useRef, type ChangeEvent, type RefObject } from 'react'
import { useVidro } from './vidro'
import './folha.css'

type Props = {
  titulo: string
  dialogo: RefObject<HTMLDialogElement | null>
  aoBuscar: () => void
  aoFotografarPrato: (foto: File) => void
  aoFotografarRotulo: (foto: File) => void
}

export function AdicionarAlimento({ titulo, dialogo, aoBuscar, aoFotografarPrato, aoFotografarRotulo }: Props) {
  const vidro = useVidro<HTMLDivElement>()
  const prato = useRef<HTMLInputElement>(null)
  const rotulo = useRef<HTMLInputElement>(null)

  const escolher = (continuar: (foto: File) => void) => (e: ChangeEvent<HTMLInputElement>) => {
    const foto = e.target.files?.[0]
    e.target.value = ''
    if (foto) continuar(foto)
  }

  return (
    <dialog
      ref={dialogo}
      className="folha"
      aria-labelledby="titulo-da-folha"
      onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
    >
      <div ref={vidro} className="vidro folha-conteudo">
        <header>
          <h2 id="titulo-da-folha">{titulo}</h2>
          <button className="botao-icone" aria-label="Fechar" onClick={() => dialogo.current?.close()}>
            <X size={22} />
          </button>
        </header>
        <button className="opcao" onClick={() => prato.current?.click()}>
          <Camera size={26} />
          <span>
            Foto do prato
            <small>Identifica os alimentos e estima os gramas</small>
          </span>
        </button>
        <button className="opcao" onClick={aoBuscar}>
          <MagnifyingGlass size={26} />
          <span>
            Buscar alimento
            <small>Escolha o alimento e digite a quantidade</small>
          </span>
        </button>
        <button className="opcao" onClick={() => rotulo.current?.click()}>
          <Barcode size={26} />
          <span>
            Foto do rótulo
            <small>Lê a tabela nutricional e salva o produto</small>
          </span>
        </button>
        <input ref={prato} data-foto="prato" type="file" accept="image/*" hidden onChange={escolher(aoFotografarPrato)} />
        <input ref={rotulo} data-foto="rotulo" type="file" accept="image/*" hidden onChange={escolher(aoFotografarRotulo)} />
      </div>
    </dialog>
  )
}
