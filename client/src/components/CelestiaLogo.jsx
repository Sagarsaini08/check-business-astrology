export default function CelestiaLogo({ size = 34, showWordmark = true }) {
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '12px' }}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 48 48"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="celestiaGold" x1="6" y1="6" x2="42" y2="42" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#F5EBD6" />
            <stop offset="50%" stopColor="#D4AF37" />
            <stop offset="100%" stopColor="#A6821F" />
          </linearGradient>
        </defs>
        <circle cx="24" cy="24" r="21" stroke="url(#celestiaGold)" strokeWidth="1.25" strokeOpacity="0.65" />
        <circle cx="24" cy="24" r="16.5" stroke="url(#celestiaGold)" strokeWidth="0.75" strokeDasharray="2 3" strokeOpacity="0.5" />
        <path
          d="M27.5 11.5C20.6 12.1 15.2 17.9 15.2 24.8C15.2 31.8 20.8 37.5 27.8 37.5C30.4 37.5 32.8 36.7 34.8 35.4C31.2 36.1 27.4 34.9 24.9 32.1C21.4 28.2 21.6 22.1 25.3 18.4C27.5 16.2 30.6 15.2 33.6 15.6C31.9 13.1 29.8 11.7 27.5 11.5Z"
          fill="url(#celestiaGold)"
        />
        <path
          d="M34 15L35.1 18.1L38.2 19.2L35.1 20.3L34 23.4L32.9 20.3L29.8 19.2L32.9 18.1L34 15Z"
          fill="#F5EBD6"
        />
      </svg>
      {showWordmark && (
        <span
          style={{
            fontFamily: 'var(--font-serif)',
            fontSize: '1.48rem',
            fontWeight: 600,
            letterSpacing: '0.12em',
            color: 'var(--champagne)',
            textTransform: 'uppercase',
          }}
        >
          Celestia
        </span>
      )}
    </span>
  );
}
