import React, { useMemo, useState } from 'react';
import Icon from '../components/Icon';
import Modal from '../components/Modal';
import ConfirmDialog from '../components/ConfirmDialog';
import { formatDisplayDate, formatMoney } from '../data/formatters';

const EMPTY_SERVICE = {
  name: '',
  category: 'Hospitality',
  price: 1500000,
  description: ''
};

export default function ServicesPage({
  state,
  t,
  onSaveService,
  onDeleteService,
  onAssignServiceToReservation
}) {
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingService, setEditingService] = useState(null);
  const [form, setForm] = useState(EMPTY_SERVICE);
  const [errors, setErrors] = useState({});
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [assignTarget, setAssignTarget] = useState(null);
  const [selectedReservationId, setSelectedReservationId] = useState('');

  const currency = state.settings.currency;

  const activeReservations = useMemo(
    () =>
      state.reservations.filter(
        (r) => r.status === 'Confirmed' || r.status === 'Pending'
      ),
    [state.reservations]
  );

  const filteredServices = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.services.filter(
      (s) =>
        !q ||
        s.name.toLowerCase().includes(q) ||
        s.category.toLowerCase().includes(q) ||
        (s.description || '').toLowerCase().includes(q)
    );
  }, [state.services, search]);

  const openCreateModal = () => {
    setEditingService(null);
    setForm(EMPTY_SERVICE);
    setErrors({});
    setModalOpen(true);
  };

  const openEditModal = (srv) => {
    setEditingService(srv);
    setForm({
      name: srv.name,
      category: srv.category || 'Hospitality',
      price: srv.price,
      description: srv.description || ''
    });
    setErrors({});
    setModalOpen(true);
  };

  const validate = () => {
    const next = {};
    if (!form.name.trim()) next.name = 'Service name is required.';
    if (form.price === '' || Number(form.price) < 0) next.price = 'Valid price is required.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    onSaveService({
      id: editingService?.id || null,
      name: form.name.trim(),
      category: form.category,
      price: Number(form.price),
      description: form.description.trim()
    });
    setModalOpen(false);
  };

  const openAssignModal = (srv) => {
    setAssignTarget(srv);
    setSelectedReservationId(activeReservations[0]?.id || '');
  };

  const handleConfirmAssign = (e) => {
    e.preventDefault();
    if (!assignTarget || !selectedReservationId) return;
    onAssignServiceToReservation(selectedReservationId, assignTarget.id);
    setAssignTarget(null);
  };

  return (
    <div className="page-stack">
      <div className="section-header-row">
        <div>
          <h2 className="section-heading">{t('services.heading')}</h2>
          <p className="section-desc">{t('services.desc')}</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={openCreateModal}>
          <Icon name="plus" size={16} />
          <span>{t('services.addBtn')}</span>
        </button>
      </div>

      <div className="toolbar">
        <div className="search-box">
          <span className="input-icon-left">
            <Icon name="search" size={15} />
          </span>
          <input
            type="text"
            className="form-control with-icon-left"
            placeholder={t('services.searchPh')}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <section className="services-grid">
        {filteredServices.map((srv) => {
          const bookingCount = state.reservations.filter(
            (r) => r.status !== 'Cancelled' && (r.serviceIds || []).includes(srv.id)
          ).length;

          return (
            <article key={srv.id} className="service-card">
              <div className="service-top">
                <span className="badge badge-gold">{srv.category}</span>
                <div className="row-actions">
                  <button
                    type="button"
                    className="btn-icon"
                    title="Edit Service"
                    aria-label={`Edit ${srv.name}`}
                    onClick={() => openEditModal(srv)}
                  >
                    <Icon name="edit" size={15} />
                  </button>
                  <button
                    type="button"
                    className="btn-icon danger"
                    title="Delete Service"
                    aria-label={`Delete ${srv.name}`}
                    onClick={() => setDeleteTarget(srv)}
                  >
                    <Icon name="trash" size={15} />
                  </button>
                </div>
              </div>

              <div>
                <h3 className="room-title" style={{ fontSize: '1.3rem' }}>{srv.name}</h3>
                <p className="room-desc" style={{ marginTop: 6 }}>{srv.description}</p>
              </div>

              <div className="service-price tabular-nums">{formatMoney(srv.price, currency)}</div>

              <div
                style={{
                  marginTop: 'auto',
                  paddingTop: 12,
                  borderTop: '1px solid var(--border-subtle)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 10
                }}
              >
                <span className="table-sub-text tabular-nums">{bookingCount} {t('services.bookingsCount')}</span>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  disabled={activeReservations.length === 0}
                  onClick={() => openAssignModal(srv)}
                >
                  {t('services.assignBtn')}
                </button>
              </div>
            </article>
          );
        })}
      </section>

      {/* Add / Edit Service Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingService ? 'Edit Exclusive Service' : 'Create Exclusive Service'}
        footer={
          <>
            <button type="button" className="btn btn-secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </button>
            <button type="submit" form="service-form" className="btn btn-primary">
              {editingService ? 'Save Service' : 'Add Service'}
            </button>
          </>
        }
      >
        <form id="service-form" onSubmit={handleSubmit} className="auth-form" noValidate>
          <div className="form-field">
            <label className="form-label">Service Name <span className="form-required">*</span></label>
            <input
              type="text"
              className={`form-control ${errors.name ? 'has-error' : ''}`}
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g. Private Sommelier Tasting"
            />
            {errors.name && <span className="form-error">{errors.name}</span>}
          </div>

          <div className="form-grid-2">
            <div className="form-field">
              <label className="form-label">Category</label>
              <select
                className="form-control"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
              >
                <option value="Hospitality">Hospitality</option>
                <option value="Culinary">Culinary</option>
                <option value="Ambiance">Ambiance</option>
                <option value="Celebration">Celebration</option>
                <option value="Cellar">Cellar</option>
              </select>
            </div>

            <div className="form-field">
              <label className="form-label">Price (UZS) <span className="form-required">*</span></label>
              <input
                type="number"
                min="0"
                step="50000"
                className={`form-control ${errors.price ? 'has-error' : ''}`}
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
              />
              {errors.price && <span className="form-error">{errors.price}</span>}
            </div>
          </div>

          <div className="form-field">
            <label className="form-label">Service Description</label>
            <textarea
              className="form-control"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Describe what is included in this VIP experience..."
            />
          </div>
        </form>
      </Modal>

      {/* Assign Service to Reservation Modal */}
      <Modal
        isOpen={Boolean(assignTarget)}
        onClose={() => setAssignTarget(null)}
        title={assignTarget ? `Assign "${assignTarget.name}"` : 'Assign Service'}
        size="compact"
        footer={
          <>
            <button type="button" className="btn btn-secondary" onClick={() => setAssignTarget(null)}>
              Cancel
            </button>
            <button type="submit" form="assign-service-form" className="btn btn-primary">
              Assign Service
            </button>
          </>
        }
      >
        <form id="assign-service-form" onSubmit={handleConfirmAssign} className="auth-form">
          <div className="form-field">
            <label className="form-label">Select Active Reservation</label>
            <select
              className="form-control"
              value={selectedReservationId}
              onChange={(e) => setSelectedReservationId(e.target.value)}
            >
              {activeReservations.map((res) => {
                const cust = state.customers.find((c) => c.id === res.customerId);
                const room = state.rooms.find((r) => r.id === res.roomId);
                return (
                  <option key={res.id} value={res.id}>
                    {cust?.fullName || 'VIP'} · {room?.name || 'Room'} ({formatDisplayDate(res.date)} {res.startTime})
                  </option>
                );
              })}
            </select>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        title="Delete Exclusive Service"
        message={
          deleteTarget
            ? `Remove "${deleteTarget.name}" from the VIP service catalog?`
            : ''
        }
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          onDeleteService(deleteTarget.id);
          setDeleteTarget(null);
        }}
      />
    </div>
  );
}
