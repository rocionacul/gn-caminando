const LADO_MAX = 1600

// Reduce la foto a 1600 px de lado como máximo y la convierte a JPEG.
export async function comprimirImagen(archivo) {
  let bitmap
  try {
    bitmap = await createImageBitmap(archivo, { imageOrientation: 'from-image' })
  } catch {
    throw new Error(`No se pudo leer la foto "${archivo.name}". Probá con otra imagen (JPG o PNG).`)
  }
  const escala = Math.min(1, LADO_MAX / Math.max(bitmap.width, bitmap.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(bitmap.width * escala)
  canvas.height = Math.round(bitmap.height * escala)
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = '#fff' // PNG con transparencia -> fondo blanco
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  bitmap.close()
  const blob = await new Promise((ok) => canvas.toBlob(ok, 'image/jpeg', 0.82))
  if (!blob) throw new Error(`No se pudo procesar la foto "${archivo.name}".`)
  return blob
}
