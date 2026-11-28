export function Logo() {
  return (
    <a href="#top" className="logo" aria-label="lumoranto home">
      <span className="logo__mark" aria-hidden="true">
        <svg viewBox="0 0 24 24" width="16" height="16">
          <path d="M6 15.5c2.5-1 4.4-3.4 5-6.5 1.6 2.6 4.2 4 7 4-2.8 1.3-5 3.4-6 6.2-1-2-3.2-3.4-6-3.7Z" fill="#fff" />
        </svg>
      </span>
      <span className="logo__text">lumoranto</span>
    </a>
  );
}
