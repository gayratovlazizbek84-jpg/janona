import React, { useMemo, useState } from 'react';
import Icon from '../components/Icon';
import Modal from '../components/Modal';
import ConfirmDialog from '../components/ConfirmDialog';

const ADMIN_ROLES = ['Super Admin', 'Club Manager', 'VIP Concierge', 'Finance Officer'];

const EMPTY_ADMIN = {
  firstName: '',
  lastName: '',
  username: '',
  email: '',
  phone: '',
  password: '',
  role: 'Club Manager',
  status: 'Active'
};

export default function AdminPanelPage({
  state,
  currentUser,
  t,
  onSaveAdminUser,
  onDeleteAdminUser,
  onToggleAdminStatus,
  onClearActivities,
  onExportBackup,
  onImportBackup,
  onDispatchBillToStaff
}) {
  const [search, setSearch] = useState('');
  const [logFilter, setLogFilter] = useState('ALL');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [form, setForm] = useState(EMPTY_ADMIN);
  const [errors, setErrors] = useState({});
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [confirmClearLog, setConfirmClearLog] = useState(false);
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');

  const handleUnlock = (e) => {
    e.preventDefault();
    if (pinInput.trim() === '123456') {
      setIsUnlocked(true);
      setPinError('');
    } else {
      setPinError("Noto'g'ri parol! Admin panel paroli: 123456");
    }
  };

  const stats = useMemo(() => {
    const activeAdmins = state.users.filter((u) => (u.status || 'Active') === 'Active').length;
    const totalRecords =
      state.customers.length +
      state.rooms.length +
      state.reservations.length +
      state.services.length +
      state.transactions.length;
    return {
      totalAdmins: state.users.length,
      activeAdmins,
      totalRecords,
      auditEvents: state.activities.length
    };
  }, [state]);

  const filteredUsers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.users.filter(
      (u) =>
        !q ||
        `${u.firstName} ${u.lastName}`.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        (u.role || '').toLowerCase().includes(q)
    );
  }, [state.users, search]);

  const filteredActivities = useMemo(() => {
    return state.activities.filter((a) => logFilter === 'ALL' || a.type === logFilter);
  }, [state.activities, logFilter]);

  const openCreateModal = () => {
    setEditingUser(null);
    setForm(EMPTY_ADMIN);
    setErrors({});
    setModalOpen(true);
  };

  const openEditModal = (user) => {
    setEditingUser(user);
    setForm({
      firstName: user.firstName,
      lastName: user.lastName,
      username: user.username || '',
      email: user.email,
      phone: user.phone || '',
      password: user.password || '',
      role: user.role || 'Club Manager',
      status: user.status || 'Active'
    });
    setErrors({});
    setModalOpen(true);
  };

  const validate = () => {
    const next = {};
    if (!form.firstName.trim()) next.firstName = t('common.required');
    if (!form.lastName.trim()) next.lastName = t('common.required');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      next.email = 'Valid email required';
    } else if (
      state.users.some(
        (u) => u.email.toLowerCase() === form.email.trim().toLowerCase() && u.id !== editingUser?.id
      )
    ) {
      next.email = 'Email already in use';
    }
    if (!editingUser && (!form.password || form.password.length < 6)) {
      next.password = 'Min 6 characters';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    onSaveAdminUser({
      id: editingUser?.id || null,
      ...form,
      firstName: form.firstName.trim(),
      lastName: form.lastName.trim(),
      username: form.username.trim() || form.email.trim().split('@')[0],
      email: form.email.trim(),
      phone: form.phone.trim()
    });
    setModalOpen(false);
  };

  const handleFileImport = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      onImportBackup(String(reader.result || ''));
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  if (!isUnlocked) {
    return (
      <div className="page-stack" style={{ alignItems: 'center', justifyContent: 'center', minHeight: '62vh' }}>
        <div className="panel" style={{ width: '100%', maxWidth: 420, padding: 28, border: '1px solid var(--border-gold)' }}>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: 10, marginBottom: 20 }}>
            <div className="luxury-banner-emblem">
              <Icon name="lock" size={24} />
            </div>
            <h2 className="panel-title" style={{ fontSize: '1.55rem' }}>{t('nav.adminPanel')}</h2>
            <p className="panel-subtitle">Admin panelga kirish uchun parolni kiriting</p>
          </div>

          {pinError && (
            <div className="auth-alert error" role="alert">
              <Icon name="alert" size={16} />
              <span>{pinError}</span>
            </div>
          )}

          <form onSubmit={handleUnlock} className="auth-form">
            <div className="form-field">
              <label className="form-label">Admin Parol</label>
              <input
                type="password"
                className="form-control"
                placeholder="•••••"
                value={pinInput}
                onChange={(e) => {
                  setPinInput(e.target.value);
                  if (pinError) setPinError('');
                }}
                autoFocus
              />
            </div>
            <button type="submit" className="btn btn-gold-gradient" style={{ width: '100%', padding: '11px' }}>
              Kirish
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="page-stack">
      <div className="section-header-row">
        <div>
          <h2 className="section-heading">{t('adminPanel.heading')}</h2>
          <p className="section-desc">{t('adminPanel.desc')}</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={openCreateModal}>
          <Icon name="plus" size={16} />
          <span>{t('adminPanel.addAdminBtn')}</span>
        </button>
      </div>

      {/* Admin KPI Summary */}
      <section className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">{t('adminPanel.totalAdmins')}</span>
            <span className="kpi-icon"><Icon name="shield" size={18} /></span>
          </div>
          <div className="kpi-value tabular-nums">{stats.totalAdmins}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">{t('adminPanel.activeAdmins')}</span>
            <span className="kpi-icon"><Icon name="check" size={18} /></span>
          </div>
          <div className="kpi-value tabular-nums">{stats.activeAdmins}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">{t('adminPanel.dbRecords')}</span>
            <span className="kpi-icon"><Icon name="reports" size={18} /></span>
          </div>
          <div className="kpi-value tabular-nums">{stats.totalRecords}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">{t('adminPanel.auditEvents')}</span>
            <span className="kpi-icon"><Icon name="clock" size={18} /></span>
          </div>
          <div className="kpi-value tabular-nums">{stats.auditEvents}</div>
        </div>
      </section>

      {/* Mijozlardan Hisob So'rovlari (Bill Requests -> Dispatch to Staff) */}
      <div className="panel" style={{ borderColor: 'var(--border-gold)' }}>
        <div className="panel-header">
          <div>
            <h2 className="panel-title">Mijozlardan Hisob (Shot) So‘rovlari</h2>
            <p className="panel-subtitle">Mijoz shotni so‘raganda shu yerda ko‘rinadi — ishchilarga yetkazing</p>
          </div>
        </div>
        <div className="panel-body">
          {(state.billRequests || []).length === 0 ? (
            <p className="table-sub-text">Hozircha hisob so‘rovlari yo‘q.</p>
          ) : (
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Stol</th>
                    <th>Mijoz</th>
                    <th>Summa</th>
                    <th>Vaqt</th>
                    <th>Holati</th>
                    <th style={{ textAlign: 'right' }}>Amal</th>
                  </tr>
                </thead>
                <tbody>
                  {(state.billRequests || []).map((req) => (
                    <tr key={req.id}>
                      <td className="table-primary-text">{req.tableNumber}</td>
                      <td>{req.guestName}</td>
                      <td className="tabular-nums" style={{ color: 'var(--gold-light)', fontWeight: 700 }}>
                        {Number(req.amount || 0).toLocaleString('uz-UZ')} UZS
                      </td>
                      <td className="tabular-nums">{req.createdAt}</td>
                      <td>
                        <span
                          className={`badge ${
                            req.status === 'PendingAdmin'
                              ? 'badge-warning'
                              : req.status === 'SentToStaff'
                              ? 'badge-info'
                              : 'badge-success'
                          }`}
                        >
                          {req.status === 'PendingAdmin'
                            ? 'Admin kutmoqda'
                            : req.status === 'SentToStaff'
                            ? 'Ishchilarga yuborildi'
                            : 'Yopilgan'}
                        </span>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        {req.status === 'PendingAdmin' ? (
                          <button
                            type="button"
                            className="btn btn-gold-gradient btn-sm"
                            onClick={() => onDispatchBillToStaff(req.id)}
                          >
                            Ishchilarga yetkazish
                          </button>
                        ) : (
                          <span className="table-sub-text">—</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Staff / Admin Users Management */}
      <div className="panel">
        <div className="panel-header">
          <div>
            <h2 className="panel-title">{t('adminPanel.usersTitle')}</h2>
            <p className="panel-subtitle">{t('adminPanel.usersSub')}</p>
          </div>
          <div className="search-box" style={{ maxWidth: 280 }}>
            <span className="input-icon-left"><Icon name="search" size={15} /></span>
            <input
              type="text"
              className="form-control with-icon-left"
              placeholder={`${t('common.search')}...`}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>
        <div className="panel-body">
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>{t('customers.member')}</th>
                  <th>{t('customers.contact')}</th>
                  <th>{t('adminPanel.roleCol')}</th>
                  <th>{t('adminPanel.accountStatus')}</th>
                  <th style={{ textAlign: 'right' }}>{t('common.actions')}</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map((user) => {
                  const isSelf = user.id === currentUser.userId;
                  const isActive = (user.status || 'Active') === 'Active';
                  return (
                    <tr key={user.id}>
                      <td>
                        <div className="table-primary-text">
                          {user.firstName} {user.lastName} {isSelf ? '(You)' : ''}
                        </div>
                        <div className="table-sub-text">{user.email}</div>
                      </td>
                      <td className="tabular-nums">{user.phone || '—'}</td>
                      <td>
                        <span className="badge badge-gold">{user.role || 'Admin'}</span>
                      </td>
                      <td>
                        <span className={`badge ${isActive ? 'badge-success' : 'badge-danger'}`}>
                          <span className="badge-dot" />
                          {isActive ? t('common.active') : t('common.inactive')}
                        </span>
                      </td>
                      <td>
                        <div className="row-actions">
                          {!isSelf && (
                            <button
                              type="button"
                              className="btn btn-secondary btn-sm"
                              onClick={() => onToggleAdminStatus(user.id)}
                            >
                              {t('adminPanel.toggleStatus')}
                            </button>
                          )}
                          <button
                            type="button"
                            className="btn-icon"
                            onClick={() => openEditModal(user)}
                            aria-label={t('common.edit')}
                          >
                            <Icon name="edit" size={15} />
                          </button>
                          {!isSelf && (
                            <button
                              type="button"
                              className="btn-icon danger"
                              onClick={() => setDeleteTarget(user)}
                              aria-label={t('common.delete')}
                            >
                              <Icon name="trash" size={15} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Audit Log & JSON Backup */}
      <section className="settings-grid">
        <div className="panel">
          <div className="panel-header">
            <div>
              <h2 className="panel-title">{t('adminPanel.auditTitle')}</h2>
              <p className="panel-subtitle">{t('adminPanel.auditSub')}</p>
            </div>
            <button
              type="button"
              className="btn btn-danger btn-sm"
              disabled={state.activities.length === 0}
              onClick={() => setConfirmClearLog(true)}
            >
              {t('adminPanel.clearLogBtn')}
            </button>
          </div>
          <div className="panel-body">
            <div className="filter-pills" style={{ marginBottom: 14 }}>
              {['ALL', 'reservation', 'payment', 'customer', 'room', 'service', 'admin'].map((type) => (
                <button
                  key={type}
                  type="button"
                  className={`filter-pill ${logFilter === type ? 'active' : ''}`}
                  onClick={() => setLogFilter(type)}
                >
                  {type === 'ALL' ? t('common.all') : type}
                </button>
              ))}
            </div>

            <div className="feed-list" style={{ maxHeight: 320, overflowY: 'auto' }}>
              {filteredActivities.length === 0 ? (
                <p className="table-sub-text">{t('common.noData')}</p>
              ) : (
                filteredActivities.map((act) => (
                  <div key={act.id} className="feed-item">
                    <span className="feed-dot" />
                    <div>
                      <div className="feed-text">{act.text}</div>
                      <div className="feed-time tabular-nums">
                        {act.timestamp} · {act.type}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        <div className="panel">
          <div className="panel-header">
            <div>
              <h2 className="panel-title">{t('adminPanel.backupTitle')}</h2>
              <p className="panel-subtitle">{t('adminPanel.backupSub')}</p>
            </div>
          </div>
          <div className="panel-body" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div className="quick-guide-grid">
              <div className="quick-guide-item">
                <strong>VIP Customers</strong>
                <span className="tabular-nums">{state.customers.length}</span>
              </div>
              <div className="quick-guide-item">
                <strong>Private Rooms</strong>
                <span className="tabular-nums">{state.rooms.length}</span>
              </div>
              <div className="quick-guide-item">
                <strong>Reservations</strong>
                <span className="tabular-nums">{state.reservations.length}</span>
              </div>
              <div className="quick-guide-item">
                <strong>Transactions</strong>
                <span className="tabular-nums">{state.transactions.length}</span>
              </div>
            </div>

            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginTop: 6 }}>
              <button type="button" className="btn btn-primary" onClick={onExportBackup}>
                <Icon name="download" size={16} />
                <span>{t('adminPanel.exportBtn')}</span>
              </button>
              <label className="btn btn-secondary" style={{ cursor: 'pointer' }}>
                <Icon name="upload" size={16} />
                <span>{t('adminPanel.importBtn')}</span>
                <input type="file" accept="application/json" hidden onChange={handleFileImport} />
              </label>
            </div>
          </div>
        </div>
      </section>

      {/* Add / Edit Admin Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingUser ? t('common.edit') : t('adminPanel.addAdminBtn')}
        footer={
          <>
            <button type="button" className="btn btn-secondary" onClick={() => setModalOpen(false)}>
              {t('common.cancel')}
            </button>
            <button type="submit" form="admin-user-form" className="btn btn-primary">
              {t('common.save')}
            </button>
          </>
        }
      >
        <form id="admin-user-form" onSubmit={handleSubmit} className="auth-form" noValidate>
          <div className="form-grid-2">
            <div className="form-field">
              <label className="form-label">{t('auth.firstName')} *</label>
              <input
                type="text"
                className={`form-control ${errors.firstName ? 'has-error' : ''}`}
                value={form.firstName}
                onChange={(e) => setForm({ ...form, firstName: e.target.value })}
              />
              {errors.firstName && <span className="form-error">{errors.firstName}</span>}
            </div>
            <div className="form-field">
              <label className="form-label">{t('auth.lastName')} *</label>
              <input
                type="text"
                className={`form-control ${errors.lastName ? 'has-error' : ''}`}
                value={form.lastName}
                onChange={(e) => setForm({ ...form, lastName: e.target.value })}
              />
              {errors.lastName && <span className="form-error">{errors.lastName}</span>}
            </div>
          </div>

          <div className="form-grid-2">
            <div className="form-field">
              <label className="form-label">{t('auth.email')} *</label>
              <input
                type="email"
                className={`form-control ${errors.email ? 'has-error' : ''}`}
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
              {errors.email && <span className="form-error">{errors.email}</span>}
            </div>
            <div className="form-field">
              <label className="form-label">{t('auth.phone')}</label>
              <input
                type="tel"
                className="form-control"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
              />
            </div>
          </div>

          <div className="form-grid-3">
            <div className="form-field">
              <label className="form-label">{t('adminPanel.roleCol')}</label>
              <select
                className="form-control"
                value={form.role}
                onChange={(e) => setForm({ ...form, role: e.target.value })}
              >
                {ADMIN_ROLES.map((r) => (
                  <option key={r} value={r}>{r}</option>
                ))}
              </select>
            </div>
            <div className="form-field">
              <label className="form-label">{t('adminPanel.accountStatus')}</label>
              <select
                className="form-control"
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
              >
                <option value="Active">{t('common.active')}</option>
                <option value="Disabled">{t('common.inactive')}</option>
              </select>
            </div>
            <div className="form-field">
              <label className="form-label">
                {t('auth.password')} {editingUser ? '(Optional)' : '*'}
              </label>
              <input
                type="password"
                className={`form-control ${errors.password ? 'has-error' : ''}`}
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
              />
              {errors.password && <span className="form-error">{errors.password}</span>}
            </div>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        title={t('common.confirmDelete')}
        message={
          deleteTarget
            ? `${deleteTarget.firstName} ${deleteTarget.lastName} (${deleteTarget.email})?`
            : ''
        }
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          onDeleteAdminUser(deleteTarget.id);
          setDeleteTarget(null);
        }}
      />

      <ConfirmDialog
        isOpen={confirmClearLog}
        title={t('adminPanel.clearLogBtn')}
        message="Clear all recorded system activity logs?"
        confirmLabel={t('adminPanel.clearLogBtn')}
        onCancel={() => setConfirmClearLog(false)}
        onConfirm={() => {
          onClearActivities();
          setConfirmClearLog(false);
        }}
      />
    </div>
  );
}
