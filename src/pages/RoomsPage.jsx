import React, { useMemo, useState } from 'react';
import Icon from '../components/Icon';
import Modal from '../components/Modal';
import ConfirmDialog from '../components/ConfirmDialog';
import RoomArtwork from '../components/RoomArtwork';
import { ROOM_STATUSES, getTodayISO } from '../data/seedData';
import { formatDisplayDate, formatMoney } from '../data/formatters';

const ROOM_STATUS_BADGE = {
  Available: 'badge-success',
  Reserved: 'badge-info',
  Occupied: 'badge-warning',
  Maintenance: 'badge-danger'
};

const FILTER_ICON = {
  ALL: 'star',
  Available: 'calendar',
  Reserved: 'clock',
  Occupied: 'customers',
  Maintenance: 'settings'
};

const EMPTY_ROOM = {
  name: '',
  roomNumber: '',
  capacity: 8,
  price: 4500000,
  status: 'Available',
  styleTheme: 'sovereign',
  imageUrl: '/images/rooms/sovereign-salon.jpg',
  description: ''
};

export default function RoomsPage({
  state,
  t,
  onSaveRoom,
  onDeleteRoom,
  onQuickStatusChange,
  onReserveRoom
}) {
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [search, setSearch] = useState('');
  const [filterDate, setFilterDate] = useState(getTodayISO());
  const [modalOpen, setModalOpen] = useState(false);
  const [editingRoom, setEditingRoom] = useState(null);
  const [form, setForm] = useState(EMPTY_ROOM);
  const [errors, setErrors] = useState({});
  const [detailRoomId, setDetailRoomId] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const currency = state.settings.currency;
  const statusLabels = t('rooms.statusLabels') || {};

  const filteredRooms = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.rooms.filter((r) => {
      const matchesStatus = statusFilter === 'ALL' || r.status === statusFilter;
      const matchesQuery =
        !q ||
        r.name.toLowerCase().includes(q) ||
        r.roomNumber.toLowerCase().includes(q) ||
        (r.description || '').toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [state.rooms, statusFilter, search]);

  const openCreateModal = () => {
    setEditingRoom(null);
    setForm({
      ...EMPTY_ROOM,
      roomNumber: `PR-0${state.rooms.length + 1}`
    });
    setErrors({});
    setModalOpen(true);
  };

  const openEditModal = (room) => {
    setEditingRoom(room);
    setForm({
      name: room.name,
      roomNumber: room.roomNumber,
      capacity: room.capacity,
      price: room.price,
      status: room.status,
      styleTheme: room.styleTheme || 'sovereign',
      imageUrl: room.imageUrl || '',
      description: room.description || ''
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
    if (!form.roomNumber.trim()) next.roomNumber = t('common.required');
    if (!Number(form.capacity) || Number(form.capacity) < 1) {
      next.capacity = 'Min 1';
    }
    if (Number(form.price) < 0 || form.price === '') {
      next.price = t('common.required');
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    onSaveRoom({
      id: editingRoom?.id || null,
      ...form,
      name: form.name.trim(),
      roomNumber: form.roomNumber.trim().toUpperCase(),
      capacity: Number(form.capacity),
      price: Number(form.price)
    });
    setModalOpen(false);
  };

  const detailRoom = useMemo(
    () => state.rooms.find((r) => r.id === detailRoomId) || null,
    [state.rooms, detailRoomId]
  );

  const detailSchedules = useMemo(() => {
    if (!detailRoom) return [];
    return state.reservations
      .filter((res) => res.roomId === detailRoom.id)
      .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : a.startTime.localeCompare(b.startTime)));
  }, [detailRoom, state.reservations]);

  const headingParts = t('rooms.heading').split('VIP');

  return (
    <div className="page-stack">
      {/* Luxury Header matching uploaded VIP Xonalar screenshot */}
      <section className="luxury-section-banner">
        <div className="luxury-banner-left">
          <div className="luxury-banner-emblem">
            <Icon name="crown" size={24} />
          </div>
          <div>
            <h2 className="luxury-banner-title">
              {headingParts.length > 1 ? (
                <>
                  {headingParts[0]}
                  <span className="gold-word">VIP</span>
                  {headingParts[1]}
                </>
              ) : (
                t('rooms.heading')
              )}
            </h2>
            <p className="section-desc">{t('rooms.desc')}</p>
          </div>
        </div>

        <div className="rooms-header-controls">
          <input
            type="date"
            className="form-control"
            style={{ width: 'auto', padding: '8px 12px', fontSize: '0.84rem' }}
            value={filterDate}
            onChange={(e) => setFilterDate(e.target.value)}
            aria-label={t('common.date')}
          />

          <div className="search-box" style={{ minWidth: 210, maxWidth: 250 }}>
            <span className="input-icon-left">
              <Icon name="search" size={15} />
            </span>
            <input
              type="text"
              className="form-control with-icon-left"
              placeholder={t('rooms.searchPh')}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <button type="button" className="btn btn-gold-gradient btn-sm" onClick={openCreateModal}>
            <Icon name="plus" size={15} />
            <span>{t('rooms.addBtn')}</span>
          </button>
        </div>
      </section>

      {/* Filter Pills */}
      <div className="filter-pills">
        {['ALL', ...ROOM_STATUSES].map((st) => {
          const count = st === 'ALL' ? state.rooms.length : state.rooms.filter((r) => r.status === st).length;
          return (
            <button
              key={st}
              type="button"
              className={`luxury-filter-pill ${statusFilter === st ? 'active' : ''}`}
              onClick={() => setStatusFilter(st)}
            >
              <Icon name={FILTER_ICON[st] || 'star'} size={14} />
              <span>{st === 'ALL' ? t('rooms.allRooms') : statusLabels[st] || st} ({count})</span>
            </button>
          );
        })}
      </div>

      {/* 3-Column VIP Room Cards */}
      <section className="rooms-grid-3">
        {filteredRooms.map((room) => {
          const isAvailable = room.status === 'Available';
          const statusLabel = statusLabels[room.status] || room.status;

          return (
            <article
              key={room.id}
              className={`room-card ${isAvailable ? 'is-available' : 'is-booked'}`}
            >
              <div className="room-visual" style={{ height: 188 }}>
                <RoomArtwork
                  styleTheme={room.styleTheme}
                  imageUrl={room.imageUrl}
                  alt={room.name}
                />
                <span className="room-number-tag tabular-nums">{room.roomNumber}</span>
                <span className={`badge room-status-float ${ROOM_STATUS_BADGE[room.status] || 'badge-neutral'}`}>
                  <span className="badge-dot" />
                  {statusLabel}
                </span>
              </div>

              <div className="room-body" style={{ padding: '16px 18px 18px', gap: 10 }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ color: 'var(--gold-light)', display: 'grid', placeItems: 'center' }}>
                      <Icon name="crown" size={17} />
                    </span>
                    <h3 className="room-title" style={{ fontSize: '1.32rem' }}>{room.name}</h3>
                  </div>
                  <p className="room-desc" style={{ marginTop: 4 }}>
                    {room.description || 'Luxury private salon'}
                  </p>
                </div>

                <div className="room-meta-line tabular-nums">
                  <span className="room-meta-item">
                    <Icon name="customers" size={16} />
                    <strong>{room.capacity} {t('rooms.guestsUnit')}</strong>
                  </span>
                  <span className="room-meta-item">
                    <Icon name="coins" size={16} />
                    <strong style={{ color: 'var(--gold-light)' }}>
                      {formatMoney(room.price, currency)}
                    </strong>
                  </span>
                </div>

                <div className="room-actions" style={{ marginTop: 6 }}>
                  {isAvailable ? (
                    <button
                      type="button"
                      className="btn btn-gold-gradient btn-sm"
                      style={{ flex: 1 }}
                      onClick={() => onReserveRoom(room.id)}
                    >
                      <Icon name="calendar" size={14} />
                      <span>{t('rooms.reserveBtn')}</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      style={{ flex: 1, opacity: 0.78 }}
                      onClick={() => setDetailRoomId(room.id)}
                    >
                      <Icon name="clock" size={14} />
                      <span>{statusLabel}</span>
                    </button>
                  )}

                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    style={{ flex: 1 }}
                    onClick={() => setDetailRoomId(room.id)}
                  >
                    <Icon name="info" size={14} />
                    <span>{t('rooms.detailsBtn')}</span>
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </section>

      {/* Room Details, Schedule, Status & Edit/Delete Modal ("Batafsil") */}
      <Modal
        isOpen={Boolean(detailRoom)}
        onClose={() => setDetailRoomId(null)}
        title={detailRoom ? `${detailRoom.name} (${detailRoom.roomNumber})` : ''}
        size="wide"
        footer={
          detailRoom && (
            <div style={{ width: '100%', display: 'flex', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' }}>
              <div style={{ display: 'flex', gap: 8 }}>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => {
                    const target = detailRoom;
                    setDetailRoomId(null);
                    openEditModal(target);
                  }}
                >
                  <Icon name="edit" size={14} />
                  <span>{t('common.edit')}</span>
                </button>
                <button
                  type="button"
                  className="btn btn-danger btn-sm"
                  onClick={() => {
                    const target = detailRoom;
                    setDetailRoomId(null);
                    setDeleteTarget(target);
                  }}
                >
                  <Icon name="trash" size={14} />
                  <span>{t('common.delete')}</span>
                </button>
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <button type="button" className="btn btn-secondary btn-sm" onClick={() => setDetailRoomId(null)}>
                  {t('common.close')}
                </button>
                {detailRoom.status !== 'Maintenance' && (
                  <button
                    type="button"
                    className="btn btn-gold-gradient btn-sm"
                    onClick={() => {
                      const id = detailRoom.id;
                      setDetailRoomId(null);
                      onReserveRoom(id);
                    }}
                  >
                    <Icon name="calendar" size={14} />
                    <span>{t('rooms.reserveBtn')}</span>
                  </button>
                )}
              </div>
            </div>
          )
        }
      >
        {detailRoom && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div className="room-specs-pair tabular-nums">
              <div className="room-spec-box">
                <span className="room-spec-icon"><Icon name="customers" size={18} /></span>
                <div>
                  <div className="table-sub-text">{t('rooms.capacity')}</div>
                  <strong>{detailRoom.capacity} {t('rooms.guestsUnit')}</strong>
                </div>
              </div>
              <div className="room-spec-box">
                <span className="room-spec-icon"><Icon name="coins" size={18} /></span>
                <div>
                  <div className="table-sub-text">{t('rooms.price')}</div>
                  <strong style={{ color: 'var(--gold-light)' }}>{formatMoney(detailRoom.price, currency)}</strong>
                </div>
              </div>
            </div>

            <div className="room-status-bar">
              <span className="room-status-bar-label">
                <Icon name="tag" size={14} />
                <span>{t('rooms.roomStatus')}</span>
              </span>
              <select
                className="room-status-select"
                value={detailRoom.status}
                onChange={(e) => onQuickStatusChange(detailRoom.id, e.target.value)}
              >
                {ROOM_STATUSES.map((st) => (
                  <option key={st} value={st}>{statusLabels[st] || st}</option>
                ))}
              </select>
            </div>

            <div>
              <h4 style={{ fontSize: '0.92rem', marginBottom: 8 }}>{t('rooms.scheduleBtn')} ({detailSchedules.length})</h4>
              {detailSchedules.length === 0 ? (
                <p className="table-sub-text">{t('common.noData')}</p>
              ) : (
                <div className="table-wrap">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>{t('common.date')}</th>
                        <th>{t('reservations.dateTime')}</th>
                        <th>{t('reservations.vipGuest')}</th>
                        <th>{t('common.guests')}</th>
                        <th>{t('common.status')}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {detailSchedules.map((res) => {
                        const cust = state.customers.find((c) => c.id === res.customerId);
                        return (
                          <tr key={res.id}>
                            <td className="tabular-nums">{formatDisplayDate(res.date)}</td>
                            <td className="tabular-nums">{res.startTime} – {res.endTime}</td>
                            <td className="table-primary-text">{cust?.fullName || 'VIP Guest'}</td>
                            <td className="tabular-nums">{res.guestCount}</td>
                            <td><span className="badge badge-neutral">{res.status}</span></td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}
      </Modal>

      {/* Add / Edit Room Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingRoom ? `${t('common.edit')} — ${editingRoom.name}` : t('rooms.addBtn')}
        footer={
          <>
            <button type="button" className="btn btn-secondary" onClick={() => setModalOpen(false)}>
              {t('common.cancel')}
            </button>
            <button type="submit" form="room-form" className="btn btn-primary">
              {t('common.save')}
            </button>
          </>
        }
      >
        <form id="room-form" onSubmit={handleSubmit} className="auth-form" noValidate>
          <div className="form-grid-2">
            <div className="form-field">
              <label className="form-label">Room Name *</label>
              <input
                type="text"
                className={`form-control ${errors.name ? 'has-error' : ''}`}
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g. Zarafshon Zal"
              />
              {errors.name && <span className="form-error">{errors.name}</span>}
            </div>

            <div className="form-field">
              <label className="form-label">Room Number *</label>
              <input
                type="text"
                className={`form-control ${errors.roomNumber ? 'has-error' : ''}`}
                value={form.roomNumber}
                onChange={(e) => setForm({ ...form, roomNumber: e.target.value })}
                placeholder="PR-07"
              />
              {errors.roomNumber && <span className="form-error">{errors.roomNumber}</span>}
            </div>
          </div>

          <div className="form-grid-3">
            <div className="form-field">
              <label className="form-label">{t('rooms.capacity')} *</label>
              <input
                type="number"
                min="1"
                max="100"
                className={`form-control ${errors.capacity ? 'has-error' : ''}`}
                value={form.capacity}
                onChange={(e) => setForm({ ...form, capacity: e.target.value })}
              />
              {errors.capacity && <span className="form-error">{errors.capacity}</span>}
            </div>

            <div className="form-field">
              <label className="form-label">{t('rooms.price')} (UZS) *</label>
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

            <div className="form-field">
              <label className="form-label">{t('common.status')}</label>
              <select
                className="form-control"
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
              >
                {ROOM_STATUSES.map((st) => (
                  <option key={st} value={st}>{statusLabels[st] || st}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-grid-2" style={{ alignItems: 'end' }}>
            <div className="form-field">
              <label className="form-label">Image URL (Optional)</label>
              <input
                type="text"
                className="form-control"
                value={form.imageUrl}
                onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                placeholder="/images/rooms/sovereign-salon.jpg"
              />
            </div>

            <div className="form-field">
              <label className="btn btn-secondary" style={{ cursor: 'pointer', width: '100%' }}>
                <Icon name="upload" size={15} />
                <span>Upload Room Photo</span>
                <input type="file" accept="image/*" hidden onChange={handlePhotoUpload} />
              </label>
            </div>
          </div>

          <div className="form-field">
            <label className="form-label">{t('common.notes')}</label>
            <textarea
              className="form-control"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Signature amenities, acoustic privacy, dedicated bartender..."
            />
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        title={t('common.confirmDelete')}
        message={
          deleteTarget
            ? `${deleteTarget.name} (${deleteTarget.roomNumber})?`
            : ''
        }
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          onDeleteRoom(deleteTarget.id);
          setDeleteTarget(null);
        }}
      />
    </div>
  );
}
