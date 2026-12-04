import React from 'react';
import { LANGUAGES } from '../data/translations';

export default function LanguageSwitcher({ value, onChange }) {
  return (
    <div className="lang-switcher" role="group" aria-label="Language switcher">
      {LANGUAGES.map((lang) => (
        <button
          key={lang.code}
          type="button"
          className={`lang-pill ${value === lang.code ? 'active' : ''}`}
          onClick={() => onChange(lang.code)}
          title={lang.label}
        >
          {lang.short}
        </button>
      ))}
    </div>
  );
}
