interface ShipHeartLogoProps {
  size?: number
  className?: string
}

export function ShipHeartLogo({ size = 40, className = '' }: ShipHeartLogoProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 56 56"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      {/* Tiny floating heart above chimney (smoke) */}
      <path
        d="M28 2.8 C28 1.5 26 0.8 26 2.1 C26 3 28 4.4 28 4.4 C28 4.4 30 3 30 2.1 C30 0.8 28 1.5 28 2.8 Z"
        fill="white"
        opacity="0.55"
      />

      {/* Chimney / Funnel */}
      <rect x="23.5" y="4.5" width="9" height="8" rx="2" fill="white" />

      {/* Upper deck */}
      <rect x="15" y="11.5" width="26" height="10" rx="2.5" fill="white" />

      {/* Main deck */}
      <rect x="9" y="20.5" width="38" height="12.5" rx="2.5" fill="white" />

      {/* Heart portholes — three hearts on main deck */}
      {/* Heart at (18, 27) */}
      <path
        d="M18 29.3 C17.85 28.4 15.5 27.2 15.5 26.5 C15.5 24.8 17.2 24.8 18 26 C18.8 24.8 20.5 24.8 20.5 26.5 C20.5 27.2 18.15 28.4 18 29.3 Z"
        fill="rgba(255,130,165,0.95)"
      />
      {/* Heart at (28, 27) */}
      <path
        d="M28 29.3 C27.85 28.4 25.5 27.2 25.5 26.5 C25.5 24.8 27.2 24.8 28 26 C28.8 24.8 30.5 24.8 30.5 26.5 C30.5 27.2 28.15 28.4 28 29.3 Z"
        fill="rgba(255,130,165,0.95)"
      />
      {/* Heart at (38, 27) */}
      <path
        d="M38 29.3 C37.85 28.4 35.5 27.2 35.5 26.5 C35.5 24.8 37.2 24.8 38 26 C38.8 24.8 40.5 24.8 40.5 26.5 C40.5 27.2 38.15 28.4 38 29.3 Z"
        fill="rgba(255,130,165,0.95)"
      />

      {/* Hull — boat underside */}
      <path
        d="M7 33 L8.5 40.5 Q28 48 47.5 40.5 L49 33 Z"
        fill="white"
      />

      {/* Water shimmer */}
      <path
        d="M2 43 Q10 47 20 44.5 Q28 42.5 36 44.5 Q46 47 54 43"
        stroke="white"
        strokeWidth="1.8"
        strokeLinecap="round"
        opacity="0.35"
      />
    </svg>
  )
}
