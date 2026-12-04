import React, { useMemo, useState } from 'react';
import Icon from '../components/Icon';
import BrandEmblem from '../components/BrandEmblem';
import { AreaWaveChart, DonutChart } from '../components/Charts';
import { formatMoney } from '../data/formatters';
import { getTodayISO, offsetDateISO } from '../data/seedData';

function MiniWave({ variant = 'wave' }) {
  if (variant === 'bars') {
    return (
      <svg className="kpi-sparkline" viewBox="0 0 68 26" aria-hidden="true">
        <rect x="6" y="16" width="8" height="10" rx="2" fill="#d4af37" fillOpacity="0.35" />
        <rect x="19" y="12" width="8" height="14" rx="2" fill="#d4af37" fillOpacity="0.5" />
        <rect x="32" y="14" width="8" height="12" rx="2" fill="#d4af37" fillOpacity="0.45" />
        <rect x="45" y="7" width="8" height="19" rx="2" fill="#d4af37" fillOpacity="0.7" />
        <rect x="58" y="3" width="8" height="23" rx="2" fill="#ebd078" />
      </svg>
    );
  }
  return (
    <svg className="kpi-sparkline" viewBox="0 0 68 26" aria-hidden="true">
      <path
        d="M2 22 C 14 20, 20 10, 32 14 C 42 17, 50 4, 66 6 L 66 26 L 2 26 Z"
        fill="#d4af37"
        fillOpacity="0.18"
      />
      <path
        d="M2 22 C 14 20, 20 10, 32 14 C 42 17, 50 4, 66 6"
        fill="none"
        stroke="#d4af37"
        strokeWidth="1.8"
      />
    </svg>
  );
}

