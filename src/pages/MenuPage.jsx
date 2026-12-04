import React, { useMemo, useState } from 'react';
import Icon from '../components/Icon';
import Modal from '../components/Modal';
import ConfirmDialog from '../components/ConfirmDialog';
import { MENU_CATEGORIES } from '../data/seedData';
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

function DishFallbackArt({ name }) {
  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'grid',
        placeItems: 'center',
        color: 'var(--gold-primary)',
        padding: 16,
        textAlign: 'center'
      }}
    >
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
        <Icon name="utensils" size={32} />
        <span className="serif-title" style={{ fontSize: '1.1rem', color: 'var(--text-secondary)' }}>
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
  onAddDishToTable
}) {
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('ALL');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [form, setForm] = useState(EMPTY_DISH);
  const [errors, setErrors] = useState({});
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [dispatchDish, setDispatchDish] = useState(null);
  const [targetTableId, setTargetTableId] = useState((state.hallTables || [])[0]?.id || '');
  const [brokenImages, setBrokenImages] = useState({});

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

  return (
    <div className="page-stack">
      <div className="section-header-row">
        <div>
          <h2 className="section-heading">{t('menu.heading')}</h2>
          <p className="section-desc">{t('menu.desc')}</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={openCreateModal}>
          <Icon name="plus" size={16} />
          <span>{t('menu.addBtn')}</span>
        </button>
      </div>

      <div className="toolbar">
        <div className="toolbar-left">
          <div className="search-box">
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

          <div className="filter-pills">
            {['ALL', ...MENU_CATEGORIES].map((cat) => (
              <button
                key={cat}
                type="button"
                className={`filter-pill ${catFilter === cat ? 'active' : ''}`}
                onClick={() => setCatFilter(cat)}
              >
                {cat === 'ALL' ? t('menu.allCategories') : cat}
              </button>
            ))}
          </div>
        </div>
      </div>

      <section className="menu-grid">
        {filteredItems.map((item) => {
          const hasValidImage = item.imageUrl && !brokenImages[item.id];
          return (
            <article key={item.id} className="menu-card">
              <div className="menu-card-media">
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

                <div className="menu-card-overlay-top">
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    <span className="room-number-tag" style={{ position: 'static' }}>
                      {item.category}
                    </span>
                    {item.isChefSpecial && (
                      <span className="badge badge-gold" style={{ backdropFilter: 'blur(6px)' }}>
                        {t('menu.chefSpecial')}
                      </span>
                    )}
                  </div>

                  <div className="menu-card-actions-float">
                    <button
                      type="button"
                      className="btn-icon"
                      title={t('common.edit')}
                      onClick={() => openEditModal(item)}
                    >
                      <Icon name="edit" size={15} />
                    </button>
                    <button
                      type="button"
                      className="btn-icon danger"
                      title={t('common.delete')}
                      onClick={() => setDeleteTarget(item)}
                    >
                      <Icon name="trash" size={15} />
                    </button>
                  </div>
                </div>
              </div>

              <div className="menu-card-body">
                <div>
                  <h3 className="room-title" style={{ fontSize: '1.28rem' }}>{item.name}</h3>
                  <p className="room-desc" style={{ marginTop: 6 }}>{item.description}</p>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 4 }}>
                  <div className="service-price tabular-nums">{formatMoney(item.price, currency)}</div>
                  <span className="table-sub-text tabular-nums">{item.prepTime || 15} {t('menu.prepTime')}</span>
                </div>

                <div
                  style={{
                    marginTop: 'auto',
                    paddingTop: 12,
                    borderTop: '1px solid var(--border-subtle)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 8
                  }}
                >
                  <button
                    type="button"
                    className={`badge ${item.available ? 'badge-success' : 'badge-danger'}`}
                    style={{ cursor: 'pointer' }}
                    onClick={() => onToggleMenuAvailability(item.id)}
                  >
                    <span className="badge-dot" />
                    {item.available ? t('menu.available') : t('menu.soldOut')}
                  </button>

                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    disabled={!item.available || tables.length === 0}
                    onClick={() => {
                      setDispatchDish(item);
                      setTargetTableId(tables[0]?.id || '');
                    }}
                  >
                    {t('menu.sendToTable')}
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </section>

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
                placeholder="/images/menu/wagyu.png or https://..."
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

      {/* Dispatch Dish to Table Modal */}
      <Modal
        isOpen={Boolean(dispatchDish)}
        onClose={() => setDispatchDish(null)}
        title={dispatchDish ? `${dispatchDish.name} → ${t('nav.hall')}` : ''}
        size="compact"
        footer={
          <>
            <button type="button" className="btn btn-secondary" onClick={() => setDispatchDish(null)}>
              {t('common.cancel')}
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                if (dispatchDish && targetTableId) {
                  onAddDishToTable(targetTableId, dispatchDish.id);
                  setDispatchDish(null);
                }
              }}
            >
              {t('menu.sendToTable')}
            </button>
          </>
        }
      >
        <div className="form-field">
          <label className="form-label">{t('hall.tableNumber')}</label>
          <select
            className="form-control"
            value={targetTableId}
            onChange={(e) => setTargetTableId(e.target.value)}
          >
            {tables.map((tb) => (
              <option key={tb.id} value={tb.id}>
                {tb.number} ({tb.zone} · {tb.status})
              </option>
            ))}
          </select>
        </div>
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
