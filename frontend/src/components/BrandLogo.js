export default function BrandLogo() {
  return (
    <svg className="brand-icon" viewBox="0 0 48 48" aria-hidden="true">
      <defs>
        <linearGradient id="mbBag" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#ff9e00" />
          <stop offset="55%" stopColor="#ff4d4d" />
          <stop offset="100%" stopColor="#e5195f" />
        </linearGradient>
        <linearGradient id="mbM" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ffb703" />
          <stop offset="100%" stopColor="#f97316" />
        </linearGradient>
      </defs>
      <path d="M16 15 C16 6 32 6 32 15" fill="none" stroke="url(#mbBag)" strokeWidth="3.6" strokeLinecap="round" />
      <path
        d="M11 16 H37 C38.5 16 39.2 17 39.5 18.5 L41.5 39.5 C41.8 42.2 40 44 37.3 44 H10.7 C8 44 6.2 42.2 6.5 39.5 L8.5 18.5 C8.8 17 9.5 16 11 16 Z"
        fill="none"
        stroke="url(#mbBag)"
        strokeWidth="3.6"
        strokeLinejoin="round"
      />
      <path
        d="M16.5 36.5 V23.5 L24 31.5 L31.5 23.5 V36.5"
        fill="none"
        stroke="url(#mbM)"
        strokeWidth="3.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
