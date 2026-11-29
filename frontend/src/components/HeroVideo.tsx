import { useEffect, useRef, useState } from 'react'
import Icon from './Icon'

interface Props {
  src: string
  poster: string
  title: string
}

export default function HeroVideo({ src, poster, title }: Props) {
  const ref = useRef<HTMLVideoElement>(null)
  const [playing, setPlaying] = useState(false)
  const [muted, setMuted] = useState(true)

  useEffect(() => {
    const v = ref.current
    if (!v) return
    v.muted = true
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!reduce) {
      const p: Promise<void> | undefined = v.play()
      p?.catch(() => setPlaying(false))
    }
  }, [])

  function togglePlay() {
    const v = ref.current
    if (!v) return
    if (v.paused) {
      const p: Promise<void> | undefined = v.play()
      p?.catch(() => undefined)
    } else {
      v.pause()
    }
  }

  function toggleSound() {
    const v = ref.current
    if (!v) return
    v.muted = !v.muted
    setMuted(v.muted)
  }

  return (
    <div className="relative aspect-video overflow-hidden rounded-xl border border-navy-line bg-navy-elevated">
      <video
        ref={ref}
        src={src}
        poster={poster}
        title={title}
        aria-label={title}
        className="h-full w-full object-contain"
        muted
        loop
        playsInline
        preload="metadata"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
      />
      <div className="absolute bottom-3 right-3 flex gap-2">
        <button
          type="button"
          onClick={togglePlay}
          aria-label={playing ? 'Mettre la vidéo en pause' : 'Lire la vidéo'}
          className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-navy/80 text-white backdrop-blur transition hover:bg-brand"
        >
          <Icon name={playing ? 'pause' : 'play_arrow'} className="text-2xl" />
        </button>
        <button
          type="button"
          onClick={toggleSound}
          aria-label={muted ? 'Activer le son' : 'Couper le son'}
          className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-navy/80 text-white backdrop-blur transition hover:bg-brand"
        >
          <Icon name={muted ? 'volume_off' : 'volume_up'} className="text-2xl" />
        </button>
      </div>
    </div>
  )
}
