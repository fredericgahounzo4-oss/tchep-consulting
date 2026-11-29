import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <section className="container-page py-24 text-center">
      <p className="font-mono text-5xl text-brand">404</p>
      <h1 className="mt-2 font-display text-3xl font-bold">Page introuvable</h1>
      <Link to="/" className="btn-primary mt-6">Retour à l’accueil</Link>
    </section>
  )
}
