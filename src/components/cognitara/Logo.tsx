export function LogoMark({ className = "size-8" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="lg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="var(--primary)" />
          <stop offset="1" stopColor="var(--lime)" />
        </linearGradient>
      </defs>
      <path
        d="M16 3C8 8 5 15 7 22c2 5 6 7 9 7s7-2 9-7c2-7-1-14-9-19Z"
        fill="none"
        stroke="url(#lg)"
        strokeWidth="1.8"
      />
      <path
        d="M16 8v20M16 14l-5 4M16 18l5 3M16 12l4-2"
        stroke="url(#lg)"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <circle cx="11" cy="18" r="1.6" fill="var(--mint)" />
      <circle cx="21" cy="21" r="1.6" fill="var(--lime)" />
      <circle cx="20" cy="10" r="1.6" fill="var(--mint)" />
    </svg>
  );
}
