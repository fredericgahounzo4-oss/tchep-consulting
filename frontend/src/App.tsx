import { lazy, Suspense } from 'react'
import { Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import Home from './pages/Home'
import Formations from './pages/Formations'
import FormationDetail from './pages/FormationDetail'
import Centres from './pages/Centres'
import Admissions from './pages/Admissions'
import Preinscription from './pages/Preinscription'
import Insertion from './pages/Insertion'
import APropos from './pages/APropos'
import Actualites from './pages/Actualites'
import Contact from './pages/Contact'
import NotFound from './pages/NotFound'

// Espace d'administration : chargé seulement quand on l'ouvre (le site public reste léger)
const AdminApp = lazy(() => import('./admin/AdminApp'))

export default function App() {
  return (
    <Routes>
      <Route
        path="espace-admin/*"
        element={
          <Suspense fallback={<p className="p-10 text-center text-sm text-muted" role="status">Chargement…</p>}>
            <AdminApp />
          </Suspense>
        }
      />
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="formations" element={<Formations />} />
        <Route path="formations/:slug" element={<FormationDetail />} />
        <Route path="centres" element={<Centres />} />
        <Route path="admissions" element={<Admissions />} />
        <Route path="preinscription" element={<Preinscription />} />
        <Route path="insertion-professionnelle" element={<Insertion />} />
        <Route path="a-propos" element={<APropos />} />
        <Route path="actualites" element={<Actualites />} />
        <Route path="contact" element={<Contact />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
