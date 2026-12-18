import React, { useState } from 'react';
import Icon from '../components/Icon';
import BrandEmblem from '../components/BrandEmblem';
import LanguageSwitcher from '../components/LanguageSwitcher';

export default function LoginPage({
  settings,
  users,
  language,
  onChangeLanguage,
  t,
  onLoginSuccess,
  onSwitchToRegister,
  onOpenClientScreen,
  onOpenStaffScreen
}) {
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [authError, setAuthError] = useState('');

  const validate = () => {
    const next = {};
    if (!identifier.trim()) {
      next.identifier = t('common.required');
    }
    if (!password) {
      next.password = t('common.required');
    } else if (password.length < 6) {
      next.password = 'Min 6 characters';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setAuthError('');
    if (!validate()) return;

    const cleanId = identifier.trim().toLowerCase();
    const matched = users.find(
      (u) =>
        (u.email.toLowerCase() === cleanId || (u.username && u.username.toLowerCase() === cleanId)) &&
        u.password === password
    );

    if (!matched) {
      setAuthError('Invalid email/username or password.');
      return;
    }

    if (matched.status === 'Disabled') {
      setAuthError('This administrator account has been disabled in the Admin Panel.');
      return;
    }

    onLoginSuccess(matched, rememberMe);
  };

  const fillDemoCredentials = () => {
    setIdentifier('admin@janonaclub.uz');
    setPassword('123456');
    setErrors({});
    setAuthError('');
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
            <h1 className="auth-card-title">{t('auth.loginTitle')}</h1>
            <p className="auth-card-subtitle">{t('auth.loginSubtitle')}</p>
          </div>

          {authError && (
            <div className="auth-alert error" role="alert">
              <Icon name="alert" size={18} />
              <span>{authError}</span>
            </div>
          )}

          <form className="auth-form" onSubmit={handleSubmit} noValidate>
            <div className="form-field">
              <label className="form-label" htmlFor="login-identifier">
                <span>{t('auth.emailOrUser')} <span className="form-required">*</span></span>
              </label>
              <div className="input-wrapper">
                <span className="input-icon-left">
                  <Icon name="mail" size={16} />
                </span>
                <input
                  id="login-identifier"
                  type="text"
                  className={`form-control with-icon-left ${errors.identifier ? 'has-error' : ''}`}
                  placeholder={t('auth.emailOrUserPh')}
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                />
              </div>
              {errors.identifier && <span className="form-error">{errors.identifier}</span>}
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="login-password">
                <span>{t('auth.password')} <span className="form-required">*</span></span>
              </label>
              <div className="input-wrapper">
                <span className="input-icon-left">
                  <Icon name="lock" size={16} />
                </span>
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  className={`form-control with-icon-left with-icon-right ${errors.password ? 'has-error' : ''}`}
                  placeholder={t('auth.passwordPh')}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button
                  type="button"
                  className="input-toggle-btn"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  <Icon name={showPassword ? 'eyeOff' : 'eye'} size={16} />
                </button>
              </div>
              {errors.password && <span className="form-error">{errors.password}</span>}
            </div>

            <div className="auth-options">
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                />
                <span>{t('auth.rememberMe')}</span>
              </label>
            </div>

            <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '12px' }}>
              {t('auth.signInBtn')}
            </button>
          </form>

          <div className="auth-demo-box">
            <div className="auth-demo-meta">
              <div><strong>{t('auth.demoAdmin')}:</strong> admin@janonaclub.uz</div>
              <div><strong>{t('auth.password')}:</strong> 123456</div>
            </div>
            <button type="button" className="btn btn-secondary btn-sm" onClick={fillDemoCredentials}>
              {t('auth.autoFill')}
            </button>
          </div>

          <div className="auth-switch">
            {t('auth.noAccount')}
            <button type="button" className="auth-switch-btn" onClick={onSwitchToRegister}>
              {t('auth.createAccount')}
            </button>
          </div>

          <div style={{ marginTop: 14, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <button
              type="button"
              className="btn btn-secondary"
              style={{ borderColor: 'var(--border-gold)' }}
              onClick={onOpenClientScreen}
            >
              <Icon name="utensils" size={16} />
              <span>{t('nav.clientScreen')}</span>
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              style={{ borderColor: 'var(--border-gold)' }}
              onClick={onOpenStaffScreen}
            >
              <Icon name="customers" size={16} />
              <span>{t('staffPortal.caption')}</span>
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
