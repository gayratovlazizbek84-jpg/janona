import React, { useMemo, useState } from 'react';
import Icon from '../components/Icon';
import BrandEmblem from '../components/BrandEmblem';
import { AreaWaveChart, DonutChart } from '../components/Charts';
import { formatMoney, formatWeekdayShort } from '../data/formatters';
import { getTodayISO, offsetDateISO } from '../data/seedData';

export default function DashboardPage({ state, t, onNavigate }) {
  const [chartPeriod, setChartPeriod] = useState('weekly');
  const currency = state.settings.currency;
  const language = state.settings.language || 'uz';
  const today = getTodayISO();

  const metrics = useMemo(() => {
    const totalTables = (state.hallTables || []).length;
    const occupiedTables = (state.hallTables || []).filter(
      (tb) => tb.status === 'Occupied' || tb.status === 'Reserved'
    ).length;
    const freeTables = Math.max(0, totalTables - occupiedTables);

    const todayReservations = state.reservations.filter(
      (r) => r.date === today && r.status !== 'Cancelled'
    ).length;

    const dailyRevenue = state.transactions
      .filter((tx) => tx.date === today)
      .reduce((sum, tx) => sum + Number(tx.amount || 0), 0);

    const wealthyClients = state.customers.length;

    return {
      totalTables,
      occupiedTables,
      freeTables,
      todayReservations,
      dailyRevenue,
      wealthyClients
    };
  }, [state, today]);

  const revenueChartData = useMemo(() => {
    if (chartPeriod === 'daily') {
      const slots = [
        { label: '10:00', value: Math.round(metrics.dailyRevenue * 0.12) },
        { label: '13:00', value: Math.round(metrics.dailyRevenue * 0.28) },
        { label: '16:00', value: Math.round(metrics.dailyRevenue * 0.18) },
        { label: '19:00', value: Math.round(metrics.dailyRevenue * 0.42) },
        { label: '22:00', value: Math.round(metrics.dailyRevenue * 0.55) }
      ];
      return slots;
    }

    if (chartPeriod === 'monthly') {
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
    }

    const days = [];
    for (let i = -6; i <= 0; i += 1) {
      const iso = offsetDateISO(i);
      const dt = new Date(`${iso}T12:00:00`);
      const label = formatWeekdayShort(dt, language);
      const value = state.transactions
        .filter((tx) => tx.date === iso)
        .reduce((sum, tx) => sum + Number(tx.amount || 0), 0);
      days.push({ label, value });
    }
    return days;
  }, [chartPeriod, state.transactions, metrics.dailyRevenue, language]);

  const tableDonutSegments = [
    { label: t('dashboard.occupiedLabel'), value: metrics.occupiedTables, color: '#d4af37' },
    { label: t('dashboard.freeLabel'), value: metrics.freeTables, color: '#6b7280' }
  ];

  return (
    <div className="page-stack">
      {/* Hero Banner matching Janona Restaurant & Cafe reference */}
      <section className="dashboard-hero-banner" style={{ minHeight: 142 }}>
        <img src="/images/janona-interior.jpg" alt="" className="dashboard-hero-photo" />
        <div className="dashboard-hero-scrim" />

        <div className="dashboard-hero-copy">
          <h2 className="dashboard-hero-title">
            {t('hero.welcomeBack')}{' '}
            <span style={{ color: 'var(--gold-light)' }}>{state.settings.adminFirstName}!</span>
          </h2>
          <p className="dashboard-hero-sub" style={{ borderBottom: 'none' }}>
            {state.settings.restaurantName} — {t('dashboard.welcomeSub')}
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

      {/* 4 Clean KPI Cards with Arrow Buttons */}
      <section className="kpi-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))' }}>
        <div className="kpi-lux-card" onClick={() => onNavigate('hall')} style={{ cursor: 'pointer' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
            <div className="kpi-lux-top">
              <div className="kpi-lux-icon"><Icon name="hall" size={20} /></div>
              <div>
                <div className="kpi-label">{t('dashboard.totalTables')}</div>
                <div className="kpi-lux-val tabular-nums">{metrics.totalTables}</div>
              </div>
            </div>
            <span className="btn-icon"><Icon name="arrowRight" size={15} /></span>
          </div>
        </div>

        <div className="kpi-lux-card" onClick={() => onNavigate('reservations')} style={{ cursor: 'pointer' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
            <div className="kpi-lux-top">
              <div className="kpi-lux-icon"><Icon name="reservations" size={20} /></div>
              <div>
                <div className="kpi-label">{t('dashboard.todayReservations')}</div>
                <div className="kpi-lux-val tabular-nums">{metrics.todayReservations}</div>
              </div>
            </div>
            <span className="btn-icon"><Icon name="arrowRight" size={15} /></span>
          </div>
        </div>

        <div className="kpi-lux-card" onClick={() => onNavigate('reports')} style={{ cursor: 'pointer' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
            <div className="kpi-lux-top">
              <div className="kpi-lux-icon"><Icon name="coins" size={20} /></div>
              <div>
                <div className="kpi-label">{t('finance.daily')}</div>
                <div className="kpi-lux-val tabular-nums" style={{ fontSize: '1.35rem' }}>
                  {formatMoney(metrics.dailyRevenue, currency)}
                </div>
              </div>
            </div>
            <span className="btn-icon"><Icon name="arrowRight" size={15} /></span>
          </div>
        </div>

        <div className="kpi-lux-card" onClick={() => onNavigate('customers')} style={{ cursor: 'pointer' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
            <div className="kpi-lux-top">
              <div className="kpi-lux-icon"><Icon name="customers" size={20} /></div>
              <div>
                <div className="kpi-label">{t('nav.customers')}</div>
                <div className="kpi-lux-val tabular-nums">{metrics.wealthyClients}</div>
              </div>
            </div>
            <span className="btn-icon"><Icon name="arrowRight" size={15} /></span>
          </div>
        </div>
      </section>

      {/* Bottom 2-Column Row: Daromad Statistikasi + Restoran haqida */}
      <section className="dashboard-lower-grid">
        <div className="panel">
          <div className="panel-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div className="kpi-lux-icon" style={{ width: 34, height: 34 }}>
                <Icon name="reports" size={17} />
              </div>
              <h2 className="panel-title">{t('dashboard.revenueStats')}</h2>
            </div>

            <div className="filter-pills">
              <button
                type="button"
                className={`luxury-filter-pill ${chartPeriod === 'daily' ? 'active' : ''}`}
                style={{ padding: '5px 12px' }}
                onClick={() => setChartPeriod('daily')}
              >
                {t('dashboard.period1d')}
              </button>
              <button
                type="button"
                className={`luxury-filter-pill ${chartPeriod === 'weekly' ? 'active' : ''}`}
                style={{ padding: '5px 12px' }}
                onClick={() => setChartPeriod('weekly')}
              >
                {t('dashboard.period1w')}
              </button>
              <button
                type="button"
                className={`luxury-filter-pill ${chartPeriod === 'monthly' ? 'active' : ''}`}
                style={{ padding: '5px 12px' }}
                onClick={() => setChartPeriod('monthly')}
              >
                {t('dashboard.period1m')}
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
}
