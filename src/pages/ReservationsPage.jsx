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

  const defaultRoomId = state.rooms.find((r) => r.status !== 'Maintenance')?.id || state.rooms[0]?.id || '';

  const [form, setForm] = useState({
    customerId: state.customers[0]?.id || '',
    roomId: defaultRoomId,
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
      customerId: state.customers[0]?.id || '',
      roomId: roomIdOverride || defaultRoomId,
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
    setEditingRes(res);
    setForm({
      customerId: res.customerId,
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

  const toggleService = (srvId) => {
    setForm((prev) => {
      const exists = prev.serviceIds.includes(srvId);
      return {
        ...prev,
        serviceIds: exists
          ? prev.serviceIds.filter((id) => id !== srvId)
          : [...prev.serviceIds, srvId]
      };
    });
  };

  const selectedRoom = state.rooms.find((r) => r.id === form.roomId);

  const estimatedTotal = useMemo(() => {
    return computeReservationTotal(form, state.rooms, state.services);
  }, [form, state.rooms, state.services]);

  const validate = () => {
    const next = {};
    if (!form.customerId) next.customerId = 'Please select a VIP customer.';
    if (!form.roomId) next.roomId = 'Please select a private room.';
    if (!form.date) next.date = 'Reservation date is required.';
    if (!form.startTime) next.startTime = 'Start time is required.';
    if (!form.endTime) next.endTime = 'End time is required.';

    if (form.startTime && form.endTime && timeToMinutes(form.endTime) <= timeToMinutes(form.startTime)) {
      next.endTime = 'End time must be later than start time.';
    }

    const guests = Number(form.guestCount);
    if (!guests || guests < 1) {
      next.guestCount = 'Guest count must be at least 1.';
    } else if (selectedRoom && guests > selectedRoom.capacity) {
      next.guestCount = `${selectedRoom.name} accommodates up to ${selectedRoom.capacity} guests.`;
    }

    if (selectedRoom && selectedRoom.status === 'Maintenance' && form.status !== 'Cancelled') {
      next.roomId = `${selectedRoom.name} is currently under maintenance.`;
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
        next.overlap = `Time conflict: ${selectedRoom?.name || 'This room'} is already booked on ${formatDisplayDate(
          conflict.date
        )} from ${conflict.startTime} to ${conflict.endTime} (${conflictCustomer?.fullName || 'VIP Guest'}).`;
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
      guestCount: Number(form.guestCount)
    });
    setModalOpen(false);
  };

  const filteredReservations = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...state.reservations]
      .filter((res) => {
        const cust = state.customers.find((c) => c.id === res.customerId);
        const room = state.rooms.find((r) => r.id === res.roomId);
        const matchesStatus = statusFilter === 'ALL' || res.status === statusFilter;
        const matchesQuery =
          !q ||
          (cust?.fullName || '').toLowerCase().includes(q) ||
          (room?.name || '').toLowerCase().includes(q) ||
          (res.specialRequests || '').toLowerCase().includes(q);
        return matchesStatus && matchesQuery;
      })
      .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : a.startTime.localeCompare(b.startTime)));
  }, [state.reservations, state.customers, state.rooms, search, statusFilter]);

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
                    <th>{t('reservations.servicesCol')}</th>
                    <th>{t('reservations.totalBill')}</th>
                    <th>{t('common.status')}</th>
                    <th style={{ textAlign: 'right' }}>{t('common.actions')}</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredReservations.map((res) => {
                    const cust = state.customers.find((c) => c.id === res.customerId);
                    const room = state.rooms.find((r) => r.id === res.roomId);
                    const total = computeReservationTotal(res, state.rooms, state.services);
                    const assignedNames = (res.serviceIds || [])
                      .map((id) => state.services.find((s) => s.id === id)?.name)
                      .filter(Boolean);

                    return (
                      <tr key={res.id}>
                        <td>
                          <div className="table-primary-text">{cust?.fullName || 'VIP Guest'}</div>
                          <div className="table-sub-text">{cust?.membershipLevel || 'VIP'}</div>
                        </td>
                        <td>
                          <div className="table-primary-text">{room?.name || '—'}</div>
                          <div className="table-sub-text tabular-nums">{room?.roomNumber}</div>
                        </td>
                        <td className="tabular-nums">
                          <div>{formatDisplayDate(res.date)}</div>
                          <div className="table-sub-text">{res.startTime} – {res.endTime}</div>
                        </td>
                        <td className="tabular-nums">{res.guestCount}</td>
                        <td>
                          {assignedNames.length === 0 ? (
                            <span className="table-sub-text">{t('reservations.roomOnly')}</span>
                          ) : (
                            <span className="table-sub-text">
                              {assignedNames.slice(0, 2).join(', ')}
                              {assignedNames.length > 2 ? ` +${assignedNames.length - 2}` : ''}
                            </span>
                          )}
                        </td>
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
                              title="Edit Reservation"
                              aria-label="Edit Reservation"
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
                              title="Delete Reservation"
                              aria-label="Delete Reservation"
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
        title={editingRes ? 'Edit Reservation' : 'Create Private Reservation'}
        size="wide"
        footer={
          <div style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
            <div className="tabular-nums" style={{ fontSize: '0.9rem' }}>
              Estimated Total:{' '}
              <strong style={{ color: 'var(--gold-primary)' }}>
                {formatMoney(estimatedTotal, currency)}
              </strong>
            </div>
            <div style={{ display: 'flex', gap: 10 }}>
              <button type="button" className="btn btn-secondary" onClick={() => setModalOpen(false)}>
                Cancel
              </button>
              <button type="submit" form="reservation-form" className="btn btn-primary">
                {editingRes ? 'Update Reservation' : 'Confirm Reservation'}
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
              <label className="form-label">VIP Customer <span className="form-required">*</span></label>
              <select
                className={`form-control ${errors.customerId ? 'has-error' : ''}`}
                value={form.customerId}
                onChange={(e) => setForm({ ...form, customerId: e.target.value })}
              >
                {state.customers.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.fullName} ({c.membershipLevel} · {c.membershipId})
                  </option>
                ))}
              </select>
              {errors.customerId && <span className="form-error">{errors.customerId}</span>}
            </div>

            <div className="form-field">
              <label className="form-label">Private Room <span className="form-required">*</span></label>
              <select
                className={`form-control ${errors.roomId ? 'has-error' : ''}`}
                value={form.roomId}
                onChange={(e) => setForm({ ...form, roomId: e.target.value })}
              >
                {state.rooms.map((rm) => (
                  <option key={rm.id} value={rm.id}>
                    {rm.name} ({rm.roomNumber} · Max {rm.capacity} · {formatMoney(rm.price, currency, true)})
                  </option>
                ))}
              </select>
              {errors.roomId && <span className="form-error">{errors.roomId}</span>}
            </div>
          </div>

          <div className="form-grid-3">
            <div className="form-field">
              <label className="form-label">Date <span className="form-required">*</span></label>
              <input
                type="date"
                className={`form-control ${errors.date ? 'has-error' : ''}`}
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
              />
              {errors.date && <span className="form-error">{errors.date}</span>}
            </div>

            <div className="form-field">
              <label className="form-label">Start Time <span className="form-required">*</span></label>
              <input
                type="time"
                className={`form-control ${errors.startTime ? 'has-error' : ''}`}
                value={form.startTime}
                onChange={(e) => setForm({ ...form, startTime: e.target.value })}
              />
              {errors.startTime && <span className="form-error">{errors.startTime}</span>}
            </div>

            <div className="form-field">
              <label className="form-label">End Time <span className="form-required">*</span></label>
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
                <span>Guest Count <span className="form-required">*</span></span>
                {selectedRoom && <span className="table-sub-text">Max {selectedRoom.capacity}</span>}
              </label>
              <input
                type="number"
                min="1"
                max={selectedRoom?.capacity || 50}
                className={`form-control ${errors.guestCount ? 'has-error' : ''}`}
                value={form.guestCount}
                onChange={(e) => setForm({ ...form, guestCount: e.target.value })}
              />
              {errors.guestCount && <span className="form-error">{errors.guestCount}</span>}
            </div>

            <div className="form-field">
              <label className="form-label">Status</label>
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
            <label className="form-label">Exclusive VIP Services (Optional)</label>
            <div className="service-checklist">
              {state.services.map((srv) => {
                const selected = form.serviceIds.includes(srv.id);
                return (
                  <label
                    key={srv.id}
                    className={`service-check-item ${selected ? 'selected' : ''}`}
                  >
                    <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <input
                        type="checkbox"
                        checked={selected}
                        onChange={() => toggleService(srv.id)}
                      />
                      <span>{srv.name}</span>
                    </span>
                    <span className="tabular-nums" style={{ color: 'var(--gold-primary)', fontWeight: 600 }}>
                      {formatMoney(srv.price, currency, true)}
                    </span>
                  </label>
                );
              })}
            </div>
          </div>

          <div className="form-field">
            <label className="form-label">Special Requests & Dietary Notes</label>
            <textarea
              className="form-control"
              value={form.specialRequests}
              onChange={(e) => setForm({ ...form, specialRequests: e.target.value })}
              placeholder="Floral arrangements, vintage wine decanting, dietary allergies..."
            />
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        title="Delete Reservation"
        message="Are you sure you want to permanently remove this reservation record?"
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          onDeleteReservation(deleteTarget.id);
          setDeleteTarget(null);
        }}
      />
    </div>
  );
}
