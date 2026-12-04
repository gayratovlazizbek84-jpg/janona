import React, { useMemo, useState } from 'react';
import Icon from '../components/Icon';
import Modal from '../components/Modal';
import ConfirmDialog from '../components/ConfirmDialog';
import { PAYMENT_METHODS, TABLE_STATUSES, TABLE_ZONES } from '../data/seedData';
import { formatMoney } from '../data/formatters';

const TABLE_STATUS_BADGE = {
  Available: 'badge-success',
  Reserved: 'badge-warning',
  Occupied: 'badge-danger',
  Cleaning: 'badge-info'
};

const EMPTY_TABLE = {
  number: '',
  zone: TABLE_ZONES[0],
  capacity: 4,
  status: 'Available',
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
      customerId: table.customerId || ''
    });
    setErrors({});
    setModalOpen(true);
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
      <div className="section-header-row">
        <div>
          <h2 className="section-heading">{t('hall.heading')}</h2>
          <p className="section-desc">{t('hall.desc')}</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={openCreateModal}>
          <Icon name="plus" size={16} />
          <span>{t('hall.addBtn')}</span>
        </button>
      </div>

      {/* Zone Pills & Summary */}
      <div className="toolbar">
        <div className="filter-pills">
          {['ALL', ...TABLE_ZONES].map((z) => {
            const count = z === 'ALL' ? tables.length : tables.filter((tb) => tb.zone === z).length;
            return (
              <button
                key={z}
                type="button"
                className={`filter-pill ${zoneFilter === z ? 'active' : ''}`}
                onClick={() => setZoneFilter(z)}
              >
                {z === 'ALL' ? t('hall.allZones') : z} ({count})
              </button>
            );
          })}
        </div>
      </div>

      {/* Tables Floor Grid */}
      <section className="hall-grid">
        {filteredTables.map((table) => {
          const guest = state.customers.find((c) => c.id === table.customerId);
          const total = computeTableTotal(table);
          const itemCount = (table.orderItems || []).reduce((s, i) => s + Number(i.qty || 1), 0);

          return (
            <article
              key={table.id}
              className={`table-card ${table.status === 'Occupied' ? 'occupied' : ''}`}
            >
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 10 }}>
                <div>
                  <div className="table-sub-text">{table.zone}</div>
                  <h3 className="room-title" style={{ fontSize: '1.35rem' }}>{table.number}</h3>
                </div>
                <span className={`badge ${TABLE_STATUS_BADGE[table.status] || 'badge-neutral'}`}>
                  <span className="badge-dot" />
                  {table.status}
                </span>
              </div>

              <div className="room-specs tabular-nums">
                <div>
                  <div className="table-sub-text">{t('hall.seats')}</div>
                  <strong>{table.capacity} {t('rooms.guestsUnit')}</strong>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div className="table-sub-text">{t('hall.currentBill')}</div>
                  <strong style={{ color: total > 0 ? 'var(--gold-primary)' : 'var(--text-muted)' }}>
                    {total > 0 ? formatMoney(total, currency) : t('hall.emptyTable')}
                  </strong>
                </div>
              </div>

              <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                {guest ? (
                  <span>VIP: <strong style={{ color: 'var(--text-primary)' }}>{guest.fullName}</strong></span>
                ) : (
                  <span className="table-sub-text">{t('hall.seatGuest')}: —</span>
                )}
              </div>

              <div className="row-actions" style={{ marginTop: 'auto', justifyContent: 'space-between' }}>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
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
                onChange={(e) => setForm({ ...form, zone: e.target.value })}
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
                      <th>Dish / Item</th>
                      <th>Price</th>
                      <th>Qty</th>
                      <th style={{ textAlign: 'right' }}>Subtotal</th>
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
