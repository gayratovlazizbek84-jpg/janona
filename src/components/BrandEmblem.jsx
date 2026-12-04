import React from 'react';

export default function BrandEmblem({ preset = 'crown', customLogoDataUrl = '', size = 22 }) {
  if (customLogoDataUrl) {
    return <img src={customLogoDataUrl} alt="Club Logo" />;
  }

  if (preset === 'diamond') {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <path d="M6 3h12l4 6-10 12L2 9l4-6z" />
        <path d="M2 9h20M12 21L8.5 9 12 3l3.5 6L12 21z" />
      </svg>
    );
  }

  if (preset === 'monogram') {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <circle cx="12" cy="12" r="9.5" />
        <path d="M8.5 16.5L12 6.5l3.5 10M9.8 13.5h4.4" />
      </svg>
    );
  }

  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M3 8l4.5 4L12 5l4.5 7L21 8l-2 10H5L3 8z" />
      <path d="M5 20h14" />
    </svg>
  );
}
