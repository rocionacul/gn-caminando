import { lazy, Suspense } from 'react'
import { Route, Routes } from 'react-router-dom'
import RutaProtegida from './components/RutaProtegida'
import Home from './pages/Home'
import Viaje from './pages/Viaje'
// El panel de administración se carga aparte: el público no lo descarga.
const Login = lazy(() => import('./pages/Login'))
const Admin = lazy(() => import('./pages/Admin'))
const AdminForm = lazy(() => import('./pages/AdminForm'))

export default function App() {
  return (
    <Suspense fallback={<p className="aviso pagina">Cargando…</p>}>
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/viaje/:id" element={<Viaje />} />
      <Route path="/admin/login" element={<Login />} />
      <Route
        path="/admin"
        element={
          <RutaProtegida>
            <Admin />
          </RutaProtegida>
        }
      />
      <Route
        path="/admin/nuevo"
        element={
          <RutaProtegida>
            <AdminForm />
          </RutaProtegida>
        }
      />
      <Route
        path="/admin/editar/:id"
        element={
          <RutaProtegida>
            <AdminForm />
          </RutaProtegida>
        }
      />
      <Route path="*" element={<main className="pagina"><p>Esta página no existe.</p></main>} />
    </Routes>
    </Suspense>
  )
}
