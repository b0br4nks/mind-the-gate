/** Two metro lines that meet at an interchange: an M, and a gate to walk through. */
export function Logo() {
  return (
    <svg className="brand-mark" viewBox="3 14 58 48" fill="none" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M10 55V21L32 42" stroke="var(--line-1)" strokeWidth="11" />
      <path d="M54 55V21L32 42" stroke="var(--line-4)" strokeWidth="11" />
      <circle cx="32" cy="41" r="9" fill="var(--station-fill)" stroke="var(--text)" strokeWidth="5" />
    </svg>
  )
}
