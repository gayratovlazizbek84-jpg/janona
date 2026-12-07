import React, { useState } from 'react';
import Icon from '../components/Icon';
import BrandEmblem from '../components/BrandEmblem';
import LanguageSwitcher from '../components/LanguageSwitcher';

export default function RegisterPage({
  settings,
  users,
  language,
  onChangeLanguage,
  t,
  onRegisterSuccess,
  onSwitchToLogin
}) {
  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    phone: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');

  const updateField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  const validate = () => {
    const next = {};
    if (!form.firstName.trim()) next.firstName = t('common.required');
    if (!form.lastName.trim()) next.lastName = t('common.required');

    const phoneDigits = form.phone.replace(/\D/g, '');
    if (!form.phone.trim() || phoneDigits.length < 9) {
      next.phone = 'Min 9 digits';
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!form.email.trim() || !emailRegex.test(form.email.trim())) {
      next.email = 'Valid email required';
    } else if (users.some((u) => u.email.toLowerCase() === form.email.trim().toLowerCase())) {
      next.email = 'Email already exists';
    }

    if (!form.password || form.password.length < 6) {
      next.password = 'Min 6 characters';
    }

    if (form.confirmPassword !== form.password) {
      next.confirmPassword = 'Passwords do not match';
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setFormError('');
    if (!validate()) {
      setFormError('Please check the highlighted fields.');
      return;
    }

    onRegisterSuccess({
      firstName: form.firstName.trim(),
      lastName: form.lastName.trim(),
      phone: form.phone.trim(),
      email: form.email.trim(),
      password: form.password
    });
  };

  return (
    <div className="auth-shell">
      <section className="auth-showcase">
        <img src="/images/janona-interior.jpg" alt="" className="auth-showcase-photo" />
        <div className="auth-showcase-grid" />
        <div className="auth-brand">
          <div className="auth-brand-mark">
            <BrandEmblem preset={settings.logoPreset} customLogoDataUrl={settings.customLogoDataUrl} size={24} />
          </div>
          <div>
            <div className="auth-brand-name">{settings.restaurantName}</div>
            <div className="auth-brand-sub">{settings.restaurantTagline}</div>
          </div>
        </div>

        <div className="auth-hero-copy">
          <div className="auth-eyebrow">{t('auth.showcaseEyebrow')}</div>
          <h2 className="auth-headline">{t('auth.showcaseHeadline')}</h2>
          <p className="auth-desc">{t('auth.showcaseDesc')}</p>
        </div>

        <div className="auth-pillars">
          <div className="auth-pillar-card">
            <div className="auth-pillar-value">{t('auth.pillar1Title')}</div>
            <div className="auth-pillar-label">{t('auth.pillar1Desc')}</div>
          </div>
          <div className="auth-pillar-card">
            <div className="auth-pillar-value">{t('auth.pillar2Title')}</div>
            <div className="auth-pillar-label">{t('auth.pillar2Desc')}</div>
          </div>
          <div className="auth-pillar-card">
            <div className="auth-pillar-value">{t('auth.pillar3Title')}</div>
            <div className="auth-pillar-label">{t('auth.pillar3Desc')}</div>
          </div>
        </div>
      </section>

      <section className="auth-form-panel">
        <div className="auth-card">
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 14 }}>
            <LanguageSwitcher value={language} onChange={onChangeLanguage} />
          </div>

          <div className="auth-card-header">
            <h1 className="auth-card-title">{t('auth.registerTitle')}</h1>
            <p className="auth-card-subtitle">{t('auth.registerSubtitle')}</p>
          </div>

          {formError && (
            <div className="auth-alert error" role="alert">
              <Icon name="alert" size={18} />
              <span>{formError}</span>
            </div>
          )}

          <form className="auth-form" onSubmit={handleSubmit} noValidate>
            <div className="auth-row-2">
              <div className="form-field">
                <label className="form-label" htmlFor="reg-first">
                  <span>{t('auth.firstName')} <span className="form-required">*</span></span>
                </label>
                <input
                  id="reg-first"
                  type="text"
                  className={`form-control ${errors.firstName ? 'has-error' : ''}`}
                  value={form.firstName}
                  onChange={(e) => updateField('firstName', e.target.value)}
                />
                {errors.firstName && <span className="form-error">{errors.firstName}</span>}
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="reg-last">
                  <span>{t('auth.lastName')} <span className="form-required">*</span></span>
                </label>
                <input
                  id="reg-last"
                  type="text"
                  className={`form-control ${errors.lastName ? 'has-error' : ''}`}
                  value={form.lastName}
                  onChange={(e) => updateField('lastName', e.target.value)}
                />
                {errors.lastName && <span className="form-error">{errors.lastName}</span>}
              </div>
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="reg-phone">
                <span>{t('auth.phone')} <span className="form-required">*</span></span>
              </label>
              <div className="input-wrapper">
                <span className="input-icon-left">
                  <Icon name="phone" size={16} />
                </span>
                <input
                  id="reg-phone"
                  type="tel"
                  className={`form-control with-icon-left ${errors.phone ? 'has-error' : ''}`}
                  placeholder="+998 90 123 45 67"
                  value={form.phone}
                  onChange={(e) => updateField('phone', e.target.value)}
                />
              </div>
              {errors.phone && <span className="form-error">{errors.phone}</span>}
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="reg-email">
                <span>{t('auth.email')} <span className="form-required">*</span></span>
              </label>
              <div className="input-wrapper">
                <span className="input-icon-left">
                  <Icon name="mail" size={16} />
                </span>
                <input
                  id="reg-email"
                  type="email"
                  className={`form-control with-icon-left ${errors.email ? 'has-error' : ''}`}
                  placeholder="concierge@aureliaclub.uz"
                  value={form.email}
                  onChange={(e) => updateField('email', e.target.value)}
                />
              </div>
              {errors.email && <span className="form-error">{errors.email}</span>}
            </div>

            <div className="auth-row-2">
              <div className="form-field">
                <label className="form-label" htmlFor="reg-password">
                  <span>{t('auth.password')} <span className="form-required">*</span></span>
                </label>
                <div className="input-wrapper">
                  <input
                    id="reg-password"
                    type={showPassword ? 'text' : 'password'}
                    className={`form-control with-icon-right ${errors.password ? 'has-error' : ''}`}
                    value={form.password}
                    onChange={(e) => updateField('password', e.target.value)}
                  />
                  <button
                    type="button"
                    className="input-toggle-btn"
                    onClick={() => setShowPassword((prev) => !prev)}
                  >
                    <Icon name={showPassword ? 'eyeOff' : 'eye'} size={15} />
                  </button>
                </div>
                {errors.password && <span className="form-error">{errors.password}</span>}
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="reg-confirm">
                  <span>{t('auth.confirmPassword')} <span className="form-required">*</span></span>
                </label>
                <div className="input-wrapper">
                  <input
                    id="reg-confirm"
                    type={showConfirm ? 'text' : 'password'}
                    className={`form-control with-icon-right ${errors.confirmPassword ? 'has-error' : ''}`}
                    value={form.confirmPassword}
                    onChange={(e) => updateField('confirmPassword', e.target.value)}
                  />
                  <button
                    type="button"
                    className="input-toggle-btn"
                    onClick={() => setShowConfirm((prev) => !prev)}
                  >
                    <Icon name={showConfirm ? 'eyeOff' : 'eye'} size={15} />
                  </button>
                </div>
                {errors.confirmPassword && <span className="form-error">{errors.confirmPassword}</span>}
              </div>
            </div>

            <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '12px' }}>
              {t('auth.registerBtn')}
            </button>
          </form>

          <div className="auth-switch">
            {t('auth.hasAccount')}
            <button type="button" className="auth-switch-btn" onClick={onSwitchToLogin}>
              {t('auth.signInLink')}
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
