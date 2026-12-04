import React, { useMemo, useState } from 'react';
import Icon from '../components/Icon';
import Modal from '../components/Modal';
import ConfirmDialog from '../components/ConfirmDialog';
import { formatDisplayDate, formatMoney } from '../data/formatters';
import { getTodayISO } from '../data/seedData';

const LEVEL_BADGE = {
  GOLD: 'badge-gold',
  PLATINUM: 'badge-platinum',
  DIAMOND: 'badge-diamond'
};

const EMPTY_FORM = {
  fullName: '',
  phone: '',
  email: '',
  membershipId: '',
  membershipLevel: 'GOLD',
  registrationDate: getTodayISO(),
  notes: ''
};

export default function CustomersPage({
  state,
  t,
  onSaveCustomer,
  onDeleteCustomer,
  onAddVisit
}) {
  const [search, setSearch] = useState('');
  const [tierFilter, setTierFilter] = useState('ALL');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [profileCustomerId, setProfileCustomerId] = useState(null);
  const [profileTab, setProfileTab] = useState('visits');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [visitForm, setVisitForm] = useState({
    date: getTodayISO(),
    roomName: state.rooms[0]?.name || 'Main VIP Salon',
    guests: 4,
    notes: ''
  });

  const currency = state.settings.currency;

  const enrichedCustomers = useMemo(() => {
    return state.customers.map((cust) => {
      const visits = state.visits.filter((v) => v.customerId === cust.id);
      const completedResCount = state.reservations.filter(
        (r) => r.customerId === cust.id && r.status === 'Completed'
      ).length;
      const totalSpending = state.transactions
        .filter((tx) => tx.customerId === cust.id)
        .reduce((sum, tx) => sum + Number(tx.amount || 0), 0);

      return {
        ...cust,
        totalVisits: Math.max(visits.length, completedResCount),
        totalSpending
      };
    });
  }, [state.customers, state.visits, state.reservations, state.transactions]);

  const filteredCustomers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return enrichedCustomers.filter((c) => {
      const matchesTier = tierFilter === 'ALL' || c.membershipLevel === tierFilter;
      const matchesSearch =
        !q ||
        c.fullName.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        c.phone.toLowerCase().includes(q) ||
        c.membershipId.toLowerCase().includes(q);
      return matchesTier && matchesSearch;
    });
  }, [enrichedCustomers, search, tierFilter]);

  const openCreateModal = () => {
    const nextNumber = 1001 + state.customers.length;
    setEditingCustomer(null);
    setForm({
      ...EMPTY_FORM,
      membershipId: `VIP-${nextNumber}`,
      registrationDate: getTodayISO()
    });
    setErrors({});
    setModalOpen(true);
  };

  const openEditModal = (customer) => {
    setEditingCustomer(customer);
    setForm({
      fullName: customer.fullName,
      phone: customer.phone,
      email: customer.email,
      membershipId: customer.membershipId,
      membershipLevel: customer.membershipLevel,
      registrationDate: customer.registrationDate,
      notes: customer.notes || ''
    });
    setErrors({});
    setModalOpen(true);
  };

  const validateForm = () => {
    const next = {};
    if (!form.fullName.trim()) next.fullName = 'Full name is required.';
    if (!form.phone.trim() || form.phone.replace(/\D/g, '').length < 9) {
      next.phone = 'Valid phone number is required.';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      next.email = 'Valid email address is required.';
    }
    if (!form.membershipId.trim()) {
      next.membershipId = 'Membership ID is required.';
    } else if (
      state.customers.some(
        (c) =>
          c.membershipId.toLowerCase() === form.membershipId.trim().toLowerCase() &&
          c.id !== editingCustomer?.id
      )
    ) {
      next.membershipId = 'This Membership ID is already assigned.';
    }
    if (!form.registrationDate) next.registrationDate = 'Registration date is required.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validateForm()) return;
    onSaveCustomer({
      id: editingCustomer?.id || null,
      ...form,
      fullName: form.fullName.trim(),
      phone: form.phone.trim(),
      email: form.email.trim(),
      membershipId: form.membershipId.trim().toUpperCase()
    });
    setModalOpen(false);
  };

  const activeProfile = useMemo(
    () => enrichedCustomers.find((c) => c.id === profileCustomerId) || null,
    [enrichedCustomers, profileCustomerId]
  );

  const profileVisits = useMemo(
    () => state.visits.filter((v) => v.customerId === profileCustomerId),
    [state.visits, profileCustomerId]
  );

  const profileReservations = useMemo(
    () => state.reservations.filter((r) => r.customerId === profileCustomerId),
    [state.reservations, profileCustomerId]
  );

  const profileTransactions = useMemo(
    () => state.transactions.filter((tx) => tx.customerId === profileCustomerId),
    [state.transactions, profileCustomerId]
  );

  const handleLogVisit = (e) => {
    e.preventDefault();
    if (!activeProfile) return;
    onAddVisit({
      customerId: activeProfile.id,
      date: visitForm.date || getTodayISO(),
      roomName: visitForm.roomName,
      guests: Number(visitForm.guests) || 2,
      notes: visitForm.notes.trim() || 'VIP dining visit recorded by concierge.'
    });
    setVisitForm((prev) => ({ ...prev, notes: '' }));
  };

  return (
    <div className="page-stack">
      <div className="section-header-row">
        <div>
          <h2 className="section-heading">{t('customers.heading')}</h2>
          <p className="section-desc">{t('customers.desc')}</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={openCreateModal}>
          <Icon name="plus" size={16} />
          <span>{t('customers.addBtn')}</span>
        </button>
      </div>

      <div className="panel">
        <div className="panel-body padded">
          <div className="toolbar">
            <div className="toolbar-left">
              <div className="search-box">
                <span className="input-icon-left">
                  <Icon name="search" size={16} />
                </span>
                <input
                  type="text"
                  className="form-control with-icon-left"
                  placeholder={t('customers.searchPh')}
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>

              <div className="filter-pills">
                {['ALL', 'DIAMOND', 'PLATINUM', 'GOLD'].map((tier) => (
                  <button
                    key={tier}
                    type="button"
                    className={`filter-pill ${tierFilter === tier ? 'active' : ''}`}
                    onClick={() => setTierFilter(tier)}
                  >
                    {tier === 'ALL' ? t('customers.allLevels') : tier}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {filteredCustomers.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">
                <Icon name="customers" size={22} />
              </div>
              <h4>{t('common.noData')}</h4>
              <p>{t('customers.searchPh')}</p>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => { setSearch(''); setTierFilter('ALL'); }}>
                {t('common.clear')}
              </button>
            </div>
          ) : (
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>{t('customers.member')}</th>
                    <th>{t('customers.memberId')}</th>
                    <th>{t('customers.level')}</th>
                    <th>{t('customers.contact')}</th>
                    <th>{t('customers.registered')}</th>
                    <th>{t('customers.visits')}</th>
                    <th>{t('customers.spending')}</th>
                    <th style={{ textAlign: 'right' }}>{t('common.actions')}</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredCustomers.map((customer) => (
                    <tr key={customer.id}>
                      <td>
                        <div className="table-primary-text">{customer.fullName}</div>
                        <div className="table-sub-text">{customer.email}</div>
                      </td>
                      <td className="tabular-nums" style={{ fontWeight: 600 }}>{customer.membershipId}</td>
                      <td>
                        <span className={`badge ${LEVEL_BADGE[customer.membershipLevel]}`}>
                          <span className="badge-dot" />
                          {customer.membershipLevel}
                        </span>
                      </td>
                      <td className="tabular-nums">{customer.phone}</td>
                      <td className="tabular-nums">{formatDisplayDate(customer.registrationDate)}</td>
                      <td className="tabular-nums">{customer.totalVisits}</td>
                      <td className="tabular-nums" style={{ fontWeight: 600, color: 'var(--gold-primary)' }}>
                        {formatMoney(customer.totalSpending, currency)}
                      </td>
                      <td>
                        <div className="row-actions">
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={() => {
                              setProfileCustomerId(customer.id);
                              setProfileTab('visits');
                            }}
                          >
                            {t('customers.profileBtn')}
                          </button>
                          <button
                            type="button"
                            className="btn-icon"
                            title="Edit Customer"
                            aria-label={`Edit ${customer.fullName}`}
                            onClick={() => openEditModal(customer)}
                          >
                            <Icon name="edit" size={15} />
                          </button>
                          <button
                            type="button"
                            className="btn-icon danger"
                            title="Delete Customer"
                            aria-label={`Delete ${customer.fullName}`}
                            onClick={() => setDeleteTarget(customer)}
                          >
                            <Icon name="trash" size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Add / Edit Customer Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingCustomer ? 'Edit VIP Customer' : 'Register New VIP Customer'}
        footer={
          <>
            <button type="button" className="btn btn-secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </button>
            <button type="submit" form="customer-form" className="btn btn-primary">
              {editingCustomer ? 'Save Changes' : 'Create VIP Member'}
            </button>
          </>
        }
      >
        <form id="customer-form" onSubmit={handleSubmit} className="auth-form" noValidate>
          <div className="form-field">
            <label className="form-label">Full Name <span className="form-required">*</span></label>
            <input
              type="text"
              className={`form-control ${errors.fullName ? 'has-error' : ''}`}
              value={form.fullName}
              onChange={(e) => setForm({ ...form, fullName: e.target.value })}
              placeholder="e.g. Timur Abdullaev"
            />
            {errors.fullName && <span className="form-error">{errors.fullName}</span>}
          </div>

          <div className="form-grid-2">
            <div className="form-field">
              <label className="form-label">Phone Number <span className="form-required">*</span></label>
              <input
                type="tel"
                className={`form-control ${errors.phone ? 'has-error' : ''}`}
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="+998 90 555 44 33"
              />
              {errors.phone && <span className="form-error">{errors.phone}</span>}
            </div>

            <div className="form-field">
              <label className="form-label">Email Address <span className="form-required">*</span></label>
              <input
                type="email"
                className={`form-control ${errors.email ? 'has-error' : ''}`}
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="vip@domain.uz"
              />
              {errors.email && <span className="form-error">{errors.email}</span>}
            </div>
          </div>

          <div className="form-grid-3">
            <div className="form-field">
              <label className="form-label">Membership ID <span className="form-required">*</span></label>
              <input
                type="text"
                className={`form-control ${errors.membershipId ? 'has-error' : ''}`}
                value={form.membershipId}
                onChange={(e) => setForm({ ...form, membershipId: e.target.value })}
              />
              {errors.membershipId && <span className="form-error">{errors.membershipId}</span>}
            </div>

            <div className="form-field">
              <label className="form-label">Membership Level</label>
              <select
                className="form-control"
                value={form.membershipLevel}
                onChange={(e) => setForm({ ...form, membershipLevel: e.target.value })}
              >
                <option value="GOLD">GOLD</option>
                <option value="PLATINUM">PLATINUM</option>
                <option value="DIAMOND">DIAMOND</option>
              </select>
            </div>

            <div className="form-field">
              <label className="form-label">Registration Date</label>
              <input
                type="date"
                className={`form-control ${errors.registrationDate ? 'has-error' : ''}`}
                value={form.registrationDate}
                onChange={(e) => setForm({ ...form, registrationDate: e.target.value })}
              />
              {errors.registrationDate && <span className="form-error">{errors.registrationDate}</span>}
            </div>
          </div>

          <div className="form-field">
            <label className="form-label">Concierge Preferences & Notes</label>
            <textarea
              className="form-control"
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              placeholder="Dietary preferences, favorite private room, preferred vintage..."
            />
          </div>
        </form>
      </Modal>

      {/* Customer Profile Modal (Visits, Reservations, Payments) */}
      <Modal
        isOpen={Boolean(activeProfile)}
        onClose={() => setProfileCustomerId(null)}
        title={activeProfile ? `${activeProfile.fullName} — VIP Dossier` : 'VIP Profile'}
        size="wide"
        footer={
          <button type="button" className="btn btn-primary" onClick={() => setProfileCustomerId(null)}>
            Close Dossier
          </button>
        }
      >
        {activeProfile && (
          <>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
                gap: 12,
                padding: 16,
                borderRadius: 'var(--radius-md)',
                backgroundColor: 'var(--bg-elevated)',
                border: '1px solid var(--border-gold)'
              }}
            >
              <div>
                <div className="table-sub-text">Membership ID</div>
                <div className="table-primary-text tabular-nums">{activeProfile.membershipId}</div>
              </div>
              <div>
                <div className="table-sub-text">Tier</div>
                <span className={`badge ${LEVEL_BADGE[activeProfile.membershipLevel]}`}>
                  {activeProfile.membershipLevel}
                </span>
              </div>
              <div>
                <div className="table-sub-text">Total Visits</div>
                <div className="table-primary-text tabular-nums">{activeProfile.totalVisits}</div>
              </div>
              <div>
                <div className="table-sub-text">Total Spending</div>
                <div className="table-primary-text tabular-nums" style={{ color: 'var(--gold-primary)' }}>
                  {formatMoney(activeProfile.totalSpending, currency)}
                </div>
              </div>
              <div>
                <div className="table-sub-text">Phone</div>
                <div className="tabular-nums" style={{ fontSize: '0.84rem' }}>{activeProfile.phone}</div>
              </div>
              <div>
                <div className="table-sub-text">Email</div>
                <div style={{ fontSize: '0.84rem', wordBreak: 'break-all' }}>{activeProfile.email}</div>
              </div>
            </div>

            {activeProfile.notes && (
              <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', fontStyle: 'italic' }}>
                Concierge Note: “{activeProfile.notes}”
              </div>
            )}

            <div className="tab-bar">
              <button
                type="button"
                className={`tab-btn ${profileTab === 'visits' ? 'active' : ''}`}
                onClick={() => setProfileTab('visits')}
              >
                {t('customers.visitsTab')} ({profileVisits.length})
              </button>
              <button
                type="button"
                className={`tab-btn ${profileTab === 'reservations' ? 'active' : ''}`}
                onClick={() => setProfileTab('reservations')}
              >
                {t('customers.reservationsTab')} ({profileReservations.length})
              </button>
              <button
                type="button"
                className={`tab-btn ${profileTab === 'payments' ? 'active' : ''}`}
                onClick={() => setProfileTab('payments')}
              >
                {t('customers.paymentsTab')} ({profileTransactions.length})
              </button>
            </div>

            {profileTab === 'visits' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <form
                  onSubmit={handleLogVisit}
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '1fr 1.2fr 0.7fr 1.5fr auto',
                    gap: 8,
                    alignItems: 'end'
                  }}
                >
                  <div className="form-field">
                    <label className="form-label">Visit Date</label>
                    <input
                      type="date"
                      className="form-control"
                      value={visitForm.date}
                      onChange={(e) => setVisitForm({ ...visitForm, date: e.target.value })}
                    />
                  </div>
                  <div className="form-field">
                    <label className="form-label">Salon / Area</label>
                    <select
                      className="form-control"
                      value={visitForm.roomName}
                      onChange={(e) => setVisitForm({ ...visitForm, roomName: e.target.value })}
                    >
                      {state.rooms.map((rm) => (
                        <option key={rm.id} value={rm.name}>{rm.name}</option>
                      ))}
                      <option value="Main VIP Dining Hall">Main VIP Dining Hall</option>
                    </select>
                  </div>
                  <div className="form-field">
                    <label className="form-label">Guests</label>
                    <input
                      type="number"
                      min="1"
                      max="30"
                      className="form-control"
                      value={visitForm.guests}
                      onChange={(e) => setVisitForm({ ...visitForm, guests: e.target.value })}
                    />
                  </div>
                  <div className="form-field">
                    <label className="form-label">Visit Notes</label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="Highlights or feedback"
                      value={visitForm.notes}
                      onChange={(e) => setVisitForm({ ...visitForm, notes: e.target.value })}
                    />
                  </div>
                  <button type="submit" className="btn btn-secondary">Log Visit</button>
                </form>

                {profileVisits.length === 0 ? (
                  <p className="table-sub-text">No visits logged yet for this member.</p>
                ) : (
                  <div className="feed-list">
                    {profileVisits.map((v) => (
                      <div key={v.id} className="feed-item">
                        <span className="feed-dot" />
                        <div>
                          <div className="feed-text">
                            <strong>{v.roomName}</strong> · {v.guests} guests ({formatDisplayDate(v.date)})
                          </div>
                          <div className="feed-time">{v.notes}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {profileTab === 'reservations' && (
              <div className="table-wrap">
                {profileReservations.length === 0 ? (
                  <p className="table-sub-text">No reservations on record.</p>
                ) : (
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Date & Time</th>
                        <th>Private Room</th>
                        <th>Guests</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {profileReservations.map((r) => {
                        const room = state.rooms.find((rm) => rm.id === r.roomId);
                        return (
                          <tr key={r.id}>
                            <td className="tabular-nums">
                              {formatDisplayDate(r.date)} · {r.startTime}–{r.endTime}
                            </td>
                            <td>{room?.name || '—'}</td>
                            <td className="tabular-nums">{r.guestCount}</td>
                            <td><span className="badge badge-neutral">{r.status}</span></td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                )}
              </div>
            )}

            {profileTab === 'payments' && (
              <div className="table-wrap">
                {profileTransactions.length === 0 ? (
                  <p className="table-sub-text">No transactions recorded yet.</p>
                ) : (
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Date</th>
                        <th>Method</th>
                        <th>Notes</th>
                        <th style={{ textAlign: 'right' }}>Amount</th>
                      </tr>
                    </thead>
                    <tbody>
                      {profileTransactions.map((tx) => (
                        <tr key={tx.id}>
                          <td className="tabular-nums">{formatDisplayDate(tx.date)}</td>
                          <td>{tx.method}</td>
                          <td>{tx.notes || '—'}</td>
                          <td className="tabular-nums" style={{ textAlign: 'right', fontWeight: 600, color: 'var(--gold-primary)' }}>
                            {formatMoney(tx.amount, currency)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            )}
          </>
        )}
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        title="Remove VIP Member"
        message={
          deleteTarget
            ? `Are you sure you want to remove ${deleteTarget.fullName} (${deleteTarget.membershipId})? Existing financial ledger entries will remain archived.`
            : ''
        }
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          onDeleteCustomer(deleteTarget.id);
          setDeleteTarget(null);
        }}
      />
    </div>
  );
}
