import { useEffect, useRef } from 'react'

// Visor de fotos en una ventana emergente (sin salir del sitio).
// `indice` es la foto abierta, o null si está cerrado.
export default function VisorFotos({ fotos, titulo, indice, onCambiar, onCerrar }) {
  const ref = useRef(null)
  const toqueX = useRef(null)
  const abierto = indice !== null
  const total = fotos.length

  useEffect(() => {
    const d = ref.current
    if (abierto && !d.open) d.showModal()
    if (!abierto && d.open) d.close()
  }, [abierto])

  const ir = (delta) => onCambiar((indice + delta + total) % total)

  function onTeclado(e) {
    if (e.key === 'ArrowLeft') ir(-1)
    if (e.key === 'ArrowRight') ir(1)
  }

  function onToqueFin(e) {
    if (toqueX.current === null) return
    const dx = e.changedTouches[0].clientX - toqueX.current
    toqueX.current = null
    if (Math.abs(dx) > 50) ir(dx < 0 ? 1 : -1) // deslizar para pasar de foto
  }

  return (
    <dialog
      ref={ref}
      className="visor"
      aria-label={`Fotos de ${titulo}`}
      onClose={onCerrar}
      onKeyDown={onTeclado}
      onClick={(e) => e.target === ref.current && ref.current.close()}
    >
      {abierto && (
        <div
          className="visor-contenido"
          onTouchStart={(e) => (toqueX.current = e.touches[0].clientX)}
          onTouchEnd={onToqueFin}
        >
          <img src={fotos[indice]} alt={`Foto ${indice + 1} de ${total} de ${titulo}`} />
          <div className="visor-barra">
            {total > 1 && (
              <button type="button" className="secundario" onClick={() => ir(-1)} aria-label="Foto anterior">
                ‹
              </button>
            )}
            <span aria-live="polite">
              {indice + 1} / {total}
            </span>
            {total > 1 && (
              <button type="button" className="secundario" onClick={() => ir(1)} aria-label="Foto siguiente">
                ›
              </button>
            )}
            <button type="button" onClick={() => ref.current.close()} autoFocus>
              Cerrar
            </button>
          </div>
        </div>
      )}
    </dialog>
  )
}
