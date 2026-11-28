// Minimal inline SVG coin logos (monochrome glyph on a tinted circle).
type Props = { id: string; size?: number; className?: string; plain?: boolean };

const glyphs: Record<string, React.ReactNode> = {
  btc: (
    <path
      d="M13.6 10.9c.9-.4 1.4-1.1 1.3-2.2-.2-1.5-1.5-2-3.1-2.1V4.5h-1.2v2h-1V4.5H8.4v2H6.2v1.3h.9c.4 0 .6.2.6.6v5.3c0 .3-.2.5-.5.5h-.9l-.2 1.4h2.3v2h1.2v-2h1v2h1.2v-2.1c2-.1 3.4-.6 3.6-2.5.1-1.4-.5-2.1-1.8-2.4Zm-4.3-2.9h1.6c.9 0 1.9.2 1.9 1.3s-1 1.3-1.9 1.3H9.3V8Zm1.9 6.3H9.3v-2.7h1.9c1 0 2.3.2 2.3 1.4s-1.3 1.3-2.3 1.3Z"
      fill="currentColor"
    />
  ),
  eth: (
    <g fill="currentColor">
      <path d="M12 3.5 7 12l5 3 5-3-5-8.5Z" opacity=".9" />
      <path d="m7 13 5 7.5 5-7.5-5 3-5-3Z" opacity=".65" />
    </g>
  ),
  sol: (
    <g fill="currentColor">
      <path d="M7.5 7h10l-1.8 2H5.7l1.8-2Z" />
      <path d="M5.7 11h10l1.8 2h-10l-1.8-2Z" opacity=".8" />
      <path d="M7.5 15h10l-1.8 2H5.7l1.8-2Z" />
    </g>
  ),
  bnb: (
    <g fill="currentColor">
      <path d="m12 5 2.2 2.2L12 9.4 9.8 7.2 12 5Zm0 9.6 2.2 2.2L12 19l-2.2-2.2 2.2-2.2ZM7.2 9.8l2.2 2.2-2.2 2.2L5 12l2.2-2.2Zm9.6 0L19 12l-2.2 2.2-2.2-2.2 2.2-2.2ZM12 10.2l1.8 1.8-1.8 1.8-1.8-1.8 1.8-1.8Z" />
    </g>
  ),
  ada: (
    <g fill="currentColor">
      <circle cx="12" cy="12" r="1.6" />
      <circle cx="12" cy="6.4" r="1" /><circle cx="12" cy="17.6" r="1" />
      <circle cx="7.1" cy="9.2" r="1" /><circle cx="16.9" cy="9.2" r="1" />
      <circle cx="7.1" cy="14.8" r="1" /><circle cx="16.9" cy="14.8" r="1" />
      <circle cx="12" cy="3.9" r=".55" /><circle cx="12" cy="20.1" r=".55" />
      <circle cx="5" cy="7.9" r=".55" /><circle cx="19" cy="7.9" r=".55" />
      <circle cx="5" cy="16.1" r=".55" /><circle cx="19" cy="16.1" r=".55" />
    </g>
  ),
  xrp: (
    <g fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round">
      <path d="M6 6.5 9.6 10a3.4 3.4 0 0 0 4.8 0L18 6.5" />
      <path d="M6 17.5 9.6 14a3.4 3.4 0 0 1 4.8 0l3.6 3.5" />
    </g>
  ),
};

export function CoinIcon({ id, size = 28, className = '', plain }: Props) {
  return (
    <span
      className={'coin-icon ' + (plain ? 'coin-icon--plain ' : '') + className}
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      <svg viewBox="0 0 24 24" width={size * 0.66} height={size * 0.66}>
        {glyphs[id]}
      </svg>
    </span>
  );
}
