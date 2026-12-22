import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import MiniMapa from './MiniMapa'
import { buscarUbicacion } from '../lib/geocodificar'
import { comprimirImagen } from '../lib/imagen'
import {
  MAX_FOTOS,
  borrarArchivos,
  guardarViaje,
  mensajeError,
  subirFoto,
  urlFoto,
} from '../lib/viajes'

const clave = (ciudad, pais) => `${ciudad.trim().toLowerCase()}|${pais.trim().toLowerCase()}`

export default function FormViaje({ viaje }) {
  const navigate = useNavigate()
  const esNuevo = !viaje
  const inputFotos = useRef(null)

  const [tipo, setTipo] = useState(viaje?.tipo ?? 'visitado')
  const [fecha, setFecha] = useState(viaje?.fecha ?? '')
  const [ciudad, setCiudad] = useState(viaje?.ciudad ?? '')
  const [pais, setPais] = useState(viaje?.pais ?? '')
  const [titulo, setTitulo] = useState(viaje?.titulo ?? '')
  const [relato, setRelato] = useState(viaje?.relato ?? '')
  const [driveUrl, setDriveUrl] = useState(viaje?.drive_url ?? '')
  const [publicado, setPublicado] = useState(viaje?.publicado ?? false)

  const [pos, setPos] = useState(viaje ? { lat: viaje.lat, lng: viaje.lng } : null)
  // Con qué ciudad/país se buscó la ubicación. Si cambian, hay que volver a buscar.
  const [claveGeo, setClaveGeo] = useState(viaje ? clave(viaje.ciudad, viaje.pais) : '')
  const [buscando, setBuscando] = useState(false)
  const [msgGeo, setMsgGeo] = useState('')

  const [fotos, setFotos] = useState(
    (viaje?.fotos ?? []).map((ruta) => ({ id: ruta, ruta, vista: urlFoto(ruta) }))
  )
  const [quitadas, setQuitadas] = useState([])

  const [error, setError] = useState('')
  const [guardando, setGuardando] = useState(false)

  const fotosRef = useRef(fotos)
  useEffect(() => {
    fotosRef.current = fotos
  }, [fotos])
  useEffect(
    () => () =>
      fotosRef.current.forEach((f) => f.archivo && URL.revokeObjectURL(f.vista)),
    []
  )

  const ubicacionDesactualizada = pos && clave(ciudad, pais) !== claveGeo

  async function onBuscar() {
    setError('')
    setMsgGeo('')
    if (!ciudad.trim() || !pais.trim()) {
      setMsgGeo('Completá ciudad y país antes de buscar.')
      return
    }
    setBuscando(true)
    try {
      const r = await buscarUbicacion(ciudad.trim(), pais.trim())
      if (!r) {
        setMsgGeo('No encontramos ese lugar. Revisá cómo está escrito o ubicá el pin a mano.')
      } else {
        setPos({ lat: r.lat, lng: r.lng })
        setClaveGeo(clave(ciudad, pais))
        setMsgGeo(`Encontrado: ${r.nombre}. Si no es correcto, mové el pin.`)
      }
    } catch (e) {
      setMsgGeo(e.message)
    } finally {
      setBuscando(false)
    }
  }

  function onMoverPin(nueva) {
    setPos(nueva)
    setClaveGeo(clave(ciudad, pais)) // la ubicación quedó confirmada a mano
    setMsgGeo('Ubicación ajustada a mano.')
  }

  function onElegirFotos(e) {
    const elegidas = Array.from(e.target.files)
    e.target.value = ''
    const lugar = MAX_FOTOS - fotos.length
    if (elegidas.length > lugar) {
      setError(`Se pueden subir hasta ${MAX_FOTOS} fotos. Se agregaron solo ${Math.max(lugar, 0)}.`)
    } else {
      setError('')
    }
    const nuevas = elegidas.slice(0, Math.max(lugar, 0)).map((archivo) => ({
      id: crypto.randomUUID(),
      archivo,
      vista: URL.createObjectURL(archivo),
    }))
    setFotos((f) => [...f, ...nuevas])
  }

  function quitarFoto(foto) {
    if (foto.ruta) setQuitadas((q) => [...q, foto.ruta])
    else URL.revokeObjectURL(foto.vista)
    setFotos((f) => f.filter((x) => x.id !== foto.id))
  }

  function hacerPortada(foto) {
    setFotos((f) => [foto, ...f.filter((x) => x.id !== foto.id)])
  }

  function validar() {
    if (!titulo.trim()) return 'Escribí un título.'
    if (!ciudad.trim()) return 'Escribí la ciudad.'
    if (!pais.trim()) return 'Escribí el país.'
    if (tipo === 'visitado' && !fecha) return 'Un viaje visitado necesita fecha.'
    if (!pos) return 'Buscá la ubicación y confirmala en el mapa.'
    if (ubicacionDesactualizada)
      return 'Cambiaste la ciudad o el país: volvé a buscar la ubicación.'
    if (driveUrl.trim() && !driveUrl.trim().startsWith('https://drive.google.com/'))
      return 'El link del álbum tiene que empezar con https://drive.google.com/'
    return ''
  }

  async function onGuardar(e) {
    e.preventDefault()
    const problema = validar()
    if (problema) {
      setError(problema)
      return
    }
    setError('')
    setGuardando(true)
    const id = viaje?.id ?? crypto.randomUUID()
    const subidas = []
    try {
      const rutas = []
      for (const f of fotos) {
        if (f.ruta) {
          rutas.push(f.ruta)
          continue
        }
        const blob = await comprimirImagen(f.archivo)
        const ruta = `${id}/${crypto.randomUUID()}.jpg`
        await subirFoto(ruta, blob)
        subidas.push(ruta)
        rutas.push(ruta)
      }
      await guardarViaje(
        id,
        {
          tipo,
          fecha: fecha || null,
          ciudad: ciudad.trim(),
          pais: pais.trim(),
          lat: pos.lat,
          lng: pos.lng,
          titulo: titulo.trim(),
          relato,
          drive_url: driveUrl.trim() || null,
          fotos: rutas,
          publicado,
        },
        esNuevo
      )
    } catch (err) {
      // No perdemos lo escrito: el formulario sigue como estaba. Solo limpiamos lo subido.
      await borrarArchivos(subidas).catch(() => {})
      setError(err.message?.startsWith('No se pudo') ? err.message : mensajeError(err))
      setGuardando(false)
      return
    }
    // El viaje ya se guardó; ahora borramos los archivos de las fotos quitadas.
    try {
      await borrarArchivos(quitadas)
    } catch {
      /* queda un archivo huérfano; no es grave */
    }
    navigate('/admin', { state: { aviso: 'Viaje guardado.' } })
  }

  return (
    <form onSubmit={onGuardar} className="formulario" noValidate>
      <fieldset className="tipo">
        <legend>Tipo</legend>
        <label className="radio">
          <input type="radio" checked={tipo === 'visitado'} onChange={() => setTipo('visitado')} />
          Visitado
        </label>
        <label className="radio">
          <input type="radio" checked={tipo === 'deseo'} onChange={() => setTipo('deseo')} />
          Quiero ir
        </label>
      </fieldset>

      <label>
        Título
        <input value={titulo} onChange={(e) => setTitulo(e.target.value)} />
      </label>

      <label>
        Fecha {tipo === 'deseo' && <small>(opcional)</small>}
        <input type="date" value={fecha} onChange={(e) => setFecha(e.target.value)} />
      </label>

      <div className="fila">
        <label>
          Ciudad
          <input value={ciudad} onChange={(e) => setCiudad(e.target.value)} />
        </label>
        <label>
          País
          <input value={pais} onChange={(e) => setPais(e.target.value)} />
        </label>
      </div>

      <div>
        <button type="button" onClick={onBuscar} disabled={buscando}>
          {buscando ? 'Buscando…' : 'Buscar ubicación'}
        </button>
        {msgGeo && <p className="aviso">{msgGeo}</p>}
        {ubicacionDesactualizada && (
          <p className="error" role="alert">
            Cambiaste la ciudad o el país: volvé a buscar la ubicación.
          </p>
        )}
      </div>
      {pos && (
        <div>
          <MiniMapa pos={pos} onMover={onMoverPin} />
          <p className="aviso">
            Arrastrá el pin o tocá el mapa para ajustarlo. Mapa © colaboradores de OpenStreetMap.
          </p>
        </div>
      )}

      <label>
        Relato
        <textarea rows={8} value={relato} onChange={(e) => setRelato(e.target.value)} />
      </label>

      <label>
        Link del álbum de Drive <small>(opcional)</small>
        <input
          type="url"
          placeholder="https://drive.google.com/…"
          value={driveUrl}
          onChange={(e) => setDriveUrl(e.target.value)}
        />
      </label>

      <div>
        <strong>
          Fotos ({fotos.length}/{MAX_FOTOS})
        </strong>
        <p className="aviso">La primera es la portada.</p>
        <ul className="fotos-admin">
          {fotos.map((f, i) => (
            <li key={f.id}>
              <img src={f.vista} alt={`Foto ${i + 1}`} />
              {i === 0 && <span className="etiqueta">Portada</span>}
              <div className="acciones">
                {i !== 0 && (
                  <button type="button" className="secundario" onClick={() => hacerPortada(f)}>
                    Portada
                  </button>
                )}
                <button type="button" className="peligro" onClick={() => quitarFoto(f)}>
                  Quitar
                </button>
              </div>
            </li>
          ))}
        </ul>
        <input
          ref={inputFotos}
          type="file"
          accept="image/*"
          multiple
          hidden
          onChange={onElegirFotos}
        />
        <button
          type="button"
          className="secundario"
          disabled={fotos.length >= MAX_FOTOS}
          onClick={() => inputFotos.current.click()}
        >
          Agregar fotos
        </button>
      </div>

      <label className="radio">
        <input type="checkbox" checked={publicado} onChange={(e) => setPublicado(e.target.checked)} />
        Publicado (visible para todos)
      </label>

      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}

      <div className="fila">
        <button type="submit" disabled={guardando}>
          {guardando ? 'Guardando…' : 'Guardar'}
        </button>
        <button type="button" className="secundario" disabled={guardando} onClick={() => navigate('/admin')}>
          Cancelar
        </button>
      </div>
    </form>
  )
}
