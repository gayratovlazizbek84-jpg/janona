import React, { useState } from 'react';
import Icon from '../components/Icon';
import BrandEmblem from '../components/BrandEmblem';
import LanguageSwitcher from '../components/LanguageSwitcher';
import HallPage from './HallPage';
import MenuPage from './MenuPage';
import ReservationsPage from './ReservationsPage';
import CustomersPage from './CustomersPage';
import SettingsPage from './SettingsPage';
import { DonutChart } from '../components/Charts';
import { formatMoney, formatTodayPill } from '../data/formatters';
import { getTodayISO } from '../data/seedData';

export default function StaffPortalPage({
  state,
  language,
  onChangeLanguage,
  t,
  standalone = false,
  onExitStaffScreen,
  onCompleteBillByStaff,
  onSaveTable,
  onDeleteTable,
  onAddDishToTable,
  onUpdateDishQty,
  onCloseTableBill,
  onSaveMenuItem,
  onDeleteMenuItem,
  onToggleMenuAvailability,
  onPlaceMenuOrder,
  onSaveDraftOrder,
  onSaveReservation,
  onDeleteReservation,
  onChangeReservationStatus,
  onSaveCustomer,
  onDeleteCustomer,
  onAddVisit,
  onSaveSettings,
  onResetDemoData
}) {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [preselectRoomId, setPreselectRoomId] = useState(null);
  const [openNewReservationTrigger, setOpenNewReservationTrigger] = useState(false);

  const currency = state.settings.currency;
  const staffBills = (state.billRequests || []).filter((b) => b.status === 'SentToStaff');
  const completedBills = (state.billRequests || []).filter((b) => b.status === 'Completed');
  const today = getTodayISO();

  const todayFormatted = formatTodayPill(language);

  const navGroups = [
    {
      label: t('nav.groups.operations'),
      items: [
        { id: 'dashboard', label: t('nav.dashboard'), icon: 'dashboard' },
        { id: 'bills', label: t('dashboard.staffBillsTitle'), icon: 'coins', badge: staffBills.length },
        { id: 'hall', label: t('nav.hall'), icon: 'hall', badge: (state.hallTables || []).filter((tb) => tb.status === 'Occupied').length },
        { id: 'menu', label: t('nav.menu'), icon: 'utensils' },
        { id: 'reservations', label: t('nav.reservations'), icon: 'reservations', badge: state.reservations.filter((r) => r.date === today && r.status !== 'Cancelled').length },
        { id: 'customers', label: t('nav.customers'), icon: 'customers', badge: state.customers.length }
      ]
    },
    {
      label: t('nav.settings'),
      items: [
        { id: 'settings', label: t('nav.settings'), icon: 'settings' }
      ]
    }
  ];

  const selectTab = (id) => {
    setActiveTab(id);
    setSidebarOpen(false);
  };

  const triggerNewReservation = (roomId = null) => {
    setPreselectRoomId(roomId);
    setOpenNewReservationTrigger(true);
    setActiveTab('reservations');
  };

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
                preset={state.settings.logoPreset}
                customLogoDataUrl={state.settings.customLogoDataUrl}
                size={21}
              />
            </div>
            <div className="brand-text">
              <div className="brand-title">{state.settings.restaurantName}</div>
              <div className="brand-caption">{t('staffPortal.caption')}</div>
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

        <nav className="sidebar-nav" aria-label="Staff navigation">
          {navGroups.map((group) => (
            <div key={group.label}>
              <div className="nav-group-label">{group.label}</div>
              <div className="nav-list">
                {group.items.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    className={`nav-item ${activeTab === item.id ? 'active' : ''}`}
                    onClick={() => selectTab(item.id)}
                  >
                    <span className="nav-item-left">
                      <Icon name={item.icon} size={17} />
                      <span>{item.label}</span>
                    </span>
                    {typeof item.badge === 'number' && item.badge > 0 && (
                      <span className="nav-badge tabular-nums">{item.badge}</span>
                    )}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-promo-card" onClick={() => selectTab('hall')}>
            <img src="/images/hall/table-modern-2.jpg" alt={state.settings.restaurantName} />
            <div className="sidebar-promo-content">
              <div className="serif-title" style={{ fontSize: '1.15rem', fontWeight: 600, color: 'var(--gold-light)' }}>
                {state.settings.restaurantName}
              </div>
              <div style={{ fontSize: '0.72rem', color: '#d4d0c8' }}>
                Ishchilar Boshqaruv Sayti
              </div>
            </div>
          </div>

          <div className="sidebar-user-card">
            <div className="avatar-circle">XJ</div>
            <div className="sidebar-user-meta">
              <div className="sidebar-user-name">{t('staffPortal.teamName')}</div>
              <div className="sidebar-user-role">{t('staffPortal.roleMode')}</div>
            </div>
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
            <div className="topbar-title-group">
              <h1 className="topbar-page-title">{state.settings.restaurantName} — {t('dashboard.staffPortalTitle')}</h1>
              <div className="topbar-breadcrumb">{t('dashboard.staffWelcomeSub')}</div>
            </div>
          </div>

          <div className="topbar-actions">
            <LanguageSwitcher value={language} onChange={onChangeLanguage} />
            <div className="topbar-date-pill">
              <Icon name="calendar" size={14} />
              <span>{todayFormatted}</span>
            </div>
            <button type="button" className="btn btn-primary btn-sm" onClick={() => triggerNewReservation(null)}>
              <Icon name="plus" size={15} />
              <span>{t('common.newReservation')}</span>
            </button>
          </div>
        </header>

        <main className="content-container page-stack page-enter" key={activeTab}>
          {activeTab === 'dashboard' && (() => {
            const tables = state.hallTables || [];
            const occupiedCount = tables.filter((tb) => tb.status === 'Occupied' || tb.status === 'Reserved').length;
            const freeCount = Math.max(0, tables.length - occupiedCount);
            const todayBookings = state.reservations.filter((r) => r.date === today && r.status !== 'Cancelled').length;
            const tableDonutSegments = [
              { label: t('dashboard.occupiedLabel'), value: occupiedCount, color: '#d4af37' },
              { label: t('dashboard.freeLabel'), value: freeCount, color: '#6b7280' }
            ];

            return (
              <div className="page-stack">
                <section className="dashboard-hero-banner" style={{ minHeight: 142 }}>
                  <img src="/images/hall/table-modern-2.jpg" alt="" className="dashboard-hero-photo" style={{ objectPosition: 'center' }} />
                  <div className="dashboard-hero-scrim" />

                  <div className="dashboard-hero-copy">
                    <h2 className="dashboard-hero-title">
                      {t('hero.welcomeBack')} <span style={{ color: 'var(--gold-light)' }}>{state.settings.restaurantName}!</span>
                    </h2>
                    <p className="dashboard-hero-sub" style={{ borderBottom: 'none' }}>
                      {state.settings.restaurantName} — {t('dashboard.staffWelcomeSub')}
                    </p>
                  </div>

                  <div
                    style={{
                      position: 'relative',
                      zIndex: 2,
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: 6,
                      padding: '12px 24px',
                      borderRadius: '999px',
                      border: '1px solid var(--border-gold)',
                      background: 'rgba(10, 12, 11, 0.72)',
                      backdropFilter: 'blur(8px)'
                    }}
                  >
                    <div style={{ color: 'var(--gold-light)' }}>
                      <BrandEmblem
                        preset={state.settings.logoPreset}
                        customLogoDataUrl={state.settings.customLogoDataUrl}
                        size={28}
                      />
                    </div>
                    <div className="serif-title" style={{ fontSize: '1.45rem', fontWeight: 700, color: 'var(--gold-light)', lineHeight: 1 }}>
                      {state.settings.restaurantName}
                    </div>
                    <div style={{ fontSize: '0.68rem', letterSpacing: '0.12em', color: 'var(--text-secondary)' }}>
                      {state.settings.restaurantTagline}
                    </div>
                  </div>
                </section>

                <section className="kpi-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))' }}>
                  <div className="kpi-lux-card" onClick={() => selectTab('hall')} style={{ cursor: 'pointer' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
                      <div className="kpi-lux-top">
                        <div className="kpi-lux-icon"><Icon name="hall" size={20} /></div>
                        <div>
                          <div className="kpi-label">{t('dashboard.totalTables')}</div>
                          <div className="kpi-lux-val tabular-nums">{tables.length}</div>
                        </div>
                      </div>
                      <span className="btn-icon"><Icon name="arrowRight" size={15} /></span>
                    </div>
                  </div>

                  <div className="kpi-lux-card" onClick={() => selectTab('reservations')} style={{ cursor: 'pointer' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
                      <div className="kpi-lux-top">
                        <div className="kpi-lux-icon"><Icon name="reservations" size={20} /></div>
                        <div>
                          <div className="kpi-label">{t('dashboard.todayReservations')}</div>
                          <div className="kpi-lux-val tabular-nums">{todayBookings}</div>
                        </div>
                      </div>
                      <span className="btn-icon"><Icon name="arrowRight" size={15} /></span>
                    </div>
                  </div>

                  <div className="kpi-lux-card" onClick={() => selectTab('bills')} style={{ cursor: 'pointer' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
                      <div className="kpi-lux-top">
                        <div className="kpi-lux-icon"><Icon name="coins" size={20} /></div>
                        <div>
                          <div className="kpi-label">{t('dashboard.staffIncomingBills')}</div>
                          <div className="kpi-lux-val tabular-nums">{staffBills.length}</div>
                        </div>
                      </div>
                      <span className="btn-icon"><Icon name="arrowRight" size={15} /></span>
                    </div>
                  </div>

                  <div className="kpi-lux-card" onClick={() => selectTab('customers')} style={{ cursor: 'pointer' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
                      <div className="kpi-lux-top">
                        <div className="kpi-lux-icon"><Icon name="customers" size={20} /></div>
                        <div>
                          <div className="kpi-label">{t('nav.customers')}</div>
                          <div className="kpi-lux-val tabular-nums">{state.customers.length}</div>
                        </div>
                      </div>
                      <span className="btn-icon"><Icon name="arrowRight" size={15} /></span>
                    </div>
                  </div>
                </section>

                <section className="dashboard-lower-grid">
                  <div className="panel">
                    <div className="panel-header">
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div className="kpi-lux-icon" style={{ width: 34, height: 34 }}>
                          <Icon name="hall" size={17} />
                        </div>
                        <h2 className="panel-title">{t('nav.hall')}</h2>
                      </div>
                      <button type="button" className="btn btn-secondary btn-sm" onClick={() => selectTab('hall')}>
                        {t('common.viewAll')}
                      </button>
                    </div>
                    <div className="panel-body">
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: 12 }}>
                        {tables.slice(0, 6).map((tb) => (
                          <div
                            key={tb.id}
                            onClick={() => selectTab('hall')}
                            style={{
                              cursor: 'pointer',
                              borderRadius: 'var(--radius-md)',
                              overflow: 'hidden',
                              border: '1px solid var(--border-subtle)',
                              backgroundColor: 'var(--bg-elevated)'
                            }}
                          >
                            <div style={{ height: 90, position: 'relative' }}>
                              <img
                                src={tb.imageUrl || '/images/hall/table-modern-1.jpg'}
                                alt={tb.number}
                                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                              />
                              <span
                                className={`badge ${tb.status === 'Available' ? 'badge-success' : 'badge-warning'}`}
                                style={{ position: 'absolute', top: 6, right: 6, fontSize: '0.65rem', padding: '2px 7px' }}
                              >
                                {tb.status}
                              </span>
                            </div>
                            <div style={{ padding: '8px 10px', fontSize: '0.8rem', fontWeight: 700 }}>
                              {tb.number}
                              <div className="table-sub-text" style={{ fontWeight: 400 }}>{tb.zone}</div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="panel">
                    <div className="panel-header">
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div className="kpi-lux-icon" style={{ width: 34, height: 34 }}>
                          <Icon name="utensils" size={17} />
                        </div>
                        <h2 className="panel-title">{t('dashboard.aboutRestaurant')}</h2>
                      </div>
                    </div>
                    <div className="panel-body">
                      <DonutChart segments={tableDonutSegments} totalLabel={t('dashboard.totalTables')} />
                    </div>
                  </div>
                </section>
              </div>
            );
          })()}

          {activeTab === 'bills' && (
            <div className="page-stack">
              <section className="panel" style={{ borderColor: 'var(--border-gold)' }}>
                <div className="panel-header">
                  <div>
                    <h2 className="panel-title">{t('staffPortal.incomingBillsTitle')} ({staffBills.length})</h2>
                    <p className="panel-subtitle">{t('staffPortal.incomingBillsSub')}</p>
                  </div>
                </div>
                <div className="panel-body">
                  {staffBills.length === 0 ? (
                    <p className="table-sub-text">{t('staffPortal.noBills')}</p>
                  ) : (
                    <div className="hall-grid">
                      {staffBills.map((req) => (
                        <article key={req.id} className="table-card occupied">
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <strong className="room-title" style={{ fontSize: '1.28rem' }}>{req.tableNumber}</strong>
                            <span className="badge badge-info">{req.createdAt}</span>
                          </div>
                          <div>{t('staffPortal.clientCol')}: <strong>{req.guestName}</strong></div>
                          <div className="pos-amount-banner tabular-nums">
                            <span>{t('common.amount')}:</span>
                            <span style={{ color: 'var(--gold-light)' }}>{formatMoney(req.amount, currency)}</span>
                          </div>
                          <button
                            type="button"
                            className="btn btn-gold-gradient"
                            onClick={() => onCompleteBillByStaff(req.id)}
                          >
                            <Icon name="check" size={16} />
                            <span>{t('staffPortal.acceptPayBtn')}</span>
                          </button>
                        </article>
                      ))}
                    </div>
                  )}
                </div>
              </section>

              <section className="panel">
                <div className="panel-header">
                  <h2 className="panel-title">{t('staffPortal.completedTitle')} ({completedBills.length})</h2>
                </div>
                <div className="panel-body">
                  <div className="table-wrap">
                    <table className="data-table">
                      <thead>
                        <tr>
                          <th>{t('staffPortal.tableCol')}</th>
                          <th>{t('staffPortal.clientCol')}</th>
                          <th>{t('common.amount')}</th>
                          <th>{t('common.status')}</th>
                        </tr>
                      </thead>
                      <tbody>
                        {completedBills.map((b) => (
                          <tr key={b.id}>
                            <td className="table-primary-text">{b.tableNumber}</td>
                            <td>{b.guestName}</td>
                            <td className="tabular-nums">{formatMoney(b.amount, currency)}</td>
                            <td><span className="badge badge-success">{t('staffPortal.paidBadge')}</span></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </section>
            </div>
          )}

          {activeTab === 'hall' && (
            <HallPage
              state={state}
              t={t}
              onSaveTable={onSaveTable}
              onDeleteTable={onDeleteTable}
              onAddDishToTable={onAddDishToTable}
              onUpdateDishQty={onUpdateDishQty}
              onCloseTableBill={onCloseTableBill}
            />
          )}

          {activeTab === 'menu' && (
            <MenuPage
              state={state}
              t={t}
              onNavigate={(page) => {
                if (page !== 'adminPanel') selectTab(page);
              }}
              onSaveMenuItem={onSaveMenuItem}
              onDeleteMenuItem={onDeleteMenuItem}
              onToggleMenuAvailability={onToggleMenuAvailability}
              onPlaceMenuOrder={onPlaceMenuOrder}
              onSaveDraftOrder={onSaveDraftOrder}
            />
          )}

          {activeTab === 'reservations' && (
            <ReservationsPage
              state={state}
              t={t}
              onSaveReservation={onSaveReservation}
              onDeleteReservation={onDeleteReservation}
              onChangeReservationStatus={onChangeReservationStatus}
              preselectRoomId={preselectRoomId}
              openNewTrigger={openNewReservationTrigger}
              onConsumeTrigger={() => {
                setOpenNewReservationTrigger(false);
                setPreselectRoomId(null);
              }}
            />
          )}

          {activeTab === 'customers' && (
            <CustomersPage
              state={state}
              t={t}
              onSaveCustomer={onSaveCustomer}
              onDeleteCustomer={onDeleteCustomer}
              onAddVisit={onAddVisit}
            />
          )}

          {activeTab === 'settings' && (
            <SettingsPage
              settings={state.settings}
              t={t}
              onSaveSettings={onSaveSettings}
              onResetDemoData={onResetDemoData}
              staffMode={true}
            />
          )}
        </main>
      </div>
    </div>
  );
}
