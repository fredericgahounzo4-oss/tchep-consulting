import { Link } from 'react-router-dom'
import Icon from './Icon'
import HeroSlides, { type HeroImage } from './HeroSlides'

interface Props {
  eyebrow: string
  title: string
  children?: React.ReactNode
  crumb: string
  image?: string
  imagePosition?: string
  /** diaporama de photos (une toutes les 5 s) */
  images?: HeroImage[]
}

export default function PageHero({ eyebrow, title, children, crumb, image, imagePosition = 'center', images }: Props) {
  return (
    <section className="relative overflow-hidden bg-navy py-12 text-white">
      {images && images.length > 0 && <HeroSlides images={images} />}
      {image && <img src={image} alt="" style={{ objectPosition: imagePosition }} className="absolute inset-0 h-full w-full object-cover opacity-25" />}
      <div className="container-page relative z-10 space-y-4">
        <nav aria-label="Fil d’Ariane" className="flex items-center gap-1 text-xs font-semibold text-muted-dark">
          <Link to="/" className="hover:text-white">Accueil</Link>
          <Icon name="chevron_right" className="text-base" />
          <span className="text-white">{crumb}</span>
        </nav>
        <span className="inline-block text-[11px] font-semibold uppercase tracking-widest text-accent-soft">{eyebrow}</span>
        <h1 className="max-w-3xl text-balance font-display text-3xl font-extrabold lg:text-4xl">{title}</h1>
        {children && <p className="max-w-prose text-pretty text-muted-dark">{children}</p>}
      </div>
    </section>
  )
}
