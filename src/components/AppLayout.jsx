import React, { useMemo, useState } from 'react';
import Icon from './Icon';
import BrandEmblem from './BrandEmblem';
import LanguageSwitcher from './LanguageSwitcher';

const NAV_GROUPS = [
  {
    groupKey: 'operations',
    items: [
      { id: 'dashboard', icon: 'dashboard' },
      { id: 'hall', icon: 'hall' },
      { id: 'menu', icon: 'utensils' },
      { id: 'reservations', icon: 'reservations' },
      { id: 'customers', icon: 'customers' }
    ]
  },
  {
    groupKey: 'treasury',
    items: [
      { id: 'reports', icon: 'reports' },
      { id: 'adminPanel', icon: 'shield' },
      { id: 'settings', icon: 'settings' }
    ]
  }
];

export default function AppLayout({
  activePage,
  onNavigate,
  settings,
  currentUser,
  onLogout,
  badges,
  onQuickReserve,
  onOpenClientScreen,
  onOpenStaffScreen,
  language,
  onChangeLanguage,
  t,
  state,
  children
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [globalQuery, setGlobalQuery] = useState('');
  const [notifOpen, setNotifOpen] = useState(false);

  const initials = `${(settings.adminFirstName || currentUser.firstName || 'A')[0]}${(settings.adminLastName || currentUser.lastName || 'C')[0]
    }`.toUpperCase();

  const localeMap = { uz: 'uz-UZ', ru: 'ru-RU', en: 'en-US' };
  const todayFormatted = new Date().toLocaleDateString(localeMap[language] || 'en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });

  const handleSelectNav = (id) => {
    onNavigate(id);
    setSidebarOpen(false);
    setNotifOpen(false);
  };

  const searchResults = useMemo(() => {
    const q = globalQuery.trim().toLowerCase();
    if (!q || !state) return [];
    const results = [];
    (state.customers || []).forEach((c) => {
      if (c.fullName.toLowerCase().includes(q) || c.membershipId.toLowerCase().includes(q)) {
        results.push({ id: c.id, title: c.fullName, tag: t('nav.customers'), page: 'customers' });
      }
    });
    (state.rooms || []).forEach((r) => {
      if (r.name.toLowerCase().includes(q) || r.roomNumber.toLowerCase().includes(q)) {
        results.push({ id: r.id, title: `${r.name} (${r.roomNumber})`, tag: t('nav.rooms'), page: 'rooms' });
      }
    });
    (state.hallTables || []).forEach((tb) => {
      if (tb.number.toLowerCase().includes(q) || tb.zone.toLowerCase().includes(q)) {
        results.push({ id: tb.id, title: `${tb.number} · ${tb.zone}`, tag: t('nav.hall'), page: 'hall' });
      }
    });
    (state.menuItems || []).forEach((m) => {
      if (m.name.toLowerCase().includes(q) || m.category.toLowerCase().includes(q)) {
        results.push({ id: m.id, title: m.name, tag: t('nav.menu'), page: 'menu' });
      }
    });
    return results.slice(0, 6);
  }, [globalQuery, state, t]);

  return (
    <div className="app-shell">
      <div
        className={`sidebar-backdrop ${sidebarOpen ? 'visible' : ''}`}
        onClick={() => setSidebarOpen(false)}
      />

      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-header">
          <div className="brand-lockup">
            <div className="brand-emblem">
              <BrandEmblem
                preset={settings.logoPreset}
                customLogoDataUrl={settings.customLogoDataUrl}
                size={21}
              />
            </div>
            <div className="brand-text">
              <div className="brand-title">{settings.restaurantName}</div>
              <div className="brand-caption">{settings.restaurantTagline}</div>
            </div>
          </div>
          <button
            type="button"
            className="sidebar-close-btn"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close navigation"
          >
            <Icon name="close" size={18} />
          </button>
        </div>

        <nav className="sidebar-nav" aria-label="Main navigation">
          {NAV_GROUPS.map((group) => (
            <div key={group.groupKey}>
              <div className="nav-group-label">{t(`nav.groups.${group.groupKey}`)}</div>
              <div className="nav-list">
                {group.items.map((item) => {
                  const badgeCount = badges[item.id];
                  return (
                    <button
                      key={item.id}
                      type="button"
                      className={`nav-item ${activePage === item.id ? 'active' : ''}`}
                      onClick={() => handleSelectNav(item.id)}
                    >
                      <span className="nav-item-left">
                        <Icon name={item.icon} size={17} />
                        <span>{t(`nav.${item.id}`)}</span>
                      </span>
                      {typeof badgeCount === 'number' && badgeCount > 0 && (
                        <span className="nav-badge tabular-nums">{badgeCount}</span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div
            className="sidebar-promo-card"
            onClick={() => handleSelectNav('hall')}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleSelectNav('hall');
            }}
          >
            <img src="/images/janona-interior.jpg" alt={settings.restaurantName} />
            <div className="sidebar-promo-content">
              <div className="serif-title" style={{ fontSize: '1.15rem', fontWeight: 600, color: 'var(--gold-light)' }}>
                {settings.restaurantName}
              </div>
              <div style={{ fontSize: '0.72rem', color: '#d4d0c8' }}>
                {settings.restaurantTagline || 'Premium Restoran'}
              </div>
            </div>
          </div>

          <div className="sidebar-user-card">
            <div className="avatar-circle">{initials}</div>
            <div className="sidebar-user-meta">
              <div className="sidebar-user-name">
                {settings.adminFirstName} {settings.adminLastName}
              </div>
              <div className="sidebar-user-role">{settings.adminRole}</div>
            </div>
            <button
              type="button"
              className="btn-icon"
              onClick={onLogout}
              title={t('common.logout')}
              aria-label={t('common.logout')}
            >
              <Icon name="logout" size={15} />
            </button>
          </div>
        </div>
      </aside>

      <div className="main-area">
        <header className="topbar">
          <div className="topbar-left">
            <button
              type="button"
              className="mobile-menu-btn"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open menu"
            >
              <Icon name="menu" size={19} />
            </button>

            <div className="topbar-search-wrap">
              <span className="input-icon-left">
                <Icon name="search" size={15} />
              </span>
              <input
                type="text"
                className="topbar-search-input"
                placeholder={t('hero.searchAny')}
                value={globalQuery}
                onChange={(e) => setGlobalQuery(e.target.value)}
              />
              {searchResults.length > 0 && (
                <div className="search-dropdown">
                  {searchResults.map((res) => (
                    <button
                      key={`${res.page}-${res.id}`}
                      type="button"
                      className="search-result-btn"
                      onClick={() => {
                        onNavigate(res.page);
                        setGlobalQuery('');
                      }}
                    >
                      <span style={{ fontWeight: 600 }}>{res.title}</span>
                      <span className="badge badge-gold">{res.tag}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="topbar-actions">
            <LanguageSwitcher value={language} onChange={onChangeLanguage} />
            <div className="topbar-date-pill">
              <Icon name="calendar" size={14} />
              <span>{todayFormatted}</span>
            </div>
            <button type="button" className="btn btn-secondary btn-sm" onClick={onOpenStaffScreen}>
              <Icon name="customers" size={15} />
              <span>Ishchilar ekrani</span>
            </button>
            <button type="button" className="btn btn-secondary btn-sm" onClick={onOpenClientScreen}>
              <Icon name="eye" size={15} />
              <span>{t('nav.clientScreen')}</span>
            </button>
            <button type="button" className="btn btn-primary btn-sm" onClick={onQuickReserve}>
              <Icon name="plus" size={15} />
              <span>{t('common.newReservation')}</span>
            </button>
            <div className="notif-wrap">
              <button
                type="button"
                className="btn-icon"
                onClick={() => setNotifOpen((prev) => !prev)}
                aria-label="Notifications"
              >
                <Icon name="bell" size={16} />
                {(state?.activities?.length || 0) > 0 && <span className="notif-dot" />}
              </button>
              {notifOpen && (
                <div className="notif-popover">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <strong style={{ fontSize: '0.84rem' }}>{t('dashboard.recentActivities')}</strong>
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      onClick={() => {
                        setNotifOpen(false);
                        onNavigate('adminPanel');
                      }}
                    >
                      {t('common.viewAll')}
                    </button>
                  </div>
                  {(state?.activities || []).slice(0, 4).map((act) => (
                    <div key={act.id} className="feed-item" style={{ padding: 9 }}>
                      <span className="feed-dot" />
                      <div>
                        <div className="feed-text" style={{ fontSize: '0.78rem' }}>{act.text}</div>
                        <div className="feed-time tabular-nums">{act.timestamp}</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="content-container page-enter" key={activePage}>
          {children}
        </main>
      </div>
    </div>
  );
}
