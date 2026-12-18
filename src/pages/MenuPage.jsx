import React, { useMemo, useState } from 'react';
import Icon from '../components/Icon';
import Modal from '../components/Modal';
import ConfirmDialog from '../components/ConfirmDialog';
import { MEMBERSHIP_LEVELS, MENU_CATEGORIES } from '../data/seedData';
import { formatMoney } from '../data/formatters';

const EMPTY_DISH = {
  name: '',
  category: MENU_CATEGORIES[0],
  price: 250000,
  prepTime: 15,
  available: true,
  isChefSpecial: false,
  imageUrl: '',
  description: ''
};

const PROMO_CODES = {
  JANONA10: 10,
  VIP15: 15,
  GOLD20: 20
};

const ORDER_BADGE = {
  'Dine In': 'badge-success',
  'Take Away': 'badge-danger',
  'VIP Room': 'badge-gold',
  Table: 'badge-info',
  Draft: 'badge-warning'
};

function DishFallbackArt({ name }) {
  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'grid',
        placeItems: 'center',
        color: 'var(--gold-primary)',
        padding: 12,
        textAlign: 'center'
      }}
    >
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
        <Icon name="utensils" size={26} />
        <span className="serif-title" style={{ fontSize: '0.95rem', color: 'var(--text-secondary)' }}>
          {name}
        </span>
      </div>
    </div>
  );
}

