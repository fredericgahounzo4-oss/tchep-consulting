import { useEffect, useState } from 'react'

export interface HeroImage {
  src: string
  alt: string
  /** cadrage vertical/horizontal de la photo (CSS object-position) */
  position?: string
}

interface Props {
  images: HeroImage[]
  /** durée d'affichage de chaque photo, en millisecondes */
  interval?: number
}

/** Diaporama plein cadre : une photo toutes les 5 secondes, fondu enchaîné, couleurs d'origine. */
export default function HeroSlides({ images, interval = 5000 }: Props) {
  const [index, setIndex] = useState(0)

  useEffect(() => {
    if (images.length < 2) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const timer = window.setInterval(() => {
      setIndex((n) => (n + 1) % images.length)
    }, interval)
    // `index` dans les dépendances : un clic sur un point relance le décompte de 5 s
    return () => window.clearInterval(timer)
  }, [images.length, interval, index])

  return (
    <>
      <div className="absolute inset-0 bg-black">
        {images.map((img, i) => (
          <img
            key={img.src}
            src={img.src}
            alt={i === index ? img.alt : ''}
            aria-hidden={i !== index}
            loading={i === 0 ? 'eager' : 'lazy'}
            style={{ objectPosition: img.position ?? 'center' }}
            className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-1000 ease-in-out ${i === index ? 'opacity-100' : 'opacity-0'}`}
          />
        ))}
      </div>
      {/* simple assombrissement neutre (noir) pour lire le texte : aucune teinte de couleur sur la photo */}
      <div className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/50 to-black/15" />
      {images.length > 1 && (
        <div className="absolute bottom-4 right-6 z-10 flex items-center gap-2" role="tablist" aria-label="Photos">
          {images.map((img, i) => (
            <button
              key={img.src}
              type="button"
              role="tab"
              aria-selected={i === index}
              aria-label={`Photo ${i + 1} sur ${images.length}`}
              onClick={() => setIndex(i)}
              className={`h-2.5 rounded-full transition-all ${i === index ? 'w-6 bg-white' : 'w-2.5 bg-white/50 hover:bg-white/80'}`}
            />
          ))}
        </div>
      )}
    </>
  )
}
