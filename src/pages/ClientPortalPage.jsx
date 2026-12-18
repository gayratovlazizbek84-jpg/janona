import React, { useMemo, useState } from 'react';
import Icon from '../components/Icon';
import BrandEmblem from '../components/BrandEmblem';
import LanguageSwitcher from '../components/LanguageSwitcher';
import { MENU_CATEGORIES, getTodayISO } from '../data/seedData';
import { formatMoney } from '../data/formatters';

export default function ClientPortalPage({
  state,
  language,
  onChangeLanguage,
  t,
  onPlaceClientOrder,
  onClientBookTable,
  onRequestBill
}) {
  const [activeTab, setActiveTab] = useState('menu'); // 'menu' | 'book'
  const [catFilter, setCatFilter] = useState('ALL');
  const [cart, setCart] = useState([]);
  const [guestName, setGuestName] = useState('');
  const [guestPhone, setGuestPhone] = useState('');
  const [selectedTableId, setSelectedTableId] = useState((state.hallTables || [])[0]?.id || '');

  // Table booking state
  const [bookDate, setBookDate] = useState(getTodayISO());
  const [bookTime, setBookTime] = useState('19:00');
  const [bookGuests, setBookGuests] = useState(4);
  const [bookNote, setBookNote] = useState('');
  const [bookSuccess, setBookSuccess] = useState('');

  const currency = state.settings.currency;
  const allMenuItems = state.menuItems || [];
  const menuItems = allMenuItems.filter((m) => m.available);
  const tables = state.hallTables || [];

  const filteredMenu = useMemo(() => {
    return menuItems.filter((m) => catFilter === 'ALL' || m.category === catFilter);
  }, [menuItems, catFilter]);

  const updateCart = (itemId, delta) => {
    setCart((prev) => {
      const existing = prev.find((c) => c.menuItemId === itemId);
      if (!existing && delta > 0) return [...prev, { menuItemId: itemId, qty: delta }];
      return prev
        .map((c) => (c.menuItemId === itemId ? { ...c, qty: c.qty + delta } : c))
        .filter((c) => c.qty > 0);
    });
  };

  const cartTotal = useMemo(() => {
    return cart.reduce((sum, c) => {
      const dish = menuItems.find((m) => m.id === c.menuItemId);
      return sum + (dish ? Number(dish.price) * Number(c.qty) : 0);
    }, 0);
  }, [cart, menuItems]);

  const selectedTable = tables.find((tb) => tb.id === selectedTableId) || tables[0];
  const selectedTableCurrentBill = useMemo(() => {
    if (!selectedTable) return 0;
    return (selectedTable.orderItems || []).reduce((sum, item) => {
      const dish = allMenuItems.find((m) => m.id === item.menuItemId);
      return sum + (dish ? Number(dish.price) * Number(item.qty || 1) : 0);
    }, 0);
  }, [selectedTable, allMenuItems]);

  const categoryLabels = t('menu.categories') || {};
  const zoneLabels = t('hall.zones') || {};
  const statusLabels = t('hall.statuses') || {};

  const handleSubmitOrder = (e) => {
    e.preventDefault();
    if (cart.length === 0) return;
    onPlaceClientOrder({
      items: cart,
      guestName: guestName.trim() || 'Mehmon',
      locationId: selectedTableId,
      grandTotal: cartTotal
    });
    setCart([]);
    setBookSuccess(t('clientPortal.orderSuccess'));
    setTimeout(() => setBookSuccess(''), 4000);
  };

  const handleRequestBillClick = () => {
    const amountToRequest = selectedTableCurrentBill > 0 ? selectedTableCurrentBill : cartTotal;
    onRequestBill({
      tableId: selectedTable?.id || '',
      tableNumber: selectedTable?.number || 'Table #1',
      guestName: guestName.trim() || 'Mehmon',
      amount: amountToRequest
    });
    setBookSuccess(t('clientPortal.billSuccess'));
    setTimeout(() => setBookSuccess(''), 5000);
  };

  const handleSubmitBooking = (e) => {
    e.preventDefault();
    onClientBookTable({
      guestName: guestName.trim() || 'Mehmon',
      guestPhone: guestPhone.trim() || '+998 90 000 00 00',
      tableId: selectedTableId,
      date: bookDate,
      time: bookTime,
      guests: Number(bookGuests) || 2,
      notes: bookNote.trim()
    });
    setBookNote('');
    setBookSuccess(t('clientPortal.bookSuccess'));
    setTimeout(() => setBookSuccess(''), 4000);
  };

  return (
    <div style={{ minHeight: '100vh', backgroundColor: 'var(--bg-app)', paddingBottom: 48 }}>
      {/* Client Header — NO Admin Panel button */}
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
            <div className="brand-title">{state.settings.restaurantName}</div>
            <div className="brand-caption">{state.settings.restaurantTagline}</div>
          </div>
        </div>

        <div className="topbar-actions">
          <LanguageSwitcher value={language} onChange={onChangeLanguage} />
        </div>
      </header>

      <main className="content-container page-stack">
        {/* Welcome Hero */}
        <section className="dashboard-hero-banner" style={{ minHeight: 150 }}>
          <img src="/images/janona-interior.jpg" alt="" className="dashboard-hero-photo" />
          <div className="dashboard-hero-scrim" />
          <div className="dashboard-hero-copy">
            <h1 className="dashboard-hero-title">
              {state.settings.restaurantName} — <span style={{ color: 'var(--gold-light)' }}>{t('nav.clientScreen')}</span>
            </h1>
            <p className="dashboard-hero-sub" style={{ borderBottom: 'none' }}>
              {t('clientPortal.subtitle')}
            </p>
          </div>
          <div className="filter-pills" style={{ position: 'relative', zIndex: 2 }}>
            <button
              type="button"
              className={`luxury-filter-pill ${activeTab === 'menu' ? 'active' : ''}`}
              onClick={() => setActiveTab('menu')}
            >
              <Icon name="utensils" size={14} />
              <span>{t('nav.menu')}</span>
            </button>
            <button
              type="button"
              className={`luxury-filter-pill ${activeTab === 'book' ? 'active' : ''}`}
              onClick={() => setActiveTab('book')}
            >
              <Icon name="hall" size={14} />
              <span>{t('nav.hall')}</span>
            </button>
          </div>
        </section>

        {bookSuccess && (
          <div className="auth-alert success" role="status">
            <Icon name="check" size={18} />
            <span>{bookSuccess}</span>
          </div>
        )}

        {activeTab === 'menu' ? (
          <div className="menu-pos-layout">
            <div className="menu-pos-main">
              <div className="filter-pills">
                {['ALL', ...MENU_CATEGORIES].map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    className={`luxury-filter-pill ${catFilter === cat ? 'active' : ''}`}
                    onClick={() => setCatFilter(cat)}
                  >
                    {cat === 'ALL' ? t('menu.allCategories') : categoryLabels[cat] || cat}
                  </button>
                ))}
              </div>

              <div className="menu-pos-grid">
                {filteredMenu.map((item) => {
                  const qty = cart.find((c) => c.menuItemId === item.id)?.qty || 0;
                  return (
                    <article key={item.id} className="menu-pos-card">
                      <div className="menu-pos-photo" style={{ height: 140 }}>
                        {item.imageUrl && <img src={item.imageUrl} alt={item.name} loading="lazy" />}
                      </div>
                      <div className="table-sub-text">{categoryLabels[item.category] || item.category}</div>
                      <h3 style={{ fontSize: '0.96rem', fontWeight: 700 }}>{item.name}</h3>
                      <p className="room-desc" style={{ fontSize: '0.76rem' }}>{item.description}</p>
                      <div className="menu-pos-controls" style={{ justifyContent: 'space-between' }}>
                        <strong className="tabular-nums" style={{ color: 'var(--gold-light)' }}>
                          {formatMoney(item.price, currency, true)}
                        </strong>
                        <div className="qty-stepper tabular-nums">
                          <button type="button" className="qty-step-btn" onClick={() => updateCart(item.id, -1)} disabled={qty === 0}>-</button>
                          <span style={{ fontSize: '0.82rem', fontWeight: 700 }}>{qty}</span>
                          <button type="button" className="qty-step-btn" onClick={() => updateCart(item.id, 1)}>+</button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>

            <aside className="order-summary-panel">
              <h3 className="panel-title">{t('menu.orderSummary')}</h3>

              {selectedTable?.imageUrl && (
                <div style={{ borderRadius: 'var(--radius-md)', overflow: 'hidden', height: 110, position: 'relative' }}>
                  <img
                    src={selectedTable.imageUrl}
                    alt={selectedTable.number}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                  <span className="room-number-tag">{selectedTable.number} · {selectedTable.zone}</span>
                </div>
              )}

              <form onSubmit={handleSubmitOrder} className="auth-form">
                <div className="form-field">
                  <label className="form-label">{t('clientPortal.yourName')}</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder={t('clientPortal.namePh')}
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                  />
                </div>
                <div className="form-field">
                  <label className="form-label">{t('menu.selectTable')}</label>
                  <select
                    className="form-control"
                    value={selectedTableId}
                    onChange={(e) => setSelectedTableId(e.target.value)}
                  >
                    {tables.map((tb) => (
                      <option key={tb.id} value={tb.id}>
                        {tb.number} ({tb.zone})
                      </option>
                    ))}
                  </select>
                </div>

                {selectedTableCurrentBill > 0 && (
                  <div className="order-total-row tabular-nums" style={{ fontSize: '0.84rem' }}>
                    <span>{t('clientPortal.currentTableBill')}:</span>
                    <strong style={{ color: 'var(--gold-light)' }}>{formatMoney(selectedTableCurrentBill, currency)}</strong>
                  </div>
                )}

                <div className="pos-amount-banner tabular-nums">
                  <span>{t('menu.grandTotal')}</span>
                  <span style={{ color: 'var(--gold-light)' }}>{formatMoney(cartTotal, currency)}</span>
                </div>

                <button
                  type="submit"
                  className="btn btn-gold-gradient"
                  style={{ width: '100%', padding: '12px' }}
                  disabled={cart.length === 0}
                >
                  {t('menu.placeOrderBtn')}
                </button>

                <button
                  type="button"
                  className="btn btn-secondary"
                  style={{ width: '100%', padding: '11px', borderColor: 'var(--border-gold)' }}
                  onClick={handleRequestBillClick}
                >
                  <Icon name="coins" size={16} />
                  <span>{t('clientPortal.requestBillBtn')}</span>
                </button>
              </form>
            </aside>
          </div>
        ) : (
          <div className="settings-grid">
            <div className="rooms-grid">
              {tables.map((tb) => (
                <article
                  key={tb.id}
                  className={`room-card ${selectedTableId === tb.id ? 'is-available' : ''}`}
                  style={{ cursor: 'pointer' }}
                  onClick={() => setSelectedTableId(tb.id)}
                >
                  <div className="room-visual" style={{ height: 175 }}>
                    <img src={tb.imageUrl || '/images/hall/table-modern-1.jpg'} alt={tb.number} />
                    <span className="room-number-tag">{zoneLabels[tb.zone] || tb.zone}</span>
                    <span className={`badge room-status-float ${tb.status === 'Available' ? 'badge-success' : 'badge-warning'}`}>
                      {statusLabels[tb.status] || tb.status}
                    </span>
                  </div>
                  <div className="room-body" style={{ padding: 14 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <strong className="room-title" style={{ fontSize: '1.2rem' }}>{tb.number}</strong>
                      <span className="table-sub-text">{tb.capacity} {t('rooms.guestsUnit')}</span>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            <div className="panel" style={{ height: 'fit-content' }}>
              <div className="panel-header">
                <h2 className="panel-title">{t('clientPortal.bookTableTitle')}</h2>
              </div>
              <div className="panel-body">
                <form onSubmit={handleSubmitBooking} className="auth-form">
                  <div className="form-field">
                    <label className="form-label">{t('clientPortal.yourName')} *</label>
                    <input
                      type="text"
                      className="form-control"
                      required
                      value={guestName}
                      onChange={(e) => setGuestName(e.target.value)}
                      placeholder={t('clientPortal.namePh')}
                    />
                  </div>
                  <div className="form-field">
                    <label className="form-label">{t('auth.phone')} *</label>
                    <input
                      type="tel"
                      className="form-control"
                      required
                      value={guestPhone}
                      onChange={(e) => setGuestPhone(e.target.value)}
                      placeholder="+998 90 123 45 67"
                    />
                  </div>
                  <div className="form-grid-3">
                    <div className="form-field">
                      <label className="form-label">{t('common.date')}</label>
                      <input type="date" className="form-control" value={bookDate} onChange={(e) => setBookDate(e.target.value)} />
                    </div>
                    <div className="form-field">
                      <label className="form-label">{t('clientPortal.timeLabel')}</label>
                      <input type="time" className="form-control" value={bookTime} onChange={(e) => setBookTime(e.target.value)} />
                    </div>
                    <div className="form-field">
                      <label className="form-label">{t('common.guests')}</label>
                      <input type="number" min="1" max="20" className="form-control" value={bookGuests} onChange={(e) => setBookGuests(e.target.value)} />
                    </div>
                  </div>
                  <div className="form-field">
                    <label className="form-label">{t('common.notes')}</label>
                    <textarea className="form-control" value={bookNote} onChange={(e) => setBookNote(e.target.value)} />
                  </div>
                  <button type="submit" className="btn btn-gold-gradient" style={{ width: '100%', padding: '12px' }}>
                    {t('rooms.reserveBtn')}
                  </button>
                </form>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
