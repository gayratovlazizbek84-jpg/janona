import React, { useMemo, useState } from 'react';
import Icon from '../components/Icon';
import Modal from '../components/Modal';
import ConfirmDialog from '../components/ConfirmDialog';
import RoomArtwork from '../components/RoomArtwork';
import { ROOM_STATUSES } from '../data/seedData';
import { formatDisplayDate, formatMoney } from '../data/formatters';

const ROOM_STATUS_BADGE = {
  Available: 'badge-success',
  Reserved: 'badge-info',
  Occupied: 'badge-warning',
  Maintenance: 'badge-danger'
};

const EMPTY_ROOM = {
  name: '',
  roomNumber: '',
  capacity: 8,
  price: 4500000,
  status: 'Available',
  styleTheme: 'sovereign',
  imageUrl: '',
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
  const [modalOpen, setModalOpen] = useState(false);
  const [editingRoom, setEditingRoom] = useState(null);
  const [form, setForm] = useState(EMPTY_ROOM);
  const [errors, setErrors] = useState({});
  const [scheduleRoom, setScheduleRoom] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const currency = state.settings.currency;

  const filteredRooms = useMemo(() => {
    return state.rooms.filter((r) => statusFilter === 'ALL' || r.status === statusFilter);
  }, [state.rooms, statusFilter]);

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

  const validate = () => {
    const next = {};
    if (!form.name.trim()) next.name = 'Room name is required.';
    if (!form.roomNumber.trim()) next.roomNumber = 'Room number is required.';
    if (!Number(form.capacity) || Number(form.capacity) < 1) {
      next.capacity = 'Capacity must be at least 1 guest.';
    }
    if (Number(form.price) < 0 || form.price === '') {
      next.price = 'Valid room rate is required.';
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

  const roomSchedules = useMemo(() => {
    if (!scheduleRoom) return [];
    return state.reservations
      .filter((res) => res.roomId === scheduleRoom.id)
      .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : a.startTime.localeCompare(b.startTime)));
  }, [scheduleRoom, state.reservations]);

  return (
    <div className="page-stack">
      <div className="section-header-row">
        <div>
          <h2 className="section-heading">{t('rooms.heading')}</h2>
          <p className="section-desc">{t('rooms.desc')}</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={openCreateModal}>
          <Icon name="plus" size={16} />
          <span>{t('rooms.addBtn')}</span>
        </button>
      </div>

      <div className="filter-pills">
        {['ALL', ...ROOM_STATUSES].map((st) => {
          const count = st === 'ALL' ? state.rooms.length : state.rooms.filter((r) => r.status === st).length;
          return (
            <button
              key={st}
              type="button"
              className={`filter-pill ${statusFilter === st ? 'active' : ''}`}
              onClick={() => setStatusFilter(st)}
            >
              {st === 'ALL' ? t('rooms.allRooms') : st} ({count})
            </button>
          );
        })}
      </div>

      <section className="rooms-grid">
        {filteredRooms.map((room) => {
          const upcomingCount = state.reservations.filter(
            (r) => r.roomId === room.id && r.status !== 'Cancelled' && r.status !== 'Completed'
          ).length;

          return (
            <article key={room.id} className="room-card">
              <div className="room-visual">
                <RoomArtwork
                  styleTheme={room.styleTheme}
                  imageUrl={room.imageUrl}
                  alt={room.name}
                />
                <span className="room-number-tag tabular-nums">{room.roomNumber}</span>
                <span className={`badge room-status-float ${ROOM_STATUS_BADGE[room.status] || 'badge-neutral'}`}>
                  <span className="badge-dot" />
                  {room.status}
                </span>
              </div>

              <div className="room-body">
                <div>
                  <h3 className="room-title">{room.name}</h3>
                  <p className="room-desc" style={{ marginTop: 6 }}>
                    {room.description || 'Luxury private salon with tailored concierge service.'}
                  </p>
                </div>

                <div className="room-specs tabular-nums">
                  <div>
                    <div className="table-sub-text">{t('rooms.capacity')}</div>
                    <strong>{room.capacity} {t('rooms.guestsUnit')}</strong>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div className="table-sub-text">{t('rooms.price')}</div>
                    <strong style={{ color: 'var(--gold-primary)' }}>
                      {formatMoney(room.price, currency)}
                    </strong>
                  </div>
                </div>

                <div className="form-field">
                  <label className="form-label">{t('rooms.roomStatus')}</label>
                  <select
                    className="form-control"
                    style={{ padding: '8px 10px', fontSize: '0.82rem' }}
                    value={room.status}
                    onChange={(e) => onQuickStatusChange(room.id, e.target.value)}
                  >
                    {ROOM_STATUSES.map((st) => (
                      <option key={st} value={st}>{st}</option>
                    ))}
                  </select>
                </div>

                <div className="room-actions">
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    style={{ flex: 1 }}
                    disabled={room.status === 'Maintenance'}
                    onClick={() => onReserveRoom(room.id)}
                  >
                    {t('rooms.reserveBtn')}
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => setScheduleRoom(room)}
                  >
                    {t('rooms.scheduleBtn')} ({upcomingCount})
                  </button>
                  <button
                    type="button"
                    className="btn-icon"
                    title="Edit Room"
                    aria-label={`Edit ${room.name}`}
                    onClick={() => openEditModal(room)}
                  >
                    <Icon name="edit" size={15} />
                  </button>
                  <button
                    type="button"
                    className="btn-icon danger"
                    title="Delete Room"
                    aria-label={`Delete ${room.name}`}
                    onClick={() => setDeleteTarget(room)}
                  >
                    <Icon name="trash" size={15} />
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </section>

      {/* Add / Edit Room Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingRoom ? `Edit ${editingRoom.name}` : 'Add Private Dining Room'}
        footer={
          <>
            <button type="button" className="btn btn-secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </button>
            <button type="submit" form="room-form" className="btn btn-primary">
              {editingRoom ? 'Save Room' : 'Create Room'}
            </button>
          </>
        }
      >
        <form id="room-form" onSubmit={handleSubmit} className="auth-form" noValidate>
          <div className="form-grid-2">
            <div className="form-field">
              <label className="form-label">Room Name <span className="form-required">*</span></label>
              <input
                type="text"
                className={`form-control ${errors.name ? 'has-error' : ''}`}
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g. Royal Gold Suite"
              />
              {errors.name && <span className="form-error">{errors.name}</span>}
            </div>

            <div className="form-field">
              <label className="form-label">Room Number <span className="form-required">*</span></label>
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
              <label className="form-label">Max Capacity <span className="form-required">*</span></label>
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

            <div className="form-field">
              <label className="form-label">Status</label>
              <select
                className="form-control"
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
              >
                {ROOM_STATUSES.map((st) => (
                  <option key={st} value={st}>{st}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-grid-2">
            <div className="form-field">
              <label className="form-label">Interior Visual Style</label>
              <select
                className="form-control"
                value={form.styleTheme}
                onChange={(e) => setForm({ ...form, styleTheme: e.target.value })}
              >
                <option value="sovereign">Sovereign Walnut & Gold</option>
                <option value="penthouse">Sky Penthouse Panoramic</option>
                <option value="vault">Imperial Wine Vault</option>
                <option value="atrium">Emerald Botanical Atrium</option>
                <option value="lounge">Silk Road Velvet Lounge</option>
                <option value="obsidian">Chef’s Obsidian Counter</option>
              </select>
            </div>

            <div className="form-field">
              <label className="form-label">Custom Image URL (Optional)</label>
              <input
                type="url"
                className="form-control"
                value={form.imageUrl}
                onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                placeholder="https://..."
              />
            </div>
          </div>

          <div className="form-field">
            <label className="form-label">Salon Description</label>
            <textarea
              className="form-control"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Signature amenities, acoustic privacy, dedicated bartender..."
            />
          </div>
        </form>
      </Modal>

      {/* Room Schedule Modal */}
      <Modal
        isOpen={Boolean(scheduleRoom)}
        onClose={() => setScheduleRoom(null)}
        title={scheduleRoom ? `${scheduleRoom.name} (${scheduleRoom.roomNumber}) — Schedule` : 'Schedule'}
        size="wide"
        footer={
          <>
            <button type="button" className="btn btn-secondary" onClick={() => setScheduleRoom(null)}>
              Close
            </button>
            {scheduleRoom && scheduleRoom.status !== 'Maintenance' && (
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  const id = scheduleRoom.id;
                  setScheduleRoom(null);
                  onReserveRoom(id);
                }}
              >
                Reserve This Room
              </button>
            )}
          </>
        }
      >
        {roomSchedules.length === 0 ? (
          <p className="table-sub-text">No reservations recorded for this room yet.</p>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Time Slot</th>
                  <th>VIP Customer</th>
                  <th>Guests</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {roomSchedules.map((res) => {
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
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        title="Delete Private Room"
        message={
          deleteTarget
            ? `Delete ${deleteTarget.name} (${deleteTarget.roomNumber})? Historical reservations referencing this salon will remain in the archive.`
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
