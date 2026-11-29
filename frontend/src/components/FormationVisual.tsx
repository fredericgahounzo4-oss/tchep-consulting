import { useState } from 'react'
import Icon from './Icon'
import { customPhoto, visualFor } from '../data/visuals'
import type { Formation } from '../types'

interface Props {
  formation: Formation
  /** hauteur quand il n'y a pas de photo (illustration seule) */
  fallbackClass?: string
  /** classes ajoutées quand une photo est affichée */
  photoClass?: string
  iconSize?: string
}

/**
 * La carte épouse la forme de la photo (pas de bandes, pas de fond flou) :
 * on limite seulement le format pour que les cartes d'une même ligne restent homogènes.
 */
function clampRatio(r: number): number {
  if (r > 2) return Math.min(r, 2.4) // bandeaux très larges
  return Math.min(Math.max(r, 1), 1.4) // de 1:1 (portrait) à 7:5 (paysage)
}

export default function FormationVisual({ formation, fallbackClass = 'h-56', photoClass = '', iconSize = 'text-6xl' }: Props) {
  const v = visualFor(formation)
  const [customOk, setCustomOk] = useState(false)
  const [customFailed, setCustomFailed] = useState(false)
  const [photoFailed, setPhotoFailed] = useState(false)
  const [ratio, setRatio] = useState(4 / 3)

  const photoMode = Boolean(v.photo && !photoFailed) || customOk

  function onLoad(e: React.SyntheticEvent<HTMLImageElement>) {
    const { naturalWidth: w, naturalHeight: h } = e.currentTarget
    if (w && h) setRatio(clampRatio(w / h))
  }

  return (
    <div
      className={`relative w-full overflow-hidden ${photoMode ? photoClass : fallbackClass}`}
      style={{
        background: `linear-gradient(135deg, ${v.from}, ${v.to})`,
        aspectRatio: photoMode ? String(ratio) : undefined,
      }}
    >
      {/* illustration de secours */}
      <span className="absolute -right-6 -top-6 h-28 w-28 rounded-full bg-white/10" />
      <span className="absolute -bottom-10 -left-6 h-32 w-32 rounded-full bg-white/5" />
      <div className="absolute inset-0 flex items-center justify-center">
        <span className="inline-flex h-20 w-20 items-center justify-center rounded-full border border-white/25 bg-white/10 text-white backdrop-blur-sm">
          <Icon name={v.icon} className={iconSize} />
        </span>
      </div>

      {v.photo && !photoFailed && (
        <img
          src={`/assets/${v.photo}`}
          alt={formation.name}
          loading="lazy"
          onLoad={onLoad}
          onError={() => setPhotoFailed(true)}
          style={{ objectPosition: 'center 25%' }}
          className="absolute inset-0 h-full w-full object-cover"
        />
      )}

      {/* photo déposée dans public/formations/<identifiant>.jpg : elle passe devant */}
      {!customFailed && (
        <img
          src={formation.photo || customPhoto(formation.slug)}
          alt={formation.name}
          loading="lazy"
          onLoad={(e) => {
            setCustomOk(true)
            onLoad(e)
          }}
          onError={() => setCustomFailed(true)}
          style={{ objectPosition: 'center 25%' }}
          className={`absolute inset-0 h-full w-full object-cover ${customOk ? '' : 'opacity-0'}`}
        />
      )}

      {photoMode && (
        <>
          <span className="absolute inset-0 bg-gradient-to-t from-navy/20 to-transparent" />
          <span className="absolute bottom-2 left-2 inline-flex h-8 w-8 items-center justify-center rounded-full bg-navy/70 text-white">
            <Icon name={v.icon} className="text-lg" />
          </span>
        </>
      )}
    </div>
  )
}
