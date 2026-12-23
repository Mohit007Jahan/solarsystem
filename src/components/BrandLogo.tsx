export function BrandLogo({ className = 'h-7 w-7' }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 64 64"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <radialGradient id="hud-logo-bg" cx="50%" cy="45%" r="60%">
          <stop offset="0%" stopColor="#13223d" />
          <stop offset="100%" stopColor="#050811" />
        </radialGradient>
        <radialGradient id="hud-logo-sun" cx="38%" cy="36%" r="65%">
          <stop offset="0%" stopColor="#fff3b0" />
          <stop offset="48%" stopColor="#fbbf24" />
          <stop offset="100%" stopColor="#ea580c" />
        </radialGradient>
        <linearGradient id="hud-logo-orbit" x1="6" y1="42" x2="58" y2="22" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.2" />
          <stop offset="50%" stopColor="#38bdf8" stopOpacity="0.95" />
          <stop offset="100%" stopColor="#818cf8" stopOpacity="0.3" />
        </linearGradient>
        <radialGradient id="hud-logo-planet" cx="35%" cy="35%" r="70%">
          <stop offset="0%" stopColor="#7dd3fc" />
          <stop offset="100%" stopColor="#1d4ed8" />
        </radialGradient>
      </defs>
      <rect width="64" height="64" rx="16" fill="url(#hud-logo-bg)" />
      <rect x="0.75" y="0.75" width="62.5" height="62.5" rx="15.25" stroke="#fff" strokeOpacity="0.14" strokeWidth="1.5" />
      <ellipse cx="32" cy="32" rx="25" ry="11" transform="rotate(-24 32 32)" stroke="#fff" strokeOpacity="0.14" strokeWidth="1" />
      <path
        d="M 11.2 41.2 C 8.4 34.8 18.2 24.4 31.8 18.5 C 45.4 12.6 56.2 13.8 53.0 21.8"
        stroke="url(#hud-logo-orbit)"
        strokeWidth="2"
        strokeLinecap="round"
        opacity="0.45"
      />
      <circle cx="32" cy="32" r="16" fill="#f59e0b" fillOpacity="0.2" />
      <circle cx="32" cy="32" r="10.5" fill="url(#hud-logo-sun)" />
      <path
        d="M 53.0 21.8 C 55.6 28.6 46.2 38.8 32.2 44.9 C 18.2 51.0 8.8 48.2 11.2 41.2"
        stroke="url(#hud-logo-orbit)"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <circle cx="49.5" cy="29.5" r="4.8" fill="#050811" />
      <circle cx="49.5" cy="29.5" r="3.9" fill="url(#hud-logo-planet)" />
      <circle cx="15" cy="18" r="1.4" fill="#e0f2fe" fillOpacity="0.85" />
    </svg>
  );
}