export default function MenuPage({
  state,
  t,
  onNavigate,
  onSaveMenuItem,
  onDeleteMenuItem,
  onToggleMenuAvailability,
  onPlaceMenuOrder,
  onSaveDraftOrder
}) {
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('ALL');
  const [onlyChef, setOnlyChef] = useState(false);
  const [recentFilter, setRecentFilter] = useState('ALL');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [form, setForm] = useState(EMPTY_DISH);
  const [errors, setErrors] = useState({});
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [brokenImages, setBrokenImages] = useState({});

  // POS Order Terminal State
  const [cart, setCart] = useState([
    { menuItemId: 'menu-1', qty: 1, note: '' },
    { menuItemId: 'menu-3', qty: 1, note: 'Medium rare' }
  ]);
  const [editingNoteId, setEditingNoteId] = useState(null);
  const [selectedCustomerId, setSelectedCustomerId] = useState('');
  const [waiterName, setWaiterName] = useState(
    `${state.settings.adminFirstName || 'Jasur'} ${state.settings.adminLastName || 'Karimov'}`
  );
  const [tableOrRoomId, setTableOrRoomId] = useState((state.hallTables || [])[0]?.id || '');
  const orderTypes = t('menu.orderTypes') || ['Dine In', 'Take Away', 'VIP Room', 'Table'];
  const [orderTypeIdx, setOrderTypeIdx] = useState(0);
  const [promoInput, setPromoInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useState(null);
  const [promoMsg, setPromoMsg] = useState('');
  const [receiptMode, setReceiptMode] = useState(null); // 'print' | 'invoice' | null

  const currency = state.settings.currency;
  const menuItems = state.menuItems || [];
  const tables = state.hallTables || [];
  const posOrders = state.posOrders || [];
  const categoryLabels = t('menu.categories') || {};

  const currentOrderNumber = `#${56998 + posOrders.length}`;

  const filteredRecentOrders = useMemo(() => {
    return posOrders
      .filter((ord) => recentFilter === 'ALL' || ord.orderType === recentFilter)
      .slice(0, 4);
  }, [posOrders, recentFilter]);

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return menuItems.filter((item) => {
      const matchesCat = catFilter === 'ALL' || item.category === catFilter;
      const matchesChef = !onlyChef || Boolean(item.isChefSpecial);
      const matchesQuery =
        !q ||
        item.name.toLowerCase().includes(q) ||
        (item.description || '').toLowerCase().includes(q);
      return matchesCat && matchesChef && matchesQuery;
    });
  }, [menuItems, search, catFilter, onlyChef]);

  const openCreateModal = () => {
    setEditingItem(null);
    setForm(EMPTY_DISH);
    setErrors({});
    setModalOpen(true);
  };

  const openEditModal = (item) => {
    setEditingItem(item);
    setForm({
      name: item.name,
      category: item.category,
      price: item.price,
      prepTime: item.prepTime || 15,
      available: item.available !== false,
      isChefSpecial: Boolean(item.isChefSpecial),
      imageUrl: item.imageUrl || '',
      description: item.description || ''
    });
    setErrors({});
    setModalOpen(true);
  };

  const handlePhotoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setForm((prev) => ({ ...prev, imageUrl: String(reader.result || '') }));
    };
    reader.readAsDataURL(file);
  };

  const validate = () => {
    const next = {};
    if (!form.name.trim()) next.name = t('common.required');
    if (form.price === '' || Number(form.price) < 0) next.price = t('common.required');
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    onSaveMenuItem({
      id: editingItem?.id || null,
      ...form,
      name: form.name.trim(),
      price: Number(form.price),
      prepTime: Number(form.prepTime) || 15,
      imageUrl: form.imageUrl.trim(),
      description: form.description.trim()
    });
    setModalOpen(false);
  };

  const updateCartQty = (itemId, delta) => {
    setCart((prev) => {
      const existing = prev.find((c) => c.menuItemId === itemId);
      if (!existing && delta > 0) {
        return [...prev, { menuItemId: itemId, qty: delta, note: '' }];
      }
      return prev
        .map((c) => (c.menuItemId === itemId ? { ...c, qty: c.qty + delta } : c))
        .filter((c) => c.qty > 0);
    });
  };

  const updateCartNote = (itemId, note) => {
    setCart((prev) => prev.map((c) => (c.menuItemId === itemId ? { ...c, note } : c)));
  };

  const cartDetails = useMemo(() => {
    return cart
      .map((c) => {
        const dish = menuItems.find((m) => m.id === c.menuItemId);
        if (!dish) return null;
        return {
          ...c,
          dish,
          lineTotal: Number(dish.price) * Number(c.qty)
        };
      })
      .filter(Boolean);
  }, [cart, menuItems]);

  const selectedCustomer = state.customers.find((c) => c.id === selectedCustomerId) || null;
  const vipDiscountPct = selectedCustomer
    ? MEMBERSHIP_LEVELS[selectedCustomer.membershipLevel]?.discount || 0
    : 0;
  const totalDiscountPct = Math.max(vipDiscountPct, appliedPromo?.pct || 0);

  const subtotal = cartDetails.reduce((s, row) => s + row.lineTotal, 0);
  const serviceTax = Math.round(subtotal * 0.1);
  const discountAmount = Math.round(subtotal * (totalDiscountPct / 100));
  const grandTotal = Math.max(0, subtotal + serviceTax - discountAmount);

  const handleApplyPromo = () => {
    const code = promoInput.trim().toUpperCase();
    if (!code) {
      setAppliedPromo(null);
      setPromoMsg('');
      return;
    }
    if (PROMO_CODES[code]) {
      setAppliedPromo({ code, pct: PROMO_CODES[code] });
      setPromoMsg(`${code} (-${PROMO_CODES[code]}%)`);
    } else {
      setAppliedPromo(null);
      setPromoMsg('Invalid code (try JANONA10 or VIP15)');
    }
  };

  const handlePlaceOrder = () => {
    if (cartDetails.length === 0) return;
    onPlaceMenuOrder({
      orderNumber: currentOrderNumber,
      items: cartDetails.map((d) => ({ menuItemId: d.menuItemId, qty: d.qty })),
      customerId: selectedCustomerId,
      guestName: selectedCustomer?.fullName || 'Walk-in Guest',
      locationId: tableOrRoomId,
      orderType: orderTypes[orderTypeIdx] || 'Dine In',
      grandTotal
    });
    setCart([]);
    setAppliedPromo(null);
    setPromoInput('');
    setPromoMsg('');
  };

  const handleSaveDraft = () => {
    if (cartDetails.length === 0) return;
    onSaveDraftOrder({
      orderNumber: currentOrderNumber,
      guestName: selectedCustomer?.fullName || 'Draft Guest',
      orderType: 'Draft',
      location: tables.find((tb) => tb.id === tableOrRoomId)?.number || 'Counter',
      total: grandTotal
    });
    setCart([]);
  };

  const nowTimeLabel = new Date().toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit'
  });

  return (
    <div className="menu-pos-layout">
      {/* Left Main POS Area */}
      <div className="menu-pos-main">
        {/* Recent Orders Strip */}
        <section style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div className="menu-pos-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
              <span style={{ color: 'var(--gold-light)', display: 'grid', placeItems: 'center' }}>
                <Icon name="clock" size={18} />
              </span>
              <h2 className="panel-title" style={{ fontSize: '1.22rem' }}>{t('menu.recentOrders')}</h2>
              <div className="filter-pills">
                {['ALL', 'Dine In', 'Take Away', 'VIP Room', 'Table'].map((rf) => (
                  <button
                    key={rf}
                    type="button"
                    className={`luxury-filter-pill ${recentFilter === rf ? 'active' : ''}`}
                    style={{ padding: '5px 11px', fontSize: '0.75rem' }}
                    onClick={() => setRecentFilter(rf)}
                  >
                    {rf === 'ALL' ? t('menu.allOrders') : rf}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="pos-recent-strip">
            {filteredRecentOrders.map((ord) => (
              <div key={ord.id} className="pos-recent-card">
                <div className="pos-recent-top">
                  <div>
                    <div className="table-sub-text tabular-nums">{ord.orderNumber}</div>
                    <div style={{ fontWeight: 700, fontSize: '0.88rem' }}>{ord.guestName}</div>
                  </div>
                  <span className={`badge ${ORDER_BADGE[ord.orderType] || 'badge-neutral'}`} style={{ fontSize: '0.68rem' }}>
                    {ord.orderType}
                  </span>
                </div>
                <div className="table-sub-text tabular-nums">
                  {ord.time} · {ord.location}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <div className="pos-recent-progress">
                    <div className="pos-recent-progress-fill" style={{ width: `${ord.progress || 70}%` }} />
                  </div>
                  <span className="table-sub-text tabular-nums" style={{ fontSize: '0.72rem' }}>
                    {formatMoney(ord.total, currency, true)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Menu Categories Header + Strip */}
        <section style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div className="menu-pos-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
              <span style={{ color: 'var(--gold-light)', display: 'grid', placeItems: 'center' }}>
                <Icon name="utensils" size={18} />
              </span>
              <h2 className="panel-title" style={{ fontSize: '1.22rem' }}>{t('menu.menuCategories')}</h2>
              <button
                type="button"
                className={`filter-pill ${onlyChef ? 'active' : ''}`}
                style={{ padding: '4px 10px', fontSize: '0.74rem' }}
                onClick={() => setOnlyChef((prev) => !prev)}
              >
                {t('menu.chefSpecial')}
              </button>
            </div>

            <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
              <div className="search-box" style={{ minWidth: 190, maxWidth: 230 }}>
                <span className="input-icon-left">
                  <Icon name="search" size={14} />
                </span>
                <input
                  type="text"
                  className="form-control with-icon-left"
                  style={{ paddingTop: 7, paddingBottom: 7, fontSize: '0.82rem' }}
                  placeholder={t('menu.searchPh')}
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
              <button type="button" className="btn btn-gold-gradient btn-sm" onClick={openCreateModal}>
                <Icon name="plus" size={14} />
                <span>{t('menu.addBtn')}</span>
              </button>
            </div>
          </div>

          <div className="pos-cat-strip">
            {['ALL', ...MENU_CATEGORIES].map((cat) => {
              const count =
                cat === 'ALL'
                  ? menuItems.length
                  : menuItems.filter((m) => m.category === cat).length;
              return (
                <button
                  key={cat}
                  type="button"
                  className={`pos-cat-card ${catFilter === cat ? 'active' : ''}`}
                  onClick={() => setCatFilter(cat)}
                >
                  <span className="pos-cat-icon">
                    <Icon name={cat === 'ALL' ? 'star' : 'utensils'} size={15} />
                  </span>
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: '0.8rem', fontWeight: 700, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {cat === 'ALL' ? t('menu.allCategories') : categoryLabels[cat] || cat}
                    </div>
                    <div style={{ fontSize: '0.7rem', opacity: 0.78 }} className="tabular-nums">
                      {count} {t('menu.itemsUnit')}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* POS Dish Cards Grid */}
        <section className="menu-pos-grid">
          {filteredItems.map((item) => {
            const hasValidImage = item.imageUrl && !brokenImages[item.id];
            const inCartQty = cart.find((c) => c.menuItemId === item.id)?.qty || 0;

            return (
              <article key={item.id} className="menu-pos-card">
                <div className="menu-pos-photo" style={{ height: 132 }}>
                  {hasValidImage ? (
                    <img
                      src={item.imageUrl}
                      alt={item.name}
                      loading="lazy"
                      onError={() => setBrokenImages((prev) => ({ ...prev, [item.id]: true }))}
                    />
                  ) : (
                    <DishFallbackArt name={item.name} />
                  )}

                  {item.isChefSpecial && (
                    <span
                      className="badge badge-gold"
                      style={{ position: 'absolute', top: 8, left: 8, backdropFilter: 'blur(6px)', fontSize: '0.67rem' }}
                    >
                      {t('menu.chefSpecial')}
                    </span>
                  )}

                  <div className="menu-pos-card-actions">
                    <button
                      type="button"
                      className="btn-icon"
                      style={{ width: 26, height: 26 }}
                      title={t('common.edit')}
                      onClick={() => openEditModal(item)}
                    >
                      <Icon name="edit" size={12} />
                    </button>
                    <button
                      type="button"
                      className="btn-icon danger"
                      style={{ width: 26, height: 26 }}
                      title={t('common.delete')}
                      onClick={() => setDeleteTarget(item)}
                    >
                      <Icon name="trash" size={12} />
                    </button>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6 }}>
                  <span className="table-sub-text">{categoryLabels[item.category] || item.category}</span>
                  <button
                    type="button"
                    className={`badge ${item.available ? 'badge-success' : 'badge-danger'}`}
                    style={{ cursor: 'pointer', fontSize: '0.66rem', padding: '2px 7px' }}
                    onClick={() => onToggleMenuAvailability(item.id)}
                  >
                    {item.available ? t('menu.available') : t('menu.soldOut')}
                  </button>
                </div>

                <h3 style={{ fontSize: '0.94rem', fontWeight: 700, lineHeight: 1.25 }}>{item.name}</h3>

                <div className="menu-pos-controls" style={{ justifyContent: 'space-between' }}>
                  <div className="tabular-nums" style={{ fontSize: '0.9rem', color: 'var(--gold-light)', fontWeight: 700 }}>
                    {formatMoney(item.price, currency, true)}
                  </div>

                  <div className="qty-stepper tabular-nums">
                    <button
                      type="button"
                      className="qty-step-btn"
                      onClick={() => updateCartQty(item.id, -1)}
                      disabled={!item.available || inCartQty === 0}
                    >
                      -
                    </button>
                    <span style={{ fontSize: '0.82rem', fontWeight: 700 }}>{inCartQty}</span>
                    <button
                      type="button"
                      className="qty-step-btn"
                      onClick={() => updateCartQty(item.id, 1)}
                      disabled={!item.available}
                    >
                      +
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </section>
      </div>

      {/* Right Sticky Order Terminal (#56998) */}
      <aside className="order-summary-panel">
        <div className="pos-order-head">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ color: 'var(--gold-light)', display: 'grid', placeItems: 'center' }}>
              <Icon name="reservations" size={17} />
            </span>
            <strong className="tabular-nums" style={{ fontSize: '0.98rem' }}>
              {t('menu.orderSummary')} {currentOrderNumber}
            </strong>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span className="table-sub-text tabular-nums">{nowTimeLabel}</span>
            <button
              type="button"
              className="btn-icon"
              style={{ width: 28, height: 28 }}
              onClick={() => setReceiptMode('invoice')}
              title={t('menu.invoiceBtn')}
            >
              <Icon name="eye" size={14} />
            </button>
          </div>
        </div>

        {/* 4 Order Type Pills */}
        <div className="pos-type-tabs">
          {orderTypes.slice(0, 4).map((ot, idx) => (
            <button
              key={ot}
              type="button"
              className={`pos-type-pill ${orderTypeIdx === idx ? 'active' : ''}`}
              onClick={() => setOrderTypeIdx(idx)}
            >
              {ot}
            </button>
          ))}
        </div>

        {/* Waiter + Customer + Table */}
        <div className="form-grid-2">
          <div className="form-field">
            <label className="form-label">{t('menu.waiterLabel')}</label>
            <select
              className="form-control"
              style={{ padding: '7px 10px', fontSize: '0.8rem' }}
              value={waiterName}
              onChange={(e) => setWaiterName(e.target.value)}
            >
              {state.users.map((u) => (
                <option key={u.id} value={`${u.firstName} ${u.lastName}`}>
                  {u.firstName} {u.lastName}
                </option>
              ))}
            </select>
          </div>
          <div className="form-field">
            <label className="form-label">{t('menu.selectTable')}</label>
            <select
              className="form-control"
              style={{ padding: '7px 10px', fontSize: '0.8rem' }}
              value={tableOrRoomId}
              onChange={(e) => setTableOrRoomId(e.target.value)}
            >
              {tables.map((tb) => (
                <option key={tb.id} value={tb.id}>{tb.number}</option>
              ))}
              {state.rooms.map((rm) => (
                <option key={rm.id} value={rm.id}>{rm.roomNumber} · {rm.name}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="form-field">
          <select
            className="form-control"
            style={{ padding: '8px 10px', fontSize: '0.82rem' }}
            value={selectedCustomerId}
            onChange={(e) => setSelectedCustomerId(e.target.value)}
          >
            <option value="">{t('menu.customerName')}</option>
            {state.customers.map((c) => (
              <option key={c.id} value={c.id}>
                {c.fullName} ({c.membershipLevel} · -{MEMBERSHIP_LEVELS[c.membershipLevel]?.discount || 0}%)
              </option>
            ))}
          </select>
        </div>

        {/* Ordered Menus */}
        <div>
          <div className="form-label" style={{ marginBottom: 8 }}>
            <span>{t('menu.orderItems')}</span>
            <span className="table-sub-text tabular-nums">
              {t('menu.totalMenus')}: {cartDetails.reduce((s, d) => s + d.qty, 0)}
            </span>
          </div>

          <div className="order-items-list">
            {cartDetails.length === 0 ? (
              <p className="table-sub-text" style={{ padding: '14px 0', textAlign: 'center' }}>
                {t('menu.emptyCart')}
              </p>
            ) : (
              cartDetails.map((row) => (
                <div key={row.menuItemId} className="pos-ordered-card">
                  <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
                    {row.dish.imageUrl && !brokenImages[row.menuItemId] ? (
                      <img src={row.dish.imageUrl} alt={row.dish.name} className="order-item-thumb" />
                    ) : (
                      <div className="order-item-thumb" style={{ display: 'grid', placeItems: 'center', background: 'var(--bg-surface)', color: 'var(--gold-primary)' }}>
                        <Icon name="utensils" size={16} />
                      </div>
                    )}

                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: '0.83rem', fontWeight: 700, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {row.dish.name}
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 4 }}>
                        <div className="qty-stepper tabular-nums" style={{ minWidth: 68 }}>
                          <button type="button" className="qty-step-btn" onClick={() => updateCartQty(row.menuItemId, -1)}>-</button>
                          <span style={{ fontSize: '0.76rem', fontWeight: 700 }}>{row.qty}</span>
                          <button type="button" className="qty-step-btn" onClick={() => updateCartQty(row.menuItemId, 1)}>+</button>
                        </div>
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          style={{ padding: '3px 8px', fontSize: '0.7rem' }}
                          onClick={() =>
                            setEditingNoteId(editingNoteId === row.menuItemId ? null : row.menuItemId)
                          }
                        >
                          {row.note ? row.note : t('menu.addNote')}
                        </button>
                      </div>
                    </div>

                    <button
                      type="button"
                      className="btn-icon danger"
                      style={{ width: 24, height: 24 }}
                      onClick={() => updateCartQty(row.menuItemId, -row.qty)}
                      aria-label="Remove item"
                    >
                      <Icon name="close" size={12} />
                    </button>
                  </div>

                  {editingNoteId === row.menuItemId && (
                    <input
                      type="text"
                      className="form-control"
                      style={{ padding: '5px 8px', fontSize: '0.75rem' }}
                      placeholder="e.g. No onions, extra sauce..."
                      value={row.note}
                      onChange={(e) => updateCartNote(row.menuItemId, e.target.value)}
                    />
                  )}

                  <div className="pos-ordered-meta tabular-nums">
                    <div>
                      <div className="table-sub-text">{t('menu.itemRate')}</div>
                      <strong>{formatMoney(row.dish.price, currency, true)}</strong>
                    </div>
                    <div>
                      <div className="table-sub-text">{t('menu.qtyCol')}</div>
                      <strong>×{row.qty}</strong>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div className="table-sub-text">Total</div>
                      <strong style={{ color: 'var(--gold-light)' }}>{formatMoney(row.lineTotal, currency, true)}</strong>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Payment Summary */}
        <div className="order-totals-box tabular-nums">
          <div className="order-total-row">
            <span>{t('menu.subtotal')}</span>
            <span>{formatMoney(subtotal, currency)}</span>
          </div>
          <div className="order-total-row">
            <span>{t('menu.serviceTax')}</span>
            <span>{formatMoney(serviceTax, currency)}</span>
          </div>
          <div className="order-total-row">
            <span>
              {t('menu.discount')} {totalDiscountPct > 0 ? `(-${totalDiscountPct}%)` : ''}
            </span>
            <span style={{ color: discountAmount > 0 ? 'var(--status-success)' : undefined }}>
              -{formatMoney(discountAmount, currency)}
            </span>
          </div>
        </div>

        <div className="pos-amount-banner tabular-nums">
          <span>{t('menu.grandTotal')}</span>
          <span style={{ color: 'var(--gold-light)' }}>{formatMoney(grandTotal, currency)}</span>
        </div>

        <div style={{ display: 'flex', gap: 6 }}>
          <input
            type="text"
            className="form-control"
            style={{ padding: '7px 10px', fontSize: '0.78rem' }}
            placeholder={t('menu.promoPh')}
            value={promoInput}
            onChange={(e) => setPromoInput(e.target.value)}
          />
          <button type="button" className="btn btn-secondary btn-sm" onClick={handleApplyPromo}>
            {t('menu.applyBtn')}
          </button>
        </div>
        {promoMsg && <div className="table-sub-text" style={{ color: 'var(--gold-primary)' }}>{promoMsg}</div>}

        <button
          type="button"
          className="btn btn-gold-gradient"
          style={{ width: '100%', padding: '11px' }}
          disabled={cartDetails.length === 0}
          onClick={handlePlaceOrder}
        >
          <span>{t('menu.placeOrderBtn')}</span>
          <Icon name="arrowRight" size={15} />
        </button>

        {/* 6 Footer Action Buttons */}
        <div className="pos-footer-grid">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            disabled={cartDetails.length === 0}
            onClick={() => setReceiptMode('print')}
          >
            {t('menu.printBtn')}
          </button>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            disabled={cartDetails.length === 0}
            onClick={() => setReceiptMode('invoice')}
          >
            {t('menu.invoiceBtn')}
          </button>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            disabled={cartDetails.length === 0}
            onClick={handleSaveDraft}
          >
            {t('menu.draftBtn')}
          </button>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => setCart([])}
          >
            {t('common.cancel')}
          </button>
          <button
            type="button"
            className="btn btn-danger btn-sm"
            onClick={() => {
              setCart([]);
              setAppliedPromo(null);
            }}
          >
            {t('menu.voidBtn')}
          </button>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => onNavigate('finance')}
          >
            {t('menu.transactionsBtn')}
          </button>
        </div>
      </aside>

      {/* Print / Invoice Preview Modal */}
      <Modal
        isOpen={Boolean(receiptMode)}
        onClose={() => setReceiptMode(null)}
        title={`${state.settings.restaurantName} — ${receiptMode === 'invoice' ? t('menu.invoiceBtn') : t('menu.printBtn')} ${currentOrderNumber}`}
        size="compact"
        footer={
          <>
            <button type="button" className="btn btn-secondary" onClick={() => setReceiptMode(null)}>
              {t('common.close')}
            </button>
            <button
              type="button"
              className="btn btn-gold-gradient"
              onClick={() => window.print()}
            >
              {t('menu.printBtn')}
            </button>
          </>
        }
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: '0.84rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span className="table-sub-text">{t('menu.waiterLabel')}:</span>
            <strong>{waiterName}</strong>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span className="table-sub-text">{t('menu.customerName')}:</span>
            <strong>{selectedCustomer?.fullName || 'Walk-in Guest'}</strong>
          </div>
          <hr style={{ borderColor: 'var(--border-subtle)', width: '100%' }} />
          {cartDetails.map((row) => (
            <div key={row.menuItemId} style={{ display: 'flex', justifyContent: 'space-between' }} className="tabular-nums">
              <span>{row.qty}× {row.dish.name}</span>
              <strong>{formatMoney(row.lineTotal, currency)}</strong>
            </div>
          ))}
          <hr style={{ borderColor: 'var(--border-subtle)', width: '100%' }} />
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1rem', fontWeight: 700 }} className="tabular-nums">
            <span>{t('menu.grandTotal')}</span>
            <span style={{ color: 'var(--gold-light)' }}>{formatMoney(grandTotal, currency)}</span>
          </div>
        </div>
      </Modal>

      {/* Add / Edit Dish Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingItem ? t('common.edit') : t('menu.addBtn')}
        footer={
          <>
            <button type="button" className="btn btn-secondary" onClick={() => setModalOpen(false)}>
              {t('common.cancel')}
            </button>
            <button type="submit" form="menu-item-form" className="btn btn-primary">
              {t('common.save')}
            </button>
          </>
        }
      >
        <form id="menu-item-form" onSubmit={handleSubmit} className="auth-form" noValidate>
          <div className="form-field">
            <label className="form-label">Name *</label>
            <input
              type="text"
              className={`form-control ${errors.name ? 'has-error' : ''}`}
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
            {errors.name && <span className="form-error">{errors.name}</span>}
          </div>

          <div className="form-grid-3">
            <div className="form-field">
              <label className="form-label">Category</label>
              <select
                className="form-control"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
              >
                {MENU_CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div className="form-field">
              <label className="form-label">{t('common.amount')} (UZS) *</label>
              <input
                type="number"
                min="0"
                step="10000"
                className={`form-control ${errors.price ? 'has-error' : ''}`}
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
              />
              {errors.price && <span className="form-error">{errors.price}</span>}
            </div>
            <div className="form-field">
              <label className="form-label">Prep ({t('menu.prepTime')})</label>
              <input
                type="number"
                min="1"
                className="form-control"
                value={form.prepTime}
                onChange={(e) => setForm({ ...form, prepTime: e.target.value })}
              />
            </div>
          </div>

          <div className="form-grid-2" style={{ alignItems: 'end' }}>
            <div className="form-field">
              <label className="form-label">Photo URL (Optional)</label>
              <input
                type="text"
                className="form-control"
                placeholder="/images/menu/plov.jpg or https://..."
                value={form.imageUrl}
                onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label className="btn btn-secondary" style={{ cursor: 'pointer', width: '100%' }}>
                <Icon name="upload" size={15} />
                <span>Upload Dish Photo</span>
                <input type="file" accept="image/*" hidden onChange={handlePhotoUpload} />
              </label>
            </div>
          </div>

          <div style={{ display: 'flex', gap: 18 }}>
            <label className="checkbox-label">
              <input
                type="checkbox"
                checked={form.available}
                onChange={(e) => setForm({ ...form, available: e.target.checked })}
              />
              <span>{t('menu.available')}</span>
            </label>
            <label className="checkbox-label">
              <input
                type="checkbox"
                checked={form.isChefSpecial}
                onChange={(e) => setForm({ ...form, isChefSpecial: e.target.checked })}
              />
              <span>{t('menu.chefSpecial')}</span>
            </label>
          </div>

          <div className="form-field">
            <label className="form-label">{t('common.notes')}</label>
            <textarea
              className="form-control"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        title={t('common.confirmDelete')}
        message={deleteTarget ? `${deleteTarget.name}?` : ''}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          onDeleteMenuItem(deleteTarget.id);
          setDeleteTarget(null);
        }}
      />
    </div>
  );
}
