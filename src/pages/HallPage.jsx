import React, { useMemo, useState } from 'react';
import Icon from '../components/Icon';
import Modal from '../components/Modal';
import ConfirmDialog from '../components/ConfirmDialog';
import { PAYMENT_METHODS, TABLE_STATUSES, TABLE_ZONES } from '../data/seedData';
import { formatMoney } from '../data/formatters';

const TABLE_STATUS_BADGE = {
  Available: 'badge-success',
  Reserved: 'badge-info',
  Occupied: 'badge-warning',
  Cleaning: 'badge-danger'
};

const ZONE_DEFAULT_IMAGE = {
  'Main Hall': '/images/janona-interior.jpg',
  Terrace: '/images/hall/terrace.svg',
  'Lounge Bar': '/images/hall/lounge-bar.svg',
  'VIP Alcove': '/images/hall/vip-alcove.svg'
};

const EMPTY_TABLE = {
  number: '',
  zone: TABLE_ZONES[0],
  capacity: 4,
  status: 'Available',
  imageUrl: ZONE_DEFAULT_IMAGE['Main Hall'],
  customerId: ''
};

export default function HallPage({
  state,
  t,
  onSaveTable,
  onDeleteTable,
  onAddDishToTable,
  onUpdateDishQty,
  onCloseTableBill
}) {
  const [zoneFilter, setZoneFilter] = useState('ALL');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTable, setEditingTable] = useState(null);
  const [form, setForm] = useState(EMPTY_TABLE);
  const [errors, setErrors] = useState({});
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [orderTableId, setOrderTableId] = useState(null);
  const [selectedMenuId, setSelectedMenuId] = useState(
    (state.menuItems || []).find((m) => m.available)?.id || ''
  );
  const [payMethod, setPayMethod] = useState(PAYMENT_METHODS[0]);

  const currency = state.settings.currency;
  const tables = state.hallTables || [];
  const menuItems = state.menuItems || [];
  const zoneLabels = t('hall.zones') || {};
  const statusLabels = t('hall.statuses') || {};

  const filteredTables = useMemo(() => {
    return tables.filter((tb) => zoneFilter === 'ALL' || tb.zone === zoneFilter);
  }, [tables, zoneFilter]);

  const computeTableTotal = (table) => {
    return (table.orderItems || []).reduce((sum, item) => {
      const dish = menuItems.find((m) => m.id === item.menuItemId);
      return sum + (dish ? Number(dish.price) * Number(item.qty || 1) : 0);
    }, 0);
  };

  const openCreateModal = () => {
    setEditingTable(null);
    setForm({
      ...EMPTY_TABLE,
      number: `Table #${tables.length + 1}`
    });
    setErrors({});
    setModalOpen(true);
  };

  const openEditModal = (table) => {
    setEditingTable(table);
    setForm({
      number: table.number,
      zone: table.zone,
      capacity: table.capacity,
      status: table.status,
      imageUrl: table.imageUrl || ZONE_DEFAULT_IMAGE[table.zone] || ZONE_DEFAULT_IMAGE['Main Hall'],
      customerId: table.customerId || ''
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

  const handleQuickStatus = (table, nextStatus) => {
    onSaveTable({
      ...table,
      status: nextStatus
    });
  };

  const validate = () => {
    const next = {};
    if (!form.number.trim()) next.number = t('common.required');
    if (!Number(form.capacity) || Number(form.capacity) < 1) {
      next.capacity = 'Min 1';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    onSaveTable({
      id: editingTable?.id || null,
      ...form,
      number: form.number.trim(),
      capacity: Number(form.capacity),
      imageUrl: form.imageUrl.trim() || ZONE_DEFAULT_IMAGE[form.zone] || ZONE_DEFAULT_IMAGE['Main Hall'],
      orderItems: editingTable?.orderItems || []
    });
    setModalOpen(false);
  };

  const activeOrderTable = useMemo(
    () => tables.find((tb) => tb.id === orderTableId) || null,
    [tables, orderTableId]
  );

  return (
    <div className="page-stack">
      {/* Luxury Section Banner */}
      <section className="luxury-section-banner">
        <div className="luxury-banner-left">
          <div className="luxury-banner-emblem">
            <Icon name="hall" size={24} />
          </div>
          <div>
            <h2 className="luxury-banner-title">{t('hall.heading')}</h2>
            <p className="section-desc">{t('hall.desc')}</p>
          </div>
        </div>

        <button
          type="button"
          className="btn btn-gold-gradient"
          style={{ position: 'relative', zIndex: 1 }}
          onClick={openCreateModal}
        >
          <Icon name="plus" size={16} />
          <span>{t('hall.addBtn')}</span>
        </button>
      </section>

      {/* Zone Pills */}
      <div className="filter-pills">
        {['ALL', ...TABLE_ZONES].map((z) => {
          const count = z === 'ALL' ? tables.length : tables.filter((tb) => tb.zone === z).length;
          return (
            <button
              key={z}
              type="button"
              className={`luxury-filter-pill ${zoneFilter === z ? 'active' : ''}`}
              onClick={() => setZoneFilter(z)}
            >
              <Icon name={z === 'ALL' ? 'star' : 'hall'} size={14} />
              <span>{z === 'ALL' ? t('hall.allZones') : zoneLabels[z] || z} ({count})</span>
            </button>
          );
        })}
      </div>

      {/* Luxury Table Cards with Photos */}
      <section className="rooms-grid">
        {filteredTables.map((table) => {
          const guest = state.customers.find((c) => c.id === table.customerId);
          const total = computeTableTotal(table);
          const itemCount = (table.orderItems || []).reduce((s, i) => s + Number(i.qty || 1), 0);
          const tablePhoto = table.imageUrl || ZONE_DEFAULT_IMAGE[table.zone] || ZONE_DEFAULT_IMAGE['Main Hall'];

          return (
            <article key={table.id} className="room-card">
              <div className="room-visual">
                <img
                  src={tablePhoto}
                  alt={`${table.number} — ${table.zone}`}
                  className={tablePhoto === '/images/janona-interior.jpg' ? 'hall-crop-interior' : ''}
                />
                <span className="room-number-tag">{zoneLabels[table.zone] || table.zone}</span>
                <span className={`badge room-status-float ${TABLE_STATUS_BADGE[table.status] || 'badge-neutral'}`}>
                  <span className="badge-dot" />
                  {statusLabels[table.status] || table.status}
                </span>
              </div>

              <div className="room-body">
                <div className="room-head-row">
                  <div className="room-emblem-mini">
                    <Icon name="hall" size={18} />
                  </div>
                  <div>
                    <h3 className="room-title">{table.number}</h3>
                    <p className="room-desc" style={{ marginTop: 4 }}>
                      {guest
                        ? `${guest.fullName} (${guest.membershipLevel})`
                        : `${zoneLabels[table.zone] || table.zone} · ${t('hall.walkIn')}`}
                    </p>
                  </div>
                </div>

                <div className="room-specs-pair tabular-nums">
                  <div className="room-spec-box">
                    <span className="room-spec-icon">
                      <Icon name="customers" size={18} />
                    </span>
                    <div>
                      <div className="table-sub-text">{t('hall.seats')}</div>
                      <strong style={{ fontSize: '0.92rem' }}>{table.capacity} {t('rooms.guestsUnit')}</strong>
                    </div>
                  </div>
                  <div className="room-spec-box">
                    <span className="room-spec-icon">
                      <Icon name="coins" size={18} />
                    </span>
                    <div>
                      <div className="table-sub-text">{t('hall.currentBill')}</div>
                      <strong
                        style={{
                          fontSize: '0.92rem',
                          color: total > 0 ? 'var(--gold-light)' : 'var(--text-muted)'
                        }}
                      >
                        {total > 0 ? formatMoney(total, currency) : t('hall.emptyTable')}
                      </strong>
                    </div>
                  </div>
                </div>

                <div className="room-status-bar">
                  <span className="room-status-bar-label">
                    <Icon name="tag" size={14} />
                    <span>{t('common.status')}</span>
                  </span>
                  <select
                    className="room-status-select"
                    value={table.status}
                    onChange={(e) => handleQuickStatus(table, e.target.value)}
                  >
                    {TABLE_STATUSES.map((st) => (
                      <option key={st} value={st}>{statusLabels[st] || st}</option>
                    ))}
                  </select>
                </div>

                <div className="room-actions">
                  <button
                    type="button"
                    className="btn btn-gold-gradient btn-sm"
                    style={{ flex: 1 }}
                    onClick={() => setOrderTableId(table.id)}
                  >
                    <Icon name="utensils" size={14} />
                    <span>{t('hall.tableOrder')} ({itemCount})</span>
                  </button>
                  <button
                    type="button"
                    className="btn-icon"
                    title={t('common.edit')}
                    onClick={() => openEditModal(table)}
                  >
                    <Icon name="edit" size={15} />
                  </button>
                  <button
                    type="button"
                    className="btn-icon danger"
                    title={t('common.delete')}
                    onClick={() => setDeleteTarget(table)}
                  >
                    <Icon name="trash" size={15} />
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </section>

      {/* Add / Edit Table Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingTable ? `${t('common.edit')} — ${editingTable.number}` : t('hall.addBtn')}
        footer={
          <>
            <button type="button" className="btn btn-secondary" onClick={() => setModalOpen(false)}>
              {t('common.cancel')}
            </button>
            <button type="submit" form="table-form" className="btn btn-primary">
              {t('common.save')}
            </button>
          </>
        }
      >
        <form id="table-form" onSubmit={handleSubmit} className="auth-form" noValidate>
          <div className="form-grid-2">
            <div className="form-field">
              <label className="form-label">{t('hall.tableNumber')} *</label>
              <input
                type="text"
                className={`form-control ${errors.number ? 'has-error' : ''}`}
                value={form.number}
                onChange={(e) => setForm({ ...form, number: e.target.value })}
              />
              {errors.number && <span className="form-error">{errors.number}</span>}
            </div>
            <div className="form-field">
              <label className="form-label">{t('hall.zone')}</label>
              <select
                className="form-control"
                value={form.zone}
                onChange={(e) => {
                  const nextZone = e.target.value;
                  const isUsingDefault = Object.values(ZONE_DEFAULT_IMAGE).includes(form.imageUrl);
                  setForm({
                    ...form,
                    zone: nextZone,
                    imageUrl: isUsingDefault ? ZONE_DEFAULT_IMAGE[nextZone] : form.imageUrl
                  });
                }}
              >
                {TABLE_ZONES.map((z) => (
                  <option key={z} value={z}>{z}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-grid-2">
            <div className="form-field">
              <label className="form-label">{t('hall.seats')} *</label>
              <input
                type="number"
                min="1"
                max="24"
                className={`form-control ${errors.capacity ? 'has-error' : ''}`}
                value={form.capacity}
                onChange={(e) => setForm({ ...form, capacity: e.target.value })}
              />
              {errors.capacity && <span className="form-error">{errors.capacity}</span>}
            </div>
            <div className="form-field">
              <label className="form-label">{t('common.status')}</label>
              <select
                className="form-control"
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
              >
                {TABLE_STATUSES.map((st) => (
                  <option key={st} value={st}>{st}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-grid-2" style={{ alignItems: 'end' }}>
            <div className="form-field">
              <label className="form-label">Photo URL (Optional)</label>
              <input
                type="text"
                className="form-control"
                value={form.imageUrl}
                onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label className="btn btn-secondary" style={{ cursor: 'pointer', width: '100%' }}>
                <Icon name="upload" size={15} />
                <span>Upload Table Photo</span>
                <input type="file" accept="image/*" hidden onChange={handlePhotoUpload} />
              </label>
            </div>
          </div>

          <div className="form-field">
            <label className="form-label">{t('hall.seatGuest')}</label>
            <select
              className="form-control"
              value={form.customerId}
              onChange={(e) => setForm({ ...form, customerId: e.target.value })}
            >
              <option value="">Walk-in / No VIP Assigned</option>
              {state.customers.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.fullName} ({c.membershipLevel})
                </option>
              ))}
            </select>
          </div>
        </form>
      </Modal>

      {/* Active Table Order Modal */}
      <Modal
        isOpen={Boolean(activeOrderTable)}
        onClose={() => setOrderTableId(null)}
        title={activeOrderTable ? `${activeOrderTable.number} (${activeOrderTable.zone}) — ${t('hall.tableOrder')}` : ''}
        size="wide"
        footer={
          activeOrderTable && (
            <div style={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
              <div className="tabular-nums">
                {t('hall.currentBill')}:{' '}
                <strong style={{ color: 'var(--gold-primary)', fontSize: '1.1rem' }}>
                  {formatMoney(computeTableTotal(activeOrderTable), currency)}
                </strong>
              </div>
              <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                <select
                  className="form-control"
                  style={{ width: 'auto', padding: '7px 10px' }}
                  value={payMethod}
                  onChange={(e) => setPayMethod(e.target.value)}
                >
                  {PAYMENT_METHODS.map((m) => (
                    <option key={m} value={m}>{m}</option>
                  ))}
                </select>
                <button
                  type="button"
                  className="btn btn-primary"
                  disabled={computeTableTotal(activeOrderTable) <= 0}
                  onClick={() => {
                    onCloseTableBill(activeOrderTable.id, computeTableTotal(activeOrderTable), payMethod);
                    setOrderTableId(null);
                  }}
                >
                  {t('hall.closeBill')}
                </button>
              </div>
            </div>
          )
        }
      >
        {activeOrderTable && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div style={{ display: 'flex', gap: 10, alignItems: 'flex-end' }}>
              <div className="form-field" style={{ flex: 1 }}>
                <label className="form-label">{t('hall.addDish')}</label>
                <select
                  className="form-control"
                  value={selectedMenuId}
                  onChange={(e) => setSelectedMenuId(e.target.value)}
                >
                  {menuItems
                    .filter((m) => m.available)
                    .map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.name} — {formatMoney(m.price, currency)}
                      </option>
                    ))}
                </select>
              </div>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  if (selectedMenuId) onAddDishToTable(activeOrderTable.id, selectedMenuId);
                }}
              >
                <Icon name="plus" size={15} />
                <span>{t('common.add')}</span>
              </button>
            </div>

            {(activeOrderTable.orderItems || []).length === 0 ? (
              <p className="table-sub-text">{t('hall.emptyTable')}</p>
            ) : (
              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>{t('hall.dishCol')}</th>
                      <th>{t('hall.priceCol')}</th>
                      <th>{t('hall.qtyCol')}</th>
                      <th style={{ textAlign: 'right' }}>{t('hall.subtotalCol')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(activeOrderTable.orderItems || []).map((item) => {
                      const dish = menuItems.find((m) => m.id === item.menuItemId);
                      if (!dish) return null;
                      return (
                        <tr key={item.menuItemId}>
                          <td className="table-primary-text">{dish.name}</td>
                          <td className="tabular-nums">{formatMoney(dish.price, currency)}</td>
                          <td>
                            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                              <button
                                type="button"
                                className="btn-icon"
                                style={{ width: 26, height: 26 }}
                                onClick={() => onUpdateDishQty(activeOrderTable.id, item.menuItemId, -1)}
                              >
                                -
                              </button>
                              <span className="tabular-nums">{item.qty}</span>
                              <button
                                type="button"
                                className="btn-icon"
                                style={{ width: 26, height: 26 }}
                                onClick={() => onUpdateDishQty(activeOrderTable.id, item.menuItemId, 1)}
                              >
                                +
                              </button>
                            </div>
                          </td>
                          <td className="tabular-nums" style={{ textAlign: 'right', fontWeight: 600 }}>
                            {formatMoney(dish.price * item.qty, currency)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        title={t('common.confirmDelete')}
        message={deleteTarget ? `${deleteTarget.number} (${deleteTarget.zone})?` : ''}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          onDeleteTable(deleteTarget.id);
          setDeleteTarget(null);
        }}
      />
    </div>
  );
}
