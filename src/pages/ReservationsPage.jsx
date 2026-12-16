import React, { useEffect, useMemo, useState } from 'react';
import Icon from '../components/Icon';
import Modal from '../components/Modal';
import ConfirmDialog from '../components/ConfirmDialog';
import { RESERVATION_STATUSES, getTodayISO } from '../data/seedData';
import {
  computeReservationTotal,
  findOverlappingReservation,
  formatDisplayDate,
  formatMoney,
  timeToMinutes
} from '../data/formatters';

const RES_BADGE = {
  Pending: 'badge-warning',
  Confirmed: 'badge-success',
  Completed: 'badge-info',
  Cancelled: 'badge-danger'
};

export default function ReservationsPage({
  state,
  t,
  onSaveReservation,
  onDeleteReservation,
  onChangeReservationStatus,
  preselectRoomId,
  openNewTrigger,
  onConsumeTrigger
}) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingRes, setEditingRes] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [errors, setErrors] = useState({});

  const locationOptions = useMemo(() => {
    const hallOpts = (state.hallTables || []).map((tb) => ({
      id: tb.id,
      label: `${tb.number} (${tb.zone} · Max ${tb.capacity})`,
      capacity: tb.capacity,
      status: tb.status
    }));
    const roomOpts = (state.rooms || []).map((rm) => ({
      id: rm.id,
      label: `${rm.name} (${rm.roomNumber} · Max ${rm.capacity})`,
      capacity: rm.capacity,
      status: rm.status
    }));
    return [...hallOpts, ...roomOpts];
  }, [state.hallTables, state.rooms]);

  const defaultLocationId = locationOptions[0]?.id || '';

  const [form, setForm] = useState({
    customerId: '',
    guestName: '',
    guestPhone: '',
    roomId: defaultLocationId,
    date: getTodayISO(),
    startTime: '19:00',
    endTime: '22:00',
    guestCount: 4,
    serviceIds: [],
    specialRequests: '',
    status: 'Confirmed'
  });

  const currency = state.settings.currency;

  const openCreateModal = (roomIdOverride = null) => {
    setEditingRes(null);
    setForm({
      customerId: '',
      guestName: '',
      guestPhone: '',
      roomId: roomIdOverride || defaultLocationId,
      date: getTodayISO(),
      startTime: '19:00',
      endTime: '22:00',
      guestCount: 4,
      serviceIds: [],
      specialRequests: '',
      status: 'Confirmed'
    });
    setErrors({});
    setModalOpen(true);
  };

  useEffect(() => {
    if (openNewTrigger) {
      openCreateModal(preselectRoomId || null);
      onConsumeTrigger();
    }
  }, [openNewTrigger, preselectRoomId]);

  const openEditModal = (res) => {
    const linkedCust = state.customers.find((c) => c.id === res.customerId);
    setEditingRes(res);
    setForm({
      customerId: res.customerId || '',
      guestName: res.guestName || linkedCust?.fullName || '',
      guestPhone: res.guestPhone || linkedCust?.phone || '',
      roomId: res.roomId,
      date: res.date,
      startTime: res.startTime,
      endTime: res.endTime,
      guestCount: res.guestCount,
      serviceIds: res.serviceIds || [],
      specialRequests: res.specialRequests || '',
      status: res.status
    });
    setErrors({});
    setModalOpen(true);
  };

  const handleSavedCustomerSelect = (custId) => {
    const found = state.customers.find((c) => c.id === custId);
    setForm((prev) => ({
      ...prev,
      customerId: custId,
      guestName: found ? found.fullName : prev.guestName,
      guestPhone: found ? found.phone : prev.guestPhone
    }));
  };

  const selectedLocation = locationOptions.find((l) => l.id === form.roomId);

  const estimatedTotal = useMemo(() => {
    return computeReservationTotal(form, state.rooms, state.services);
  }, [form, state.rooms, state.services]);

  const validate = () => {
    const next = {};
    if (!form.guestName.trim()) next.guestName = t('common.required');
    if (!form.guestPhone.trim() || form.guestPhone.replace(/\D/g, '').length < 7) {
      next.guestPhone = t('common.required');
    }
    if (!form.roomId) next.roomId = t('common.required');
    if (!form.date) next.date = t('common.required');
    if (!form.startTime) next.startTime = t('common.required');
    if (!form.endTime) next.endTime = t('common.required');

    if (form.startTime && form.endTime && timeToMinutes(form.endTime) <= timeToMinutes(form.startTime)) {
      next.endTime = 'End time > Start time';
    }

    const guests = Number(form.guestCount);
    if (!guests || guests < 1) {
      next.guestCount = 'Min 1';
    } else if (selectedLocation && guests > selectedLocation.capacity) {
      next.guestCount = `Max ${selectedLocation.capacity}`;
    }

    if (form.roomId && form.date && form.startTime && form.endTime && form.status !== 'Cancelled') {
      const conflict = findOverlappingReservation({
        reservations: state.reservations,
        roomId: form.roomId,
        date: form.date,
        startTime: form.startTime,
        endTime: form.endTime,
        excludeReservationId: editingRes?.id || null
      });
      if (conflict) {
        const conflictCustomer = state.customers.find((c) => c.id === conflict.customerId);
        const conflictName = conflict.guestName || conflictCustomer?.fullName || 'Guest';
        next.overlap = `${selectedLocation?.label || ''} (${formatDisplayDate(conflict.date)} ${conflict.startTime}-${conflict.endTime} · ${conflictName})`;
      }
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    onSaveReservation({
      id: editingRes?.id || null,
      ...form,
      guestName: form.guestName.trim(),
      guestPhone: form.guestPhone.trim(),
      guestCount: Number(form.guestCount)
    });
    setModalOpen(false);
  };

  const filteredReservations = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...state.reservations]
      .filter((res) => {
        const cust = state.customers.find((c) => c.id === res.customerId);
        const loc = locationOptions.find((l) => l.id === res.roomId);
        const displayName = res.guestName || cust?.fullName || '';
        const displayPhone = res.guestPhone || cust?.phone || '';
        const matchesStatus = statusFilter === 'ALL' || res.status === statusFilter;
        const matchesQuery =
          !q ||
          displayName.toLowerCase().includes(q) ||
          displayPhone.toLowerCase().includes(q) ||
          (loc?.label || '').toLowerCase().includes(q) ||
          (res.specialRequests || '').toLowerCase().includes(q);
        return matchesStatus && matchesQuery;
      })
      .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : a.startTime.localeCompare(b.startTime)));
  }, [state.reservations, state.customers, locationOptions, search, statusFilter]);

  return (
    <div className="page-stack">
      <div className="section-header-row">
        <div>
          <h2 className="section-heading">{t('reservations.heading')}</h2>
          <p className="section-desc">{t('reservations.desc')}</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={() => openCreateModal()}>
          <Icon name="plus" size={16} />
          <span>{t('reservations.addBtn')}</span>
        </button>
      </div>

      <div className="panel">
        <div className="panel-body padded">
          <div className="toolbar">
            <div className="toolbar-left">
              <div className="search-box">
                <span className="input-icon-left">
                  <Icon name="search" size={15} />
                </span>
                <input
                  type="text"
                  className="form-control with-icon-left"
                  placeholder={t('reservations.searchPh')}
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>

              <div className="filter-pills">
                {['ALL', ...RESERVATION_STATUSES].map((st) => (
                  <button
                    key={st}
                    type="button"
                    className={`filter-pill ${statusFilter === st ? 'active' : ''}`}
                    onClick={() => setStatusFilter(st)}
                  >
                    {st === 'ALL' ? t('reservations.allBookings') : st}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {filteredReservations.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">
                <Icon name="reservations" size={22} />
              </div>
              <h4>{t('common.noData')}</h4>
              <p>{t('reservations.desc')}</p>
            </div>
          ) : (
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>{t('reservations.vipGuest')}</th>
                    <th>{t('reservations.room')}</th>
                    <th>{t('reservations.dateTime')}</th>
                    <th>{t('common.guests')}</th>
                    <th>{t('reservations.totalBill')}</th>
                    <th>{t('common.status')}</th>
                    <th style={{ textAlign: 'right' }}>{t('common.actions')}</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredReservations.map((res) => {
                    const cust = state.customers.find((c) => c.id === res.customerId);
                    const loc = locationOptions.find((l) => l.id === res.roomId);
                    const guestDisplayName = res.guestName || cust?.fullName || 'Guest';
                    const guestDisplayPhone = res.guestPhone || cust?.phone || '—';
                    const total = computeReservationTotal(res, state.rooms, state.services);

                    return (
                      <tr key={res.id}>
                        <td>
                          <div className="table-primary-text">{guestDisplayName}</div>
                          <div className="table-sub-text tabular-nums">{guestDisplayPhone}</div>
                        </td>
                        <td>
                          <div className="table-primary-text">{loc?.label || '—'}</div>
                        </td>
                        <td className="tabular-nums">
                          <div>{formatDisplayDate(res.date)}</div>
                          <div className="table-sub-text">{res.startTime} – {res.endTime}</div>
                        </td>
                        <td className="tabular-nums">{res.guestCount}</td>
                        <td className="tabular-nums" style={{ fontWeight: 600, color: 'var(--gold-primary)' }}>
                          {formatMoney(total, currency)}
                        </td>
                        <td>
                          <select
                            className={`badge ${RES_BADGE[res.status] || 'badge-neutral'}`}
                            style={{ backgroundColor: 'var(--bg-elevated)', cursor: 'pointer' }}
                            value={res.status}
                            onChange={(e) => onChangeReservationStatus(res.id, e.target.value)}
                          >
                            {RESERVATION_STATUSES.map((st) => (
                              <option key={st} value={st}>{st}</option>
                            ))}
                          </select>
                        </td>
                        <td>
                          <div className="row-actions">
                            <button
                              type="button"
                              className="btn-icon"
                              title={t('common.edit')}
                              onClick={() => openEditModal(res)}
                            >
                              <Icon name="edit" size={15} />
                            </button>
                            {res.status !== 'Cancelled' && (
                              <button
                                type="button"
                                className="btn btn-ghost btn-sm"
                                onClick={() => onChangeReservationStatus(res.id, 'Cancelled')}
                              >
                                {t('reservations.cancelBooking')}
                              </button>
                            )}
                            <button
                              type="button"
                              className="btn-icon danger"
                              title={t('common.delete')}
                              onClick={() => setDeleteTarget(res)}
                            >
                              <Icon name="trash" size={15} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Create / Edit Reservation Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingRes ? t('reservations.modalEditTitle') : t('reservations.modalCreateTitle')}
        size="wide"
        footer={
          <div style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
            <div className="tabular-nums" style={{ fontSize: '0.9rem' }}>
              {t('reservations.estimatedTotal')}:{' '}
              <strong style={{ color: 'var(--gold-primary)' }}>
                {formatMoney(estimatedTotal, currency)}
              </strong>
            </div>
            <div style={{ display: 'flex', gap: 10 }}>
              <button type="button" className="btn btn-secondary" onClick={() => setModalOpen(false)}>
                {t('common.cancel')}
              </button>
              <button type="submit" form="reservation-form" className="btn btn-primary">
                {editingRes ? t('reservations.updateBtn') : t('reservations.confirmBtn')}
              </button>
            </div>
          </div>
        }
      >
        <form id="reservation-form" onSubmit={handleSubmit} className="auth-form" noValidate>
          {errors.overlap && (
            <div className="auth-alert error" role="alert">
              <Icon name="alert" size={18} />
              <span>{errors.overlap}</span>
            </div>
          )}

          <div className="form-grid-2">
            <div className="form-field">
              <label className="form-label">{t('reservations.selectSavedClient')}</label>
              <select
                className="form-control"
                value={form.customerId}
                onChange={(e) => handleSavedCustomerSelect(e.target.value)}
              >
                <option value="">{t('reservations.manualClientOption')}</option>
                {state.customers.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.fullName} ({c.phone})
                  </option>
                ))}
              </select>
            </div>

            <div className="form-field">
              <label className="form-label">{t('reservations.room')} <span className="form-required">*</span></label>
              <select
                className={`form-control ${errors.roomId ? 'has-error' : ''}`}
                value={form.roomId}
                onChange={(e) => setForm({ ...form, roomId: e.target.value })}
              >
                {locationOptions.map((loc) => (
                  <option key={loc.id} value={loc.id}>{loc.label}</option>
                ))}
              </select>
              {errors.roomId && <span className="form-error">{errors.roomId}</span>}
            </div>
          </div>

          <div className="form-grid-2">
            <div className="form-field">
              <label className="form-label">{t('reservations.guestNameLabel')} <span className="form-required">*</span></label>
              <input
                type="text"
                className={`form-control ${errors.guestName ? 'has-error' : ''}`}
                placeholder={t('reservations.guestNamePh')}
                value={form.guestName}
                onChange={(e) => setForm({ ...form, guestName: e.target.value })}
              />
              {errors.guestName && <span className="form-error">{errors.guestName}</span>}
            </div>

            <div className="form-field">
              <label className="form-label">{t('reservations.guestPhoneLabel')} <span className="form-required">*</span></label>
              <input
                type="tel"
                className={`form-control ${errors.guestPhone ? 'has-error' : ''}`}
                placeholder={t('reservations.guestPhonePh')}
                value={form.guestPhone}
                onChange={(e) => setForm({ ...form, guestPhone: e.target.value })}
              />
              {errors.guestPhone && <span className="form-error">{errors.guestPhone}</span>}
            </div>
          </div>

          <div className="form-grid-3">
            <div className="form-field">
              <label className="form-label">{t('reservations.dateLabel')} <span className="form-required">*</span></label>
              <input
                type="date"
                className={`form-control ${errors.date ? 'has-error' : ''}`}
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
              />
              {errors.date && <span className="form-error">{errors.date}</span>}
            </div>

            <div className="form-field">
              <label className="form-label">{t('reservations.startTimeLabel')} <span className="form-required">*</span></label>
              <input
                type="time"
                className={`form-control ${errors.startTime ? 'has-error' : ''}`}
                value={form.startTime}
                onChange={(e) => setForm({ ...form, startTime: e.target.value })}
              />
              {errors.startTime && <span className="form-error">{errors.startTime}</span>}
            </div>

            <div className="form-field">
              <label className="form-label">{t('reservations.endTimeLabel')} <span className="form-required">*</span></label>
              <input
                type="time"
                className={`form-control ${errors.endTime ? 'has-error' : ''}`}
                value={form.endTime}
                onChange={(e) => setForm({ ...form, endTime: e.target.value })}
              />
              {errors.endTime && <span className="form-error">{errors.endTime}</span>}
            </div>
          </div>

          <div className="form-grid-2">
            <div className="form-field">
              <label className="form-label">
                <span>{t('reservations.guestCountLabel')} <span className="form-required">*</span></span>
                {selectedLocation && <span className="table-sub-text">Max {selectedLocation.capacity}</span>}
              </label>
              <input
                type="number"
                min="1"
                max={selectedLocation?.capacity || 50}
                className={`form-control ${errors.guestCount ? 'has-error' : ''}`}
                value={form.guestCount}
                onChange={(e) => setForm({ ...form, guestCount: e.target.value })}
              />
              {errors.guestCount && <span className="form-error">{errors.guestCount}</span>}
            </div>

            <div className="form-field">
              <label className="form-label">{t('reservations.statusLabel')}</label>
              <select
                className="form-control"
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
              >
                {RESERVATION_STATUSES.map((st) => (
                  <option key={st} value={st}>{st}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-field">
            <label className="form-label">{t('reservations.requestsLabel')}</label>
            <textarea
              className="form-control"
              value={form.specialRequests}
              onChange={(e) => setForm({ ...form, specialRequests: e.target.value })}
              placeholder={t('reservations.requestsPh')}
            />
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        title={t('common.confirmDelete')}
        message={t('common.confirmDelete')}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          onDeleteReservation(deleteTarget.id);
          setDeleteTarget(null);
        }}
      />
    </div>
  );
}
