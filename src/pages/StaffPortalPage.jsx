import React from 'react';
import Icon from '../components/Icon';
import BrandEmblem from '../components/BrandEmblem';
import LanguageSwitcher from '../components/LanguageSwitcher';
import { formatMoney } from '../data/formatters';

export default function StaffPortalPage({
  state,
  language,
  onChangeLanguage,
  onExitStaffScreen,
  onCompleteBillByStaff
}) {
  const currency = state.settings.currency;
  const staffBills = (state.billRequests || []).filter((b) => b.status === 'SentToStaff');
  const activeTables = (state.hallTables || []).filter((tb) => tb.status === 'Occupied');

  return (
    <div style={{ minHeight: '100vh', backgroundColor: 'var(--bg-app)', paddingBottom: 48 }}>
      <header className="topbar" style={{ position: 'sticky', top: 0 }}>
        <div className="brand-lockup">
          <div className="brand-emblem">
            <BrandEmblem
              preset={state.settings.logoPreset}
              customLogoDataUrl={state.settings.customLogoDataUrl}
              size={20}
            />
          </div>
          <div>
            <div className="brand-title">{state.settings.restaurantName} — Ishchilar Ekrani</div>
            <div className="brand-caption">Ofitsiantlar va zal xodimlari paneli</div>
          </div>
        </div>

        <div className="topbar-actions">
          <LanguageSwitcher value={language} onChange={onChangeLanguage} />
          <button type="button" className="btn btn-secondary btn-sm" onClick={onExitStaffScreen}>
            <Icon name="arrowRight" size={14} />
            <span>Boshqaruvga qaytish</span>
          </button>
        </div>
      </header>

      <main className="content-container page-stack">
        {/* Admindan kelgan hisob topshiriqlari */}
        <section className="panel" style={{ borderColor: 'var(--border-gold)' }}>
          <div className="panel-header">
            <div>
              <h2 className="panel-title">Admindan Kelgan Hisob (Shot) Topshiriqlari ({staffBills.length})</h2>
              <p className="panel-subtitle">Mijozga shotni olib boring va to‘lovni tasdiqlang</p>
            </div>
          </div>
          <div className="panel-body">
            {staffBills.length === 0 ? (
              <p className="table-sub-text">Hozircha admindan kelgan faol hisob topshiriqlari yo‘q.</p>
            ) : (
              <div className="hall-grid">
                {staffBills.map((req) => (
                  <article key={req.id} className="table-card occupied">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <strong className="room-title" style={{ fontSize: '1.28rem' }}>{req.tableNumber}</strong>
                      <span className="badge badge-info">Admin yubordi</span>
                    </div>
                    <div style={{ fontSize: '0.88rem' }}>Mijoz: <strong>{req.guestName}</strong></div>
                    <div className="pos-amount-banner tabular-nums">
                      <span>Summa:</span>
                      <span style={{ color: 'var(--gold-light)' }}>{formatMoney(req.amount, currency)}</span>
                    </div>
                    <button
                      type="button"
                      className="btn btn-gold-gradient"
                      onClick={() => onCompleteBillByStaff(req.id)}
                    >
                      <Icon name="check" size={16} />
                      <span>To‘lov qabul qilindi</span>
                    </button>
                  </article>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Faol stollar */}
        <section className="panel">
          <div className="panel-header">
            <div>
              <h2 className="panel-title">Faol Band Stollar ({activeTables.length})</h2>
              <p className="panel-subtitle">Hozirda mehmon o‘tirgan stollar</p>
            </div>
          </div>
          <div className="panel-body">
            <div className="hall-grid">
              {activeTables.map((tb) => {
                const itemsCount = (tb.orderItems || []).reduce((s, i) => s + Number(i.qty || 1), 0);
                return (
                  <article key={tb.id} className="table-card">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <strong>{tb.number} ({tb.zone})</strong>
                      <span className="badge badge-warning">{tb.status}</span>
                    </div>
                    <div className="table-sub-text">Buyurtmadagi taomlar: {itemsCount} ta</div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
