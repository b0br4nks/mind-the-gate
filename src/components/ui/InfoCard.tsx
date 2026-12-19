import type { ReactNode } from 'react'

interface InfoCardProps {
  title: ReactNode
  /** Small status shown on the right of the title (a chip, a counter). */
  chip?: ReactNode
  className?: string
  children: ReactNode
}

/** A card of plain-language facts under a diagram, used by chapters with no code on screen. */
export function InfoCard({ title, chip, className, children }: InfoCardProps) {
  return (
    <section className={`info-card${className ? ` ${className}` : ''}`}>
      <header className="info-card-head">
        <span className="info-card-title">{title}</span>
        {chip}
      </header>
      {children}
    </section>
  )
}
