import { useEffect, useRef } from 'react'
import { carta } from '../content/carta'

export const CLAVE_CARTA = 'gn_carta_vista'

export default function Carta({ abierta, onCerrar }) {
  const ref = useRef(null)

  useEffect(() => {
    const d = ref.current
    if (abierta && !d.open) d.showModal()
    if (!abierta && d.open) d.close()
  }, [abierta])

  return (
    <dialog
      ref={ref}
      className="carta"
      aria-labelledby="carta-titulo"
      onClose={onCerrar}
      onClick={(e) => e.target === ref.current && ref.current.close()}
    >
      <div className="carta-hoja">
        <h2 id="carta-titulo" className="titulo">{carta.titulo}</h2>
        {carta.parrafos.map((p, i) => (
          <p key={i}>{p}</p>
        ))}
        <p className="carta-firma">{carta.firma}</p>
        <button type="button" onClick={() => ref.current.close()} autoFocus>
          Entrar al cuaderno
        </button>
      </div>
    </dialog>
  )
}
