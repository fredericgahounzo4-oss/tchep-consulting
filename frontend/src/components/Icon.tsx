interface Props {
  name: string
  className?: string
}

export default function Icon({ name, className = '' }: Props) {
  return (
    <span className={`material-symbols-outlined ${className}`} aria-hidden="true">
      {name}
    </span>
  )
}
