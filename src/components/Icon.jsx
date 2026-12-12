/**
 * Inline SVG icons drawn on a 24px grid with one 1.75px stroke, so every tool on the
 * board reads as part of the same set. Decorative by default (aria-hidden).
 */
const PATHS = {
  // Calculators
  paint: (
    <>
      <rect x="3" y="3.5" width="14" height="5.5" rx="1.2" />
      <path d="M17 6.25h2.5a1 1 0 0 1 1 1v3.5a1 1 0 0 1-1 1H11v3" />
      <rect x="9.5" y="15" width="3" height="6" rx="0.8" />
    </>
  ),
  deck: (
    <>
      <path d="M3 5.5h18M3 10h18M3 14.5h18M3 19h18" />
      <path d="M8 5.5v4.5M15 10v4.5M10 14.5V19" />
    </>
  ),
  concrete: (
    <>
      <path d="M6 7.5c0-2 1.5-3.5 6-3.5s6 1.5 6 3.5" />
      <path d="M5 7.5h14l-1.2 11.2a1.5 1.5 0 0 1-1.5 1.3H7.7a1.5 1.5 0 0 1-1.5-1.3z" />
      <path d="M9 12.5h6M9.5 16h5" />
    </>
  ),
  drywall: (
    <>
      <rect x="4" y="3" width="11" height="18" rx="0.8" />
      <path d="M15 6l4.5 1.5v13L15 21" />
      <path d="M7 7.5h5M7 11h5" />
    </>
  ),
  flooring: (
    <>
      <rect x="3.5" y="3.5" width="17" height="17" rx="1" />
      <path d="M3.5 9.17h17M3.5 14.83h17M9 3.5v5.67M15 9.17v5.66M9 14.83v5.67" />
    </>
  ),
  landscape: (
    <>
      <path d="M3 9h12.5l-2.2 6.5H6.2z" />
      <path d="M15.5 9l2-3.5H21" />
      <circle cx="8" cy="18.5" r="2" />
      <path d="M12.5 15.5l1.8 4.5" />
    </>
  ),
  projects: (
    <>
      <rect x="5" y="4.5" width="14" height="16.5" rx="1.5" />
      <path d="M9 4.5V3.5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v1" />
      <path d="M8.5 10l1.3 1.3L12 9M8.5 15l1.3 1.3L12 14M14 10.5h2M14 15.5h2" />
    </>
  ),
  data: (
    <>
      <rect x="3" y="4" width="18" height="6" rx="1" />
      <rect x="3" y="14" width="18" height="6" rx="1" />
      <path d="M10 7h4M10 17h4" />
    </>
  ),
  board: (
    <>
      <rect x="3" y="3" width="18" height="18" rx="1.5" />
      <circle cx="8" cy="8" r="0.9" fill="currentColor" stroke="none" />
      <circle cx="12" cy="8" r="0.9" fill="currentColor" stroke="none" />
      <circle cx="16" cy="8" r="0.9" fill="currentColor" stroke="none" />
      <circle cx="8" cy="12" r="0.9" fill="currentColor" stroke="none" />
      <circle cx="12" cy="12" r="0.9" fill="currentColor" stroke="none" />
      <circle cx="16" cy="12" r="0.9" fill="currentColor" stroke="none" />
      <circle cx="8" cy="16" r="0.9" fill="currentColor" stroke="none" />
      <circle cx="12" cy="16" r="0.9" fill="currentColor" stroke="none" />
      <circle cx="16" cy="16" r="0.9" fill="currentColor" stroke="none" />
    </>
  ),
  // Actions
  plus: <path d="M12 5v14M5 12h14" />,
  close: <path d="M6 6l12 12M18 6L6 18" />,
  back: <path d="M15 5l-7 7 7 7" />,
  arrow: <path d="M5 12h13M13 6l6 6-6 6" />,
  down: <path d="M12 5v13M6 13l6 6 6-6" />,
  print: (
    <>
      <path d="M7 9V3.5h10V9" />
      <rect x="3.5" y="9" width="17" height="8" rx="1.5" />
      <path d="M7 14h10v6.5H7z" />
    </>
  ),
  copy: (
    <>
      <rect x="8.5" y="8.5" width="12" height="12" rx="1.5" />
      <path d="M15.5 8.5V5a1.5 1.5 0 0 0-1.5-1.5H5A1.5 1.5 0 0 0 3.5 5v9A1.5 1.5 0 0 0 5 15.5h3.5" />
    </>
  ),
  check: <path d="M5 12.5l4.5 4.5L19 7.5" />,
  room: (
    <>
      <path d="M3.5 20.5V8l8.5-4.5L20.5 8v12.5z" />
      <path d="M9.5 20.5v-6h5v6" />
    </>
  ),
  reset: (
    <>
      <path d="M4 12a8 8 0 1 0 2.4-5.7" />
      <path d="M4 4v4.5h4.5" />
    </>
  ),
  download: (
    <>
      <path d="M12 3.5v11.5M7 10l5 5 5-5" />
      <path d="M4 19.5h16" />
    </>
  ),
  upload: (
    <>
      <path d="M12 15V3.5M7 8.5l5-5 5 5" />
      <path d="M4 19.5h16" />
    </>
  ),
  trash: (
    <>
      <path d="M4 6.5h16M9.5 6.5V4h5v2.5" />
      <path d="M6.5 6.5l1 14h9l1-14" />
    </>
  )
};

export default function Icon({ name, size = 20, className = '', label }) {
  const body = PATHS[name];
  if (!body) return null;
  return (
    <svg
      className={`icon ${className}`.trim()}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : 'true'}
      focusable="false"
    >
      {body}
    </svg>
  );
}
