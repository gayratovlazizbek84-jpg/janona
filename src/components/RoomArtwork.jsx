import React from 'react';

const PALETTES = {
  sovereign: { bg: '#16120c', accent: '#d4af37', wood: '#3b2616', glow: '#e8c768' },
  penthouse: { bg: '#0f141e', accent: '#e5c158', wood: '#233148', glow: '#93c5fd' },
  vault: { bg: '#181014', accent: '#c99c42', wood: '#432028', glow: '#f3cf7a' },
  atrium: { bg: '#0d1714', accent: '#d4af37', wood: '#1c3b2f', glow: '#6ee7b7' },
  lounge: { bg: '#17141d', accent: '#d9b55c', wood: '#322940', glow: '#ebd078' },
  obsidian: { bg: '#111216', accent: '#c8a23b', wood: '#262830', glow: '#e2e8f0' }
};

export default function RoomArtwork({ styleTheme = 'sovereign', imageUrl = '', alt = 'Private Room' }) {
  if (imageUrl && imageUrl.trim()) {
    return <img src={imageUrl} alt={alt} />;
  }

  const p = PALETTES[styleTheme] || PALETTES.sovereign;

  return (
    <svg viewBox="0 0 420 220" xmlns="http://www.w3.org/2000/svg" role="img" aria-label={alt}>
      <defs>
        <linearGradient id={`wall-${styleTheme}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={p.bg} />
          <stop offset="100%" stopColor="#08090c" />
        </linearGradient>
        <radialGradient id={`lamp-${styleTheme}`} cx="50%" cy="22%" r="55%">
          <stop offset="0%" stopColor={p.glow} stopOpacity="0.28" />
          <stop offset="100%" stopColor={p.bg} stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="420" height="220" fill={`url(#wall-${styleTheme})`} />
      <rect width="420" height="220" fill={`url(#lamp-${styleTheme})`} />

      {/* Architectural wall panelling */}
      <rect x="28" y="24" width="96" height="122" rx="3" fill="none" stroke={p.accent} strokeOpacity="0.22" />
      <rect x="162" y="20" width="96" height="126" rx="3" fill="none" stroke={p.accent} strokeOpacity="0.28" />
      <rect x="296" y="24" width="96" height="122" rx="3" fill="none" stroke={p.accent} strokeOpacity="0.22" />

      {/* Chandelier */}
      <line x1="210" y1="0" x2="210" y2="34" stroke={p.accent} strokeWidth="2" />
      <ellipse cx="210" cy="40" rx="58" ry="11" fill="none" stroke={p.accent} strokeWidth="1.6" strokeOpacity="0.85" />
      <circle cx="164" cy="40" r="3" fill={p.glow} />
      <circle cx="187" cy="49" r="3" fill={p.glow} />
      <circle cx="210" cy="51" r="3.5" fill={p.glow} />
      <circle cx="233" cy="49" r="3" fill={p.glow} />
      <circle cx="256" cy="40" r="3" fill={p.glow} />

      {/* Floor perspective */}
      <polygon points="0,220 420,220 380,152 40,152" fill="#0d0e12" />
      <line x1="40" y1="152" x2="380" y2="152" stroke={p.accent} strokeOpacity="0.22" />

      {/* Private dining table & chairs */}
      <ellipse cx="210" cy="176" rx="112" ry="22" fill={p.wood} stroke={p.accent} strokeWidth="1.5" strokeOpacity="0.7" />
      <ellipse cx="210" cy="172" rx="92" ry="13" fill="none" stroke={p.accent} strokeOpacity="0.3" />
      {/* Tableware & candles */}
      <circle cx="165" cy="171" r="4" fill="#e5e7eb" fillOpacity="0.8" />
      <circle cx="210" cy="170" r="4" fill="#e5e7eb" fillOpacity="0.8" />
      <circle cx="255" cy="171" r="4" fill="#e5e7eb" fillOpacity="0.8" />
      <rect x="184" y="160" width="4" height="10" rx="1" fill={p.accent} />
      <circle cx="186" cy="158" r="2.2" fill={p.glow} />
      <rect x="232" y="160" width="4" height="10" rx="1" fill={p.accent} />
      <circle cx="234" cy="158" r="2.2" fill={p.glow} />

      {/* Chair silhouettes */}
      <rect x="134" y="138" width="22" height="24" rx="5" fill={p.wood} stroke={p.accent} strokeOpacity="0.35" />
      <rect x="199" y="135" width="22" height="24" rx="5" fill={p.wood} stroke={p.accent} strokeOpacity="0.35" />
      <rect x="264" y="138" width="22" height="24" rx="5" fill={p.wood} stroke={p.accent} strokeOpacity="0.35" />
    </svg>
  );
}
