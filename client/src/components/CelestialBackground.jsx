import { useMemo } from 'react';
import './CelestialBackground.css';

export default function CelestialBackground() {
  const stars = useMemo(() => {
    const items = [];
    for (let i = 0; i < 75; i += 1) {
      // Deterministic pseudo-random distribution so renders stay stable
      const seed1 = ((i * 73 + 19) % 997) / 997;
      const seed2 = ((i * 137 + 43) % 991) / 991;
      const seed3 = ((i * 29 + 7) % 101) / 101;
      items.push({
        id: i,
        left: `${(seed1 * 100).toFixed(2)}%`,
        top: `${(seed2 * 100).toFixed(2)}%`,
        size: seed3 > 0.82 ? 3 : seed3 > 0.45 ? 2 : 1.3,
        delay: `${(seed3 * 6).toFixed(2)}s`,
        duration: `${(3.5 + seed1 * 4.5).toFixed(2)}s`,
      });
    }
    return items;
  }, []);

  return (
    <div className="celestial-bg-root" aria-hidden="true">
      <div className="celestial-nebula celestial-nebula-top" />
      <div className="celestial-nebula celestial-nebula-bottom" />

      <div className="celestial-stars">
        {stars.map((star) => (
          <span
            key={star.id}
            className="celestial-star"
            style={{
              left: star.left,
              top: star.top,
              width: `${star.size}px`,
              height: `${star.size}px`,
              animationDelay: star.delay,
              animationDuration: star.duration,
            }}
          />
        ))}
      </div>

      {/* Subtle Constellation SVG Overlay */}
      <svg className="celestial-constellation-svg" viewBox="0 0 1440 900" fill="none">
        <g stroke="rgba(212, 175, 55, 0.14)" strokeWidth="1">
          <polyline points="120,160 215,120 295,195 385,155 460,245" />
          <line x1="295" y1="195" x2="255" y2="290" />
          <polyline points="1020,140 1125,185 1190,115 1295,165 1340,260" />
          <polyline points="140,680 230,625 320,695 405,635" />
          <polyline points="1050,710 1165,650 1260,720 1350,665" />
        </g>
        <g fill="rgba(243, 229, 171, 0.45)">
          <circle cx="120" cy="160" r="2.2" />
          <circle cx="215" cy="120" r="2.8" />
          <circle cx="295" cy="195" r="2" />
          <circle cx="385" cy="155" r="2.5" />
          <circle cx="460" cy="245" r="1.8" />
          <circle cx="255" cy="290" r="2" />
          <circle cx="1020" cy="140" r="2" />
          <circle cx="1125" cy="185" r="2.6" />
          <circle cx="1190" cy="115" r="2.2" />
          <circle cx="1295" cy="165" r="2.8" />
          <circle cx="1340" cy="260" r="1.9" />
          <circle cx="140" cy="680" r="2" />
          <circle cx="230" cy="625" r="2.4" />
          <circle cx="320" cy="695" r="1.8" />
          <circle cx="405" cy="635" r="2.2" />
          <circle cx="1050" cy="710" r="2" />
          <circle cx="1165" cy="650" r="2.5" />
          <circle cx="1260" cy="720" r="2" />
          <circle cx="1350" cy="665" r="2.4" />
        </g>
      </svg>
    </div>
  );
}
