/**
 * The product wordmark: "check.in" with a red-ish dot on the "i".
 * The "i" is rendered dotless (U+0131) and the tittle is drawn as a coloured disc,
 * so the mark scales with the font size wherever it is used.
 */
export function Wordmark({ className = '', size = 'md' }: { className?: string; size?: 'sm' | 'md' | 'lg' }) {
  const sizes = {
    sm: 'text-base',
    md: 'text-xl',
    lg: 'text-3xl',
  }
  return (
    <span
      className={`inline-flex items-baseline font-display font-semibold tracking-tight text-ink leading-none select-none ${sizes[size]} ${className}`}
      aria-label="check.in"
    >
      <span aria-hidden="true">check</span>
      <span aria-hidden="true" className="text-tan">.</span>
      <span aria-hidden="true" className="relative inline-block">
        ı
        <span
          className="absolute left-1/2 -translate-x-1/2 rounded-full bg-dot"
          style={{ top: '0.08em', width: '0.19em', height: '0.19em' }}
        />
      </span>
      <span aria-hidden="true">n</span>
    </span>
  )
}
