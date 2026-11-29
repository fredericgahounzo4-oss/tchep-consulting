import { useSite } from '../context/SiteData'

export default function PhoneLines({ className = '' }: { className?: string }) {
  const { school } = useSite()
  return (
    <div className={`space-y-1 tabular-nums ${className}`}>
      {school.lines.map((l, i) => (
        <p key={i}>
          <span className="text-muted">Ligne {i + 1} :</span>{' '}
          {l.map((n, k) => (
            <span key={n}>
              {k > 0 && ' / '}
              <a href={`tel:+228${n.replace(/ /g, '')}`} className="font-semibold hover:text-brand">{k === 0 ? '+228 ' : ''}{n}</a>
            </span>
          ))}
        </p>
      ))}
    </div>
  )
}
