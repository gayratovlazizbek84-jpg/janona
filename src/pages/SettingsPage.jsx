import React, { useEffect, useState } from 'react';
import ConfirmDialog from '../components/ConfirmDialog';
import BrandEmblem from '../components/BrandEmblem';
import { CURRENCY_OPTIONS, LOGO_PRESETS, THEME_OPTIONS } from '../data/seedData';
import { LANGUAGES } from '../data/translations';

export default function SettingsPage({ settings, t, onSaveSettings, onResetDemoData, staffMode = false }) {
  const [form, setForm] = useState(settings);
  const [errors, setErrors] = useState({});
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    setForm((prev) => ({ ...prev, language: settings.language }));
  }, [settings.language]);

  const handleLogoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setForm((prev) => ({ ...prev, customLogoDataUrl: String(reader.result || '') }));
    };
    reader.readAsDataURL(file);
  };

  const validate = () => {
    if (staffMode) {
      setErrors({});
      return true;
    }
    const next = {};
    if (!form.restaurantName.trim()) next.restaurantName = t('common.required');
    if (!form.adminFirstName.trim()) next.adminFirstName = t('common.required');
    if (!form.adminLastName.trim()) next.adminLastName = t('common.required');
    if (!form.phone.trim()) next.phone = t('common.required');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      next.email = 'Valid email required';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    onSaveSettings({
      ...form,
      restaurantName: form.restaurantName.trim(),
      restaurantTagline: form.restaurantTagline.trim(),
      adminFirstName: form.adminFirstName.trim(),
      adminLastName: form.adminLastName.trim(),
      adminRole: form.adminRole.trim() || 'Super Admin',
      phone: form.phone.trim(),
      email: form.email.trim()
    });
  };

  return (
    <div className="page-stack">
      <div className="section-header-row">
        <div>
          <h2 className="section-heading">{t('settings.heading')}</h2>
          <p className="section-desc">{t('settings.desc')}</p>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className={staffMode ? 'page-stack' : 'settings-grid'}
        noValidate
      >
        {!staffMode && (
          <div className="panel">
          <div className="panel-header">
            <div>
              <h2 className="panel-title">{t('settings.identityTitle')}</h2>
            </div>
          </div>
          <div className="panel-body" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
              <div className="brand-emblem" style={{ width: 56, height: 56, borderRadius: 14 }}>
                <BrandEmblem
                  preset={form.logoPreset}
                  customLogoDataUrl={form.customLogoDataUrl}
                  size={28}
                />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <label className="btn btn-secondary btn-sm" style={{ cursor: 'pointer' }}>
                  Upload Logo
                  <input type="file" accept="image/*" hidden onChange={handleLogoUpload} />
                </label>
                {form.customLogoDataUrl && (
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => setForm((prev) => ({ ...prev, customLogoDataUrl: '' }))}
                  >
                    {t('common.delete')}
                  </button>
                )}
              </div>
            </div>

            <div className="form-field">
              <label className="form-label">Logo Preset</label>
              <div className="filter-pills">
                {LOGO_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    className={`filter-pill ${form.logoPreset === preset.id && !form.customLogoDataUrl ? 'active' : ''}`}
                    onClick={() => setForm({ ...form, logoPreset: preset.id, customLogoDataUrl: '' })}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="form-field">
              <label className="form-label">Restaurant Name *</label>
              <input
                type="text"
                className={`form-control ${errors.restaurantName ? 'has-error' : ''}`}
                value={form.restaurantName}
                onChange={(e) => setForm({ ...form, restaurantName: e.target.value })}
              />
              {errors.restaurantName && <span className="form-error">{errors.restaurantName}</span>}
            </div>

            <div className="form-field">
              <label className="form-label">Tagline</label>
              <input
                type="text"
                className="form-control"
                value={form.restaurantTagline}
                onChange={(e) => setForm({ ...form, restaurantTagline: e.target.value })}
              />
            </div>

            <div className="form-grid-2">
              <div className="form-field">
                <label className="form-label">{t('auth.phone')} *</label>
                <input
                  type="tel"
                  className={`form-control ${errors.phone ? 'has-error' : ''}`}
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                />
                {errors.phone && <span className="form-error">{errors.phone}</span>}
              </div>

              <div className="form-field">
                <label className="form-label">{t('auth.email')} *</label>
                <input
                  type="email"
                  className={`form-control ${errors.email ? 'has-error' : ''}`}
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                />
                {errors.email && <span className="form-error">{errors.email}</span>}
              </div>
            </div>
          </div>
          </div>
        )}

        <div className="panel">
          <div className="panel-header">
            <div>
              <h2 className="panel-title">{t('settings.workspaceTitle')}</h2>
            </div>
          </div>
          <div className="panel-body" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {!staffMode && (
              <div className="form-grid-2">
                <div className="form-field">
                  <label className="form-label">{t('auth.firstName')} *</label>
                  <input
                    type="text"
                    className={`form-control ${errors.adminFirstName ? 'has-error' : ''}`}
                    value={form.adminFirstName}
                    onChange={(e) => setForm({ ...form, adminFirstName: e.target.value })}
                  />
                  {errors.adminFirstName && <span className="form-error">{errors.adminFirstName}</span>}
                </div>

                <div className="form-field">
                  <label className="form-label">{t('auth.lastName')} *</label>
                  <input
                    type="text"
                    className={`form-control ${errors.adminLastName ? 'has-error' : ''}`}
                    value={form.adminLastName}
                    onChange={(e) => setForm({ ...form, adminLastName: e.target.value })}
                  />
                  {errors.adminLastName && <span className="form-error">{errors.adminLastName}</span>}
                </div>
              </div>
            )}

            <div className={staffMode ? 'form-grid-2' : 'form-grid-3'}>
              {!staffMode && (
                <div className="form-field">
                  <label className="form-label">{t('adminPanel.roleCol')}</label>
                  <input
                    type="text"
                    className="form-control"
                    value={form.adminRole}
                    onChange={(e) => setForm({ ...form, adminRole: e.target.value })}
                  />
                </div>
              )}

              <div className="form-field">
                <label className="form-label">{t('settings.languageLabel')}</label>
                <select
                  className="form-control"
                  value={form.language || 'uz'}
                  onChange={(e) => setForm({ ...form, language: e.target.value })}
                >
                  {LANGUAGES.map((l) => (
                    <option key={l.code} value={l.code}>{l.label}</option>
                  ))}
                </select>
              </div>

              <div className="form-field">
                <label className="form-label">{t('settings.currencyLabel')}</label>
                <select
                  className="form-control"
                  value={form.currency}
                  onChange={(e) => setForm({ ...form, currency: e.target.value })}
                >
                  {Object.values(CURRENCY_OPTIONS).map((c) => (
                    <option key={c.code} value={c.code}>{c.label}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="form-field">
              <label className="form-label">{t('settings.themeLabel')}</label>
              <div className="theme-options">
                {THEME_OPTIONS.map((th) => (
                  <button
                    key={th.id}
                    type="button"
                    className={`theme-swatch-card ${form.theme === th.id ? 'active' : ''}`}
                    onClick={() => setForm({ ...form, theme: th.id })}
                  >
                    <span
                      className="theme-dot"
                      style={{ background: `linear-gradient(135deg, ${th.swatch} 55%, ${th.accent} 55%)` }}
                    />
                    <div>
                      <div style={{ fontSize: '0.84rem', fontWeight: 600 }}>{th.name}</div>
                      <div className="table-sub-text">Luxury Palette</div>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div
              style={{
                marginTop: 'auto',
                paddingTop: 14,
                borderTop: '1px solid var(--border-subtle)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: staffMode ? 'flex-end' : 'space-between',
                gap: 12,
                flexWrap: 'wrap'
              }}
            >
              {!staffMode && (
                <button
                  type="button"
                  className="btn btn-danger btn-sm"
                  onClick={() => setConfirmReset(true)}
                >
                  {t('settings.resetBtn')}
                </button>
              )}
              <button type="submit" className="btn btn-primary">
                {t('settings.saveBtn')}
              </button>
            </div>
          </div>
        </div>
      </form>

      <ConfirmDialog
        isOpen={confirmReset}
        title={t('settings.resetBtn')}
        message="Restore default demo dataset?"
        confirmLabel={t('settings.resetBtn')}
        onCancel={() => setConfirmReset(false)}
        onConfirm={() => {
          const resetSettings = onResetDemoData();
          setForm(resetSettings);
          setConfirmReset(false);
        }}
      />
    </div>
  );
}
