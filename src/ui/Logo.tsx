/**
 * Session 18b: the AIMayday lighthouse (a light that keeps guiding you when everything
 * else is dark: the app works when the internet is down). Flat shapes, colours from the
 * tokens so it follows light / dark. Source files and rules: /brand/README.md.
 * Never orange: orange is for danger only.
 */
import './logo.css'

export function LogoMark({ size = 36, className }: { size?: number; className?: string }) {
  return (
    <svg className={className ? `logo ${className}` : 'logo'} viewBox="0 0 64 64" width={size} height={size} aria-hidden="true" focusable="false">
      <path className="logo__beam" d="M26 15 9 11v11l17-4zM38 15l17-4v11l-17-4zM26 13h12v7H26z" />
      <path className="logo__roof" d="M23 12 32 4l9 8zM22 21h20v3H22z" />
      {/* The tower is two pieces around the band so no hairline shows at its edges. */}
      <path className="logo__tower" d="M25 24h14l1.76 12H23.24zM22.35 42h19.3L44 58H20zM14 58h36v3H14z" />
      <path className="logo__band" d="M23.24 36h17.52l.89 6H22.35z" />
    </svg>
  )
}

/** Mark + "AIMayday": "AI" in the brand colour, "Mayday" in the text colour. */
export function LogoWordmark({ className, size }: { className?: string; size?: number }) {
  return (
    <span className={className}>
      <LogoMark size={size} />
      <span className="logo__name">
        <span className="logo__ai">AI</span>Mayday
      </span>
    </span>
  )
}
