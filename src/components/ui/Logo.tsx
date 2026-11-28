// Brand mark: rounded square (coin accent gradient, changes per coin) with a white
// "target" — outer white ring + inner white dot. The gaps are transparent so the
// coin colour shows through, exactly like the reference logo.
export function Logo() {
  return (
    <a href="#top" className="logo" aria-label="lumoranto home">
      <span className="logo__mark" aria-hidden="true">
        <svg viewBox="0 0 24 24" width="22" height="22">
          <circle cx="12" cy="12" r="7.6" fill="none" stroke="#fff" strokeWidth="3.4" />
          <circle cx="12" cy="12" r="2.7" fill="#fff" />
        </svg>
      </span>
      <span className="logo__text">lumoranto</span>
    </a>
  );
}
