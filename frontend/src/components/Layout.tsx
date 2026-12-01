import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import Icon from './Icon'
import { NAV } from '../data/school'
import { useSite } from '../context/SiteData'

function TopBar() {
  const { school, nextRentree: r } = useSite()
  return (
    <div className="topbar-animated border-b border-white/10 text-white">
      <div className="container-page flex flex-wrap items-center justify-between gap-x-6 gap-y-1 py-2 text-xs font-semibold">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
          <a href={school.mainTel} className="inline-flex items-center gap-1 hover:underline">
            <Icon name="phone" className="text-base" />
            <span className="tabular-nums">{school.mainPhone}</span>
          </a>
          <a href={`mailto:${school.email}`} className="inline-flex items-center gap-1 hover:underline">
            <Icon name="mail" className="text-base" />
            <span>{school.email}</span>
          </a>
        </div>
        {r && (
          <>
            <p className="hidden md:block">
              Prochaine rentrée : <span className="font-bold">{r.label} {r.year}</span>
            </p>
            <p className="md:hidden">Rentrée : <span className="font-bold">{r.label} {r.year}</span></p>
          </>
        )}
      </div>
    </div>
  )
}

export function Brand({ small = false }: { small?: boolean }) {
  return (
    <Link to="/" className="flex min-w-0 items-center gap-2">
      <img src="/assets/logo-tc.jpeg" alt="Logo TC Consulting" className="h-10 w-auto shrink-0 rounded bg-white object-contain sm:h-12" />
      <span className="font-display font-bold leading-tight tracking-tight text-ink">
        <span className={small ? 'text-sm' : 'text-sm sm:text-base'}>TCHEP</span>
        <br />
        <span className="text-[9px] tracking-wider text-brand sm:text-[11px] sm:tracking-widest">CONSULTING SERVICES</span>
      </span>
    </Link>
  )
}

function Header() {
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()
  useEffect(() => {
    setOpen(false)
  }, [pathname])

  const link = ({ isActive }: { isActive: boolean }) =>
    `pb-1 text-sm font-semibold transition-colors ${isActive ? 'border-b-2 border-brand text-brand' : 'text-muted hover:text-brand'}`

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-white">
      <div className="container-page flex items-center justify-between gap-2 py-3 sm:gap-6">
        <Brand />
        <nav aria-label="Navigation principale" className="hidden items-center gap-5 xl:flex">
          {NAV.map((n) => (
            <NavLink key={n.to} to={n.to} end={n.end} className={link}>{n.label}</NavLink>
          ))}
        </nav>
        <div className="flex shrink-0 items-center gap-2">
          <Link to="/preinscription" className="btn-primary !px-3 !py-2 text-xs normal-case tracking-normal sm:!px-5 sm:text-sm sm:uppercase sm:tracking-wide">
            <span className="sm:hidden">S’inscrire</span>
            <span className="hidden sm:inline">Je m’inscris</span>
          </Link>
          <button
            type="button"
            aria-label={open ? 'Fermer le menu' : 'Ouvrir le menu'}
            aria-expanded={open}
            onClick={() => setOpen((o) => !o)}
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded border border-line xl:hidden"
          >
            <Icon name={open ? 'close' : 'menu'} className="text-2xl" />
          </button>
        </div>
      </div>
      {open && (
        <nav aria-label="Menu mobile" className="border-t border-line bg-white xl:hidden">
          <div className="container-page flex flex-col py-2">
            {NAV.map((n) => (
              <NavLink
                key={n.to}
                to={n.to}
                end={n.end}
                className={({ isActive }) => `border-b border-line py-3 text-sm font-semibold last:border-0 ${isActive ? 'text-brand' : 'text-muted'}`}
              >
                {n.label}
              </NavLink>
            ))}
          </div>
        </nav>
      )}
    </header>
  )
}

