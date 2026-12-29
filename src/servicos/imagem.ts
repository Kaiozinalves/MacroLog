const LADO_MAXIMO = 1280

export async function comprimirImagem(arquivo: Blob): Promise<Blob> {
  const imagem = await createImageBitmap(arquivo)
  const escala = Math.min(1, LADO_MAXIMO / Math.max(imagem.width, imagem.height))
  const tela = document.createElement('canvas')
  tela.width = Math.round(imagem.width * escala)
  tela.height = Math.round(imagem.height * escala)
  tela.getContext('2d')!.drawImage(imagem, 0, 0, tela.width, tela.height)
  imagem.close()
  return new Promise((resolver, recusar) =>
    tela.toBlob((b) => (b ? resolver(b) : recusar(new Error('A imagem não pôde ser convertida'))), 'image/jpeg', 0.82),
  )
}