export default function DashboardPage({ state, t, onNavigate, onOpenNewReservation }) {
  const [chartPeriod, setChartPeriod] = useState('monthly');
  const currency = state.settings.currency;
  const today = getTodayISO();
  const currentMonthPrefix = today.slice(0, 7);

  const metrics = useMemo(() => {
    const totalCustomers = state.customers.length;
    const todayReservations = state.reservations.filter(
      (r) => r.date === today && r.status !== 'Cancelled'
    );
    const availableRooms = state.rooms.filter((r) => r.status === 'Available').length;
    const totalRevenue = state.transactions.reduce((sum, tx) => sum + Number(tx.amount || 0), 0);
    const monthlyRevenue = state.transactions
      .filter((tx) => tx.date && tx.date.startsWith(currentMonthPrefix))
      .reduce((sum, tx) => sum + Number(tx.amount || 0), 0);

    const occupiedHallTables = (state.hallTables || []).filter((tb) => tb.status === 'Occupied').length;

    return {
      totalCustomers,
      todayReservationsCount: todayReservations.length,
      availableRooms,
      totalRooms: state.rooms.length,
      totalRevenue,
      monthlyRevenue,
      occupiedHallTables
    };
  }, [state, today, currentMonthPrefix]);

  const revenueChartData = useMemo(() => {
    if (chartPeriod === 'weekly') {
      const days = [];
      for (let i = -6; i <= 0; i += 1) {
        const iso = offsetDateISO(i);
        const dt = new Date(`${iso}T12:00:00`);
        const label = dt.toLocaleDateString('en-US', { weekday: 'short' });
        const value = state.transactions
          .filter((tx) => tx.date === iso)
          .reduce((sum, tx) => sum + Number(tx.amount || 0), 0);
        days.push({ label, value });
      }
      return days;
    }

    const months = {};
    const now = new Date();
    for (let i = 5; i >= 0; i -= 1) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      const label = d.toLocaleDateString('en-US', { month: 'short' });
      months[key] = { label, value: 0 };
    }
    state.transactions.forEach((tx) => {
      if (!tx.date) return;
      const key = tx.date.slice(0, 7);
      if (months[key]) {
        months[key].value += Number(tx.amount || 0);
      }
    });
    return Object.values(months);
  }, [chartPeriod, state.transactions]);

  const breakdownSegments = useMemo(() => {
    const roomsSum = state.reservations
      .filter((r) => r.status !== 'Cancelled')
      .reduce((sum, r) => {
        const rm = state.rooms.find((room) => room.id === r.roomId);
        return sum + (rm ? Number(rm.price) : 0);
      }, 0);
    const servicesSum = state.reservations
      .filter((r) => r.status !== 'Cancelled')
      .reduce((sum, r) => {
        return (
          sum +
          (r.serviceIds || []).reduce((sAcc, sId) => {
            const srv = state.services.find((s) => s.id === sId);
            return sAcc + (srv ? Number(srv.price) : 0);
          }, 0)
        );
      }, 0);
    const hallMenuSum = (state.hallTables || []).reduce((sum, tbl) => {
      return (
        sum +
        (tbl.orderItems || []).reduce((mAcc, item) => {
          const dish = (state.menuItems || []).find((m) => m.id === item.menuItemId);
          return mAcc + (dish ? Number(dish.price) * Number(item.qty || 1) : 0);
        }, 0)
      );
    }, 0);

    return [
      { label: t('hero.restaurantShare'), value: Math.max(1, Math.round(roomsSum / 100000)), color: '#d4af37' },
      { label: t('hero.vipServicesShare'), value: Math.max(1, Math.round(servicesSum / 100000)), color: '#9ca3af' },
      { label: t('hero.otherShare'), value: Math.max(1, Math.round(hallMenuSum / 100000)), color: '#6b5a2b' }
    ];
  }, [state, t]);

  const availablePct = metrics.totalRooms
    ? Math.round((metrics.availableRooms / metrics.totalRooms) * 100)
    : 0;

  return (
    <div className="page-stack">
      {/* Hero Greeting Banner */}
      <section className="dashboard-hero-banner">
        <div className="dashboard-hero-copy">
          <h2 className="dashboard-hero-title">
            {t('hero.welcomeBack')} {state.settings.adminFirstName}!
          </h2>
          <p className="dashboard-hero-sub">{t('hero.clubTodaySub')}</p>
        </div>

        <div className="quick-guide-actions" style={{ position: 'relative', zIndex: 2 }}>
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => onNavigate('hall')}>
            <Icon name="hall" size={15} />
            <span>{t('nav.hall')} ({metrics.occupiedHallTables})</span>
          </button>
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => onNavigate('menu')}>
            <Icon name="utensils" size={15} />
            <span>{t('nav.menu')} ({(state.menuItems || []).length})</span>
          </button>
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => onNavigate('adminPanel')}>
            <Icon name="shield" size={15} />
            <span>{t('nav.adminPanel')}</span>
          </button>
        </div>

        <svg className="dashboard-hero-art" viewBox="0 0 360 120" fill="none" aria-hidden="true">
          <circle cx="240" cy="24" r="46" stroke="#d4af37" strokeOpacity="0.25" />
          <circle cx="240" cy="24" r="24" stroke="#ebd078" strokeOpacity="0.35" />
          <ellipse cx="265" cy="94" rx="74" ry="18" stroke="#d4af37" strokeOpacity="0.4" />
          <ellipse cx="145" cy="100" rx="52" ry="14" stroke="#d4af37" strokeOpacity="0.25" />
        </svg>
      </section>

      {/* 5 Luxury KPI Sparkline Cards */}
      <section className="kpi-grid-5">
        <div className="kpi-lux-card" onClick={() => onNavigate('customers')} style={{ cursor: 'pointer' }}>
          <div className="kpi-lux-top">
            <div className="kpi-lux-icon"><Icon name="customers" size={19} /></div>
            <div>
              <div className="kpi-label">{t('dashboard.totalCustomers')}</div>
              <div className="kpi-lux-val tabular-nums">{metrics.totalCustomers}</div>
            </div>
          </div>
          <div className="kpi-lux-bottom">
            <span className="kpi-delta" style={{ fontSize: '0.78rem' }}>↑ +12%</span>
            <MiniWave />
          </div>
        </div>

        <div className="kpi-lux-card" onClick={() => onNavigate('memberships')} style={{ cursor: 'pointer' }}>
          <div className="kpi-lux-top">
            <div className="kpi-lux-icon"><Icon name="membership" size={19} /></div>
            <div>
              <div className="kpi-label">{t('dashboard.activeMemberships')}</div>
              <div className="kpi-lux-val tabular-nums">{metrics.totalCustomers}</div>
            </div>
          </div>
          <div className="kpi-lux-bottom">
            <span className="kpi-delta" style={{ fontSize: '0.78rem' }}>↑ +8%</span>
            <MiniWave />
          </div>
        </div>

        <div className="kpi-lux-card" onClick={() => onNavigate('reservations')} style={{ cursor: 'pointer' }}>
          <div className="kpi-lux-top">
            <div className="kpi-lux-icon"><Icon name="reservations" size={19} /></div>
            <div>
              <div className="kpi-label">{t('dashboard.todayReservations')}</div>
              <div className="kpi-lux-val tabular-nums">{metrics.todayReservationsCount}</div>
            </div>
          </div>
          <div className="kpi-lux-bottom">
            <span className="kpi-delta" style={{ fontSize: '0.78rem' }}>{t('dashboard.liveService')}</span>
            <MiniWave />
          </div>
        </div>

        <div className="kpi-lux-card" onClick={() => onNavigate('rooms')} style={{ cursor: 'pointer' }}>
          <div className="kpi-lux-top">
            <div className="kpi-lux-icon"><Icon name="rooms" size={19} /></div>
            <div>
              <div className="kpi-label">{t('dashboard.availableRooms')}</div>
              <div className="kpi-lux-val tabular-nums">
                {metrics.availableRooms} <span style={{ fontSize: '1.05rem', color: 'var(--text-muted)' }}>/ {metrics.totalRooms}</span>
              </div>
            </div>
          </div>
          <div style={{ paddingTop: 6 }}>
            <div className="kpi-progress-track">
              <div className="kpi-progress-fill" style={{ width: `${availablePct}%` }} />
            </div>
          </div>
        </div>

        <div className="kpi-lux-card" onClick={() => onNavigate('finance')} style={{ cursor: 'pointer' }}>
          <div className="kpi-lux-top">
            <div className="kpi-lux-icon"><Icon name="finance" size={19} /></div>
            <div>
              <div className="kpi-label">{t('dashboard.totalRevenue')}</div>
              <div className="kpi-lux-val tabular-nums" style={{ fontSize: '1.38rem' }}>
                {formatMoney(metrics.totalRevenue, currency, true)}
              </div>
            </div>
          </div>
          <div className="kpi-lux-bottom">
            <span className="kpi-delta" style={{ fontSize: '0.78rem' }}>↑ +15%</span>
            <MiniWave variant="bars" />
          </div>
        </div>
      </section>

      {/* Middle 3-Column Row: Monthly Revenue Wave + Breakdown Donut + Club Showcase */}
      <section className="dashboard-mid-grid">
        <div className="panel">
          <div className="panel-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <div className="kpi-lux-icon"><Icon name="reports" size={18} /></div>
              <div>
                <div className="kpi-label">{t('dashboard.monthlyRevenue')}</div>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: 10 }}>
                  <span className="kpi-lux-val tabular-nums">{formatMoney(metrics.monthlyRevenue, currency, true)}</span>
                  <span className="kpi-delta" style={{ fontSize: '0.78rem' }}>↑ +20%</span>
                </div>
              </div>
            </div>

            <div className="filter-pills">
              <button
                type="button"
                className={`filter-pill ${chartPeriod === 'monthly' ? 'active' : ''}`}
                onClick={() => setChartPeriod('monthly')}
              >
                {t('dashboard.sixMonths')}
              </button>
              <button
                type="button"
                className={`filter-pill ${chartPeriod === 'weekly' ? 'active' : ''}`}
                onClick={() => setChartPeriod('weekly')}
              >
                {t('dashboard.sevenDays')}
              </button>
            </div>
          </div>
          <div className="panel-body">
            <AreaWaveChart
              data={revenueChartData}
              formatValue={(val) => formatMoney(val, currency, true)}
            />
          </div>
        </div>

        <div className="panel">
          <div className="panel-header">
            <h2 className="panel-title">{t('hero.revenueBreakdown')}</h2>
          </div>
          <div className="panel-body">
            <DonutChart segments={breakdownSegments} totalLabel="Share" />
          </div>
        </div>

        <div className="panel club-showcase-card">
          <div>
            <div className="brand-emblem" style={{ width: 46, height: 46, borderRadius: '50%', marginBottom: 14 }}>
              <BrandEmblem
                preset={state.settings.logoPreset}
                customLogoDataUrl={state.settings.customLogoDataUrl}
                size={22}
              />
            </div>
            <h3 className="serif-title" style={{ fontSize: '1.65rem', fontWeight: 600 }}>
              {state.settings.restaurantName}
            </h3>
            <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', marginTop: 4 }}>
              {t('hero.clubMotto')}
            </p>
          </div>

          <div style={{ marginTop: 22, position: 'relative', zIndex: 2 }}>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => onNavigate('memberships')}
            >
              <span>{t('hero.viewDetails')}</span>
              <Icon name="arrowRight" size={14} />
            </button>
          </div>

          <svg className="club-showcase-art" viewBox="0 0 200 150" fill="none" aria-hidden="true">
            <ellipse cx="120" cy="112" rx="68" ry="20" stroke="#d4af37" strokeWidth="1.5" />
            <circle cx="95" cy="108" r="8" stroke="#ebd078" />
            <circle cx="138" cy="108" r="8" stroke="#ebd078" />
            <line x1="120" y1="0" x2="120" y2="38" stroke="#d4af37" />
            <ellipse cx="120" cy="42" rx="34" ry="8" stroke="#ebd078" />
          </svg>
        </div>
      </section>

      {/* Bottom 2-Column Row: Today's Overview + Recent Activity */}
      <section className="dashboard-lower-grid">
        <div className="panel">
          <div className="panel-header">
            <div>
              <h2 className="panel-title">{t('dashboard.todayOverview')}</h2>
              <p className="panel-subtitle">{t('dashboard.todayOverviewSub')}</p>
            </div>
            <button type="button" className="btn btn-secondary btn-sm" onClick={onOpenNewReservation}>
              {t('dashboard.bookRoom')}
            </button>
          </div>
          <div className="panel-body">
            <div className="overview-status-grid">
              {[
                { key: 'Available', cls: 'available', icon: 'hall' },
                { key: 'Reserved', cls: 'reserved', icon: 'calendar' },
                { key: 'Occupied', cls: 'occupied', icon: 'customers' },
                { key: 'Maintenance', cls: 'maintenance', icon: 'settings' }
              ].map((st) => {
                const count = state.rooms.filter((r) => r.status === st.key).length;
                return (
                  <div key={st.key} className="overview-status-box">
                    <span className={`overview-status-icon ${st.cls}`}>
                      <Icon name={st.icon} size={17} />
                    </span>
                    <div>
                      <div style={{ fontSize: '0.76rem', color: 'var(--text-secondary)' }}>{st.key}</div>
                      <strong className="tabular-nums" style={{ fontSize: '1.15rem' }}>{count}</strong>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="panel">
          <div className="panel-header">
            <h2 className="panel-title">{t('dashboard.recentActivities')}</h2>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => onNavigate('adminPanel')}
            >
              <span>{t('common.viewAll')}</span>
              <Icon name="arrowRight" size={14} />
            </button>
          </div>
          <div className="panel-body">
            <div className="feed-list">
              {state.activities.slice(0, 3).map((act) => (
                <div key={act.id} className="feed-item">
                  <span className="feed-dot" />
                  <div style={{ flex: 1 }}>
                    <div className="feed-text">{act.text}</div>
                  </div>
                  <div className="feed-time tabular-nums" style={{ whiteSpace: 'nowrap' }}>
                    {act.timestamp.split(' ')[1] || act.timestamp}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