function Footer() {
  const { school, annexes } = useSite()
  return (
    <footer className="bg-navy text-white">
      <div className="container-page grid grid-cols-1 gap-8 py-10 md:grid-cols-2 md:gap-10 md:py-12 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-4">
          <img src="/assets/logo-tc.jpeg" alt="Logo TC Consulting" className="h-12 w-auto rounded bg-white object-contain" />
          <div>
            <p className="font-display text-xl font-bold">TCHEP <span className="text-accent">CONSULTING</span> SERVICES</p>
            <p className="text-[11px] font-semibold uppercase tracking-widest text-muted-dark">Formation · Compétences · Avenir</p>
          </div>
          <div className="text-sm text-muted-dark">
            <p>{school.tagline}</p>
            <p className="mt-1 font-mono text-xs">{school.diplomas}</p>
          </div>
        </div>
        <div className="space-y-4 lg:col-span-3">
          <h3 className="font-bold">Liens utiles</h3>
          <ul className="grid grid-cols-2 gap-x-4 gap-y-2.5 text-sm text-muted-dark md:grid-cols-1">
            {NAV.map((n) => (
              <li key={n.to}><Link to={n.to} className="hover:text-white">{n.label}</Link></li>
            ))}
          </ul>
        </div>
        <div className="space-y-4 lg:col-span-3">
          <h3 className="font-bold">Nos coordonnées</h3>
          <div className="space-y-3 text-sm text-muted-dark">
            <p className="font-semibold text-white">{school.nameUpper}</p>
            {school.lines.map((l, i) => (
              <p key={i} className="tabular-nums">
                Ligne {i + 1} :{' '}
                {l.map((n, k) => (
                  <span key={n}>
                    {k > 0 && ' / '}
                    <a href={`tel:+228${n.replace(/ /g, '')}`} className="hover:text-white">{k === 0 ? '+228 ' : ''}{n}</a>
                  </span>
                ))}
              </p>
            ))}
            <p>
              <a href={`mailto:${school.email}`} className="inline-flex items-center gap-1 hover:text-white"><Icon name="mail" className="text-base" />{school.email}</a>
            </p>
            <p>{school.address}</p>
            {annexes.length > 0 && (
              <p><span className="font-semibold text-white">Annexes :</span> {annexes.map((a) => a.name).join(' · ')}</p>
            )}
          </div>
        </div>
        <div className="space-y-4 lg:col-span-2">
          <h3 className="font-bold">Suivez-nous</h3>
          <div className="flex gap-2">
            <a
              href="https://www.facebook.com/profile.php?id=100092771160269"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Facebook de TCHEP Consulting Services"
              className="inline-flex h-9 w-9 items-center justify-center rounded bg-navy-elevated transition-colors hover:bg-navy-line"
            >
              <svg viewBox="0 0 16 16" fill="currentColor" className="h-4 w-4" aria-hidden="true"><path d="M16 8.049c0-4.446-3.582-8.05-8-8.05C3.58 0-.002 3.603-.002 8.05c0 4.017 2.926 7.347 6.75 7.951v-5.625h-2.03V8.05H6.75V6.275c0-2.017 1.195-3.131 3.022-3.131.876 0 1.791.157 1.791.157v1.98h-1.009c-.993 0-1.303.621-1.303 1.258v1.51h2.218l-.354 2.326H9.25V16c3.824-.604 6.75-3.934 6.75-7.951z" /></svg>
            </a>
            <a
              href="https://www.tiktok.com/@tchep.consulting"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="TikTok de TCHEP Consulting Services"
              className="inline-flex h-9 w-9 items-center justify-center rounded bg-navy-elevated transition-colors hover:bg-navy-line"
            >
              <svg viewBox="0 0 16 16" fill="currentColor" className="h-4 w-4" aria-hidden="true"><path d="M9 0h1.98c.144.715.54 1.617 1.235 2.512C12.895 3.389 13.797 4 15 4v2c-1.753 0-3.07-.814-4-1.829V11a5 5 0 1 1-5-5v2a3 3 0 1 0 3 3V0z" /></svg>
            </a>
          </div>
        </div>
      </div>
      <div className="border-t border-navy-line">
        <div className="container-page flex flex-col items-center justify-between gap-3 py-4 text-xs text-muted-dark sm:flex-row">
          <p>© {new Date().getFullYear()} {school.name}. Tous droits réservés.</p>
          <div className="flex flex-wrap items-center gap-4">
            <span>Politique de confidentialité</span>
            <span>Mentions légales</span>
            <a href="#top" className="inline-flex items-center gap-1 hover:text-white"><Icon name="arrow_upward" className="text-base" />Retour en haut</a>
          </div>
        </div>
      </div>
    </footer>
  )
}

export default function Layout() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  return (
    <div id="top" className="flex min-h-screen flex-col">
      <TopBar />
      <Header />
      <main className="flex-1"><Outlet /></main>
      <Footer />
    </div>
  )
}
