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
  onSaveMenuItem,
  onDeleteMenuItem,
  onToggleMenuAvailability,
  onPlaceMenuOrder
}) {
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('ALL');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [form, setForm] = useState(EMPTY_DISH);
  const [errors, setErrors] = useState({});
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [brokenImages, setBrokenImages] = useState({});

  // POS Cart & Order Summary State
  const [draftQty, setDraftQty] = useState({});
  const [cart, setCart] = useState([
    { menuItemId: 'menu-1', qty: 1 },
    { menuItemId: 'menu-3', qty: 1 }
  ]);
  const [selectedCustomerId, setSelectedCustomerId] = useState('');
  const [guestName, setGuestName] = useState('');
  const [tableOrRoomId, setTableOrRoomId] = useState((state.hallTables || [])[0]?.id || '');
  const orderTypes = t('menu.orderTypes') || ['Dine In', 'VIP Private Room', 'Takeaway'];
  const [orderType, setOrderType] = useState(orderTypes[0]);
  const [promoInput, setPromoInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useState(null);
  const [promoMsg, setPromoMsg] = useState('');

  const currency = state.settings.currency;
  const menuItems = state.menuItems || [];
  const tables = state.hallTables || [];

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return menuItems.filter((item) => {
      const matchesCat = catFilter === 'ALL' || item.category === catFilter;
      const matchesQuery =
        !q ||
        item.name.toLowerCase().includes(q) ||
        (item.description || '').toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [menuItems, search, catFilter]);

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

  // POS Cart Helpers
  const getStepQty = (itemId) => draftQty[itemId] || 1;
  const changeStepQty = (itemId, delta) => {
    setDraftQty((prev) => ({
      ...prev,
      [itemId]: Math.max(1, (prev[itemId] || 1) + delta)
    }));
  };

  const addToCart = (itemId) => {
    const qtyToAdd = getStepQty(itemId);
    setCart((prev) => {
      const existing = prev.find((c) => c.menuItemId === itemId);
      if (existing) {
        return prev.map((c) =>
          c.menuItemId === itemId ? { ...c, qty: c.qty + qtyToAdd } : c
        );
      }
      return [...prev, { menuItemId: itemId, qty: qtyToAdd }];
    });
    setDraftQty((prev) => ({ ...prev, [itemId]: 1 }));
  };

  const updateCartQty = (itemId, delta) => {
    setCart((prev) =>
      prev
        .map((c) => (c.menuItemId === itemId ? { ...c, qty: c.qty + delta } : c))
        .filter((c) => c.qty > 0)
    );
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
      items: cartDetails.map((d) => ({ menuItemId: d.menuItemId, qty: d.qty })),
      customerId: selectedCustomerId,
      guestName: guestName.trim() || selectedCustomer?.fullName || 'Guest',
      locationId: tableOrRoomId,
      orderType,
      grandTotal
    });
    setCart([]);
    setAppliedPromo(null);
    setPromoInput('');
    setPromoMsg('');
  };

  return (
    <div className="menu-pos-layout">
      {/* Left Main POS Catalog */}
      <div className="menu-pos-main">
        <div className="menu-pos-header">
          <div>
            <h2 className="section-heading">{t('menu.heading')}</h2>
            <p className="section-desc">{t('menu.desc')}</p>
          </div>

          <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
            <div className="search-box" style={{ minWidth: 210, maxWidth: 250 }}>
              <span className="input-icon-left">
                <Icon name="search" size={15} />
              </span>
              <input
                type="text"
                className="form-control with-icon-left"
                placeholder={t('menu.searchPh')}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <button type="button" className="btn btn-gold-gradient btn-sm" onClick={openCreateModal}>
              <Icon name="plus" size={15} />
              <span>{t('menu.addBtn')}</span>
            </button>
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div className="filter-pills">
          {['ALL', ...MENU_CATEGORIES].map((cat) => (
            <button
              key={cat}
              type="button"
              className={`luxury-filter-pill ${catFilter === cat ? 'active' : ''}`}
              onClick={() => setCatFilter(cat)}
            >
              {cat === 'ALL' ? t('menu.allCategories') : cat}
            </button>
          ))}
        </div>

        {/* POS Dish Cards Grid */}
        <section className="menu-pos-grid">
          {filteredItems.map((item) => {
            const hasValidImage = item.imageUrl && !brokenImages[item.id];
            const stepQty = getStepQty(item.id);
            const inCartQty = cart.find((c) => c.menuItemId === item.id)?.qty || 0;

            return (
              <article key={item.id} className="menu-pos-card">
                <div className="menu-pos-photo">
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
                      style={{ position: 'absolute', top: 8, left: 8, backdropFilter: 'blur(6px)' }}
                    >
                      {t('menu.chefSpecial')}
                    </span>
                  )}

                  <div className="menu-pos-card-actions">
                    <button
                      type="button"
                      className="btn-icon"
                      style={{ width: 28, height: 28 }}
                      title={t('common.edit')}
                      onClick={() => openEditModal(item)}
                    >
                      <Icon name="edit" size={13} />
                    </button>
                    <button
                      type="button"
                      className="btn-icon danger"
                      style={{ width: 28, height: 28 }}
                      title={t('common.delete')}
                      onClick={() => setDeleteTarget(item)}
                    >
                      <Icon name="trash" size={13} />
                    </button>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6 }}>
                  <span className="badge badge-neutral" style={{ fontSize: '0.68rem' }}>
                    {item.category}
                  </span>
                  <button
                    type="button"
                    className={`badge ${item.available ? 'badge-success' : 'badge-danger'}`}
                    style={{ cursor: 'pointer', fontSize: '0.68rem', padding: '2px 8px' }}
                    onClick={() => onToggleMenuAvailability(item.id)}
                  >
                    {item.available ? t('menu.available') : t('menu.soldOut')}
                  </button>
                </div>

                <div>
                  <h3 style={{ fontSize: '0.96rem', fontWeight: 700, lineHeight: 1.25 }}>{item.name}</h3>
                  <div className="tabular-nums" style={{ fontSize: '0.84rem', color: 'var(--gold-light)', marginTop: 4, fontWeight: 600 }}>
                    {formatMoney(item.price, currency)} <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}>/ {t('menu.perServing')}</span>
                  </div>
                </div>

                <div className="menu-pos-controls">
                  <div className="qty-stepper tabular-nums">
                    <button
                      type="button"
                      className="qty-step-btn"
                      onClick={() => changeStepQty(item.id, -1)}
                      disabled={!item.available}
                    >
                      -
                    </button>
                    <span style={{ fontSize: '0.82rem', fontWeight: 600 }}>{stepQty}</span>
                    <button
                      type="button"
                      className="qty-step-btn"
                      onClick={() => changeStepQty(item.id, 1)}
                      disabled={!item.available}
                    >
                      +
                    </button>
                  </div>

                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    style={{ flex: 1, fontSize: '0.76rem', padding: '7px 8px' }}
                    disabled={!item.available}
                    onClick={() => addToCart(item.id)}
                  >
                    {t('menu.sendToTable')} {inCartQty > 0 ? `(${inCartQty})` : ''}
                  </button>
                </div>
              </article>
            );
          })}
        </section>
      </div>

      {/* Right Sticky Order Summary Panel */}
      <aside className="order-summary-panel">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <h3 className="panel-title" style={{ fontSize: '1.3rem' }}>{t('menu.orderSummary')}</h3>
          <button
            type="button"
            className="btn btn-danger btn-sm"
            disabled={cart.length === 0}
            onClick={() => setCart([])}
          >
            {t('common.clear')}
          </button>
        </div>

        <div className="form-field">
          <label className="form-label">{t('menu.customerName')}</label>
          <select
            className="form-control"
            value={selectedCustomerId}
            onChange={(e) => setSelectedCustomerId(e.target.value)}
          >
            <option value="">Walk-in Guest</option>
            {state.customers.map((c) => (
              <option key={c.id} value={c.id}>
                {c.fullName} ({c.membershipLevel} · -{MEMBERSHIP_LEVELS[c.membershipLevel]?.discount || 0}%)
              </option>
            ))}
          </select>
          {!selectedCustomerId && (
            <input
              type="text"
              className="form-control"
              style={{ marginTop: 6 }}
              placeholder={t('menu.customerName')}
              value={guestName}
              onChange={(e) => setGuestName(e.target.value)}
            />
          )}
        </div>

        <div className="form-grid-2">
          <div className="form-field">
            <label className="form-label">{t('menu.selectTable')}</label>
            <select
              className="form-control"
              value={tableOrRoomId}
              onChange={(e) => setTableOrRoomId(e.target.value)}
            >
              {tables.map((tb) => (
                <option key={tb.id} value={tb.id}>
                  {tb.number} ({tb.zone})
                </option>
              ))}
              {state.rooms.map((rm) => (
                <option key={rm.id} value={rm.id}>
                  {rm.roomNumber} · {rm.name}
                </option>
              ))}
            </select>
          </div>

          <div className="form-field">
            <label className="form-label">{t('menu.orderType')}</label>
            <select
              className="form-control"
              value={orderType}
              onChange={(e) => setOrderType(e.target.value)}
            >
              {orderTypes.map((ot) => (
                <option key={ot} value={ot}>{ot}</option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <div className="form-label" style={{ marginBottom: 8 }}>
            <span>{t('menu.orderItems')} ({cartDetails.reduce((s, d) => s + d.qty, 0)})</span>
          </div>
          <div className="order-items-list">
            {cartDetails.length === 0 ? (
              <p className="table-sub-text" style={{ padding: '12px 0', textAlign: 'center' }}>
                {t('menu.emptyCart')}
              </p>
            ) : (
              cartDetails.map((row) => (
                <div key={row.menuItemId} className="order-item-row">
                  {row.dish.imageUrl && !brokenImages[row.menuItemId] ? (
                    <img src={row.dish.imageUrl} alt={row.dish.name} className="order-item-thumb" />
                  ) : (
                    <div className="order-item-thumb" style={{ display: 'grid', placeItems: 'center', background: 'var(--bg-surface)', color: 'var(--gold-primary)' }}>
                      <Icon name="utensils" size={18} />
                    </div>
                  )}

                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: '0.84rem', fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {row.dish.name}
                    </div>
                    <div className="tabular-nums" style={{ fontSize: '0.76rem', color: 'var(--gold-light)' }}>
                      {formatMoney(row.lineTotal, currency)}
                    </div>
                  </div>

                  <div className="qty-stepper tabular-nums" style={{ minWidth: 72 }}>
                    <button type="button" className="qty-step-btn" onClick={() => updateCartQty(row.menuItemId, -1)}>
                      -
                    </button>
                    <span style={{ fontSize: '0.78rem', fontWeight: 600 }}>{row.qty}</span>
                    <button type="button" className="qty-step-btn" onClick={() => updateCartQty(row.menuItemId, 1)}>
                      +
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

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
          <div className="order-grand-row">
            <span>{t('menu.grandTotal')}</span>
            <span style={{ color: 'var(--gold-light)' }}>{formatMoney(grandTotal, currency)}</span>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 8 }}>
          <input
            type="text"
            className="form-control"
            style={{ padding: '8px 11px', fontSize: '0.8rem' }}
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
          style={{ width: '100%', padding: '12px' }}
          disabled={cartDetails.length === 0}
          onClick={handlePlaceOrder}
        >
          {t('menu.placeOrderBtn')}
        </button>
      </aside>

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
