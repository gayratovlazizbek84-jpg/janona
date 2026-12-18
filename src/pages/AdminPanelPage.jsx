import React, { useMemo, useState } from 'react';
import Icon from '../components/Icon';
import Modal from '../components/Modal';
import ConfirmDialog from '../components/ConfirmDialog';
import { formatMoney } from '../data/formatters';
import { getTodayISO } from '../data/seedData';

const ADMIN_ROLES = ['Super Admin', 'Club Manager', 'VIP Concierge', 'Finance Officer'];
const EMPLOYEE_POSITIONS = [
  'Bosh Oshpaz (Head Chef)',
  'Oshpaz (Chef)',
  'Zal Menejeri',
  'Katta Ofitsiant',
  'Ofitsiant',
  'Barmen (Sommelier)',
  'Kassir',
  'Hostess',
  'Tozalovchi (Cleaner)'
];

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

const EMPTY_EMPLOYEE = {
  fullName: '',
  position: EMPLOYEE_POSITIONS[4],
  salary: 4500000,
  phone: '',
  shift: '10:00 – 22:00',
  hiredDate: getTodayISO(),
  status: 'Active'
};

export default function AdminPanelPage({
  state,
  currentUser,
  t,
  onSaveAdminUser,
  onDeleteAdminUser,
  onToggleAdminStatus,
  onSaveEmployee,
  onDeleteEmployee,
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
  const [emailInput, setEmailInput] = useState('');
  const [pinInput, setPinInput] = useState('');
  const [showPin, setShowPin] = useState(false);
  const [pinError, setPinError] = useState('');

  // Employees & Salaries state
  const [empSearch, setEmpSearch] = useState('');
  const [empPosFilter, setEmpPosFilter] = useState('ALL');
  const [empModalOpen, setEmpModalOpen] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState(null);
  const [empForm, setEmpForm] = useState(EMPTY_EMPLOYEE);
  const [empErrors, setEmpErrors] = useState({});
  const [deleteEmpTarget, setDeleteEmpTarget] = useState(null);

  const currency = state.settings.currency;
  const employees = state.employees || [];

  const handleUnlock = (e) => {
    e.preventDefault();
    const cleanEmail = emailInput.trim().toLowerCase();
    const matchedAdmin = (state.users || []).find(
      (u) =>
        u.email?.toLowerCase() === cleanEmail &&
        (u.role === 'Super Admin' ||
          u.role === 'General Director' ||
          cleanEmail === 'admin@janonaclub.uz' ||
          cleanEmail === 'admin@aureliaclub.uz')
    );
    const isFallbackAdminEmail =
      !matchedAdmin && (cleanEmail === 'admin@janonaclub.uz' || cleanEmail === 'admin@aureliaclub.uz');

    if (!cleanEmail || (!matchedAdmin && !isFallbackAdminEmail) || matchedAdmin?.status === 'Disabled') {
      setPinError(t('adminPanel.emailErr'));
      return;
    }

    if (pinInput.trim() !== '123456') {
      setPinError(t('adminPanel.pinErr'));
      return;
    }

    setIsUnlocked(true);
    setPinError('');
  };

  const stats = useMemo(() => {
    const activeAdmins = state.users.filter((u) => (u.status || 'Active') === 'Active').length;
    const totalPayroll = employees
      .filter((e) => (e.status || 'Active') === 'Active')
      .reduce((sum, e) => sum + Number(e.salary || 0), 0);
    return {
      totalAdmins: state.users.length,
      activeAdmins,
      totalEmployees: employees.length,
      totalPayroll,
      auditEvents: state.activities.length
    };
  }, [state, employees]);

  const filteredEmployees = useMemo(() => {
    const q = empSearch.trim().toLowerCase();
    return employees.filter((emp) => {
      const matchPos = empPosFilter === 'ALL' || emp.position === empPosFilter;
      const matchQ =
        !q ||
        emp.fullName.toLowerCase().includes(q) ||
        emp.position.toLowerCase().includes(q) ||
        (emp.phone || '').toLowerCase().includes(q);
      return matchPos && matchQ;
    });
  }, [employees, empSearch, empPosFilter]);

  const openCreateEmpModal = () => {
    setEditingEmployee(null);
    setEmpForm({ ...EMPTY_EMPLOYEE, hiredDate: getTodayISO() });
    setEmpErrors({});
    setEmpModalOpen(true);
  };

  const openEditEmpModal = (emp) => {
    setEditingEmployee(emp);
    setEmpForm({
      fullName: emp.fullName,
      position: emp.position,
      salary: emp.salary,
      phone: emp.phone || '',
      shift: emp.shift || '10:00 – 22:00',
      hiredDate: emp.hiredDate || getTodayISO(),
      status: emp.status || 'Active'
    });
    setEmpErrors({});
    setEmpModalOpen(true);
  };

  const handleEmpSubmit = (e) => {
    e.preventDefault();
    const next = {};
    if (!empForm.fullName.trim()) next.fullName = t('common.required');
    if (!empForm.position.trim()) next.position = t('common.required');
    if (empForm.salary === '' || Number(empForm.salary) < 0) next.salary = t('common.required');
    setEmpErrors(next);
    if (Object.keys(next).length > 0) return;
    onSaveEmployee({
      id: editingEmployee?.id || null,
      ...empForm,
      fullName: empForm.fullName.trim(),
      salary: Number(empForm.salary),
      phone: empForm.phone.trim()
    });
    setEmpModalOpen(false);
  };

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
            <p className="panel-subtitle">{t('adminPanel.pinTitle')}</p>
          </div>

          {pinError && (
            <div className="auth-alert error" role="alert">
              <Icon name="alert" size={16} />
              <span>{pinError}</span>
            </div>
          )}

          <form onSubmit={handleUnlock} className="auth-form">
            <div className="form-field">
              <label className="form-label" htmlFor="admin-unlock-email">
                {t('adminPanel.emailLabel')}
              </label>
              <div className="input-wrapper">
                <span className="input-icon-left">
                  <Icon name="mail" size={16} />
                </span>
                <input
                  id="admin-unlock-email"
                  type="email"
                  className="form-control with-icon-left"
                  placeholder="admin@janonaclub.uz"
                  value={emailInput}
                  onChange={(e) => {
                    setEmailInput(e.target.value);
                    if (pinError) setPinError('');
                  }}
                  autoFocus
                />
              </div>
            </div>
            <div className="form-field">
              <label className="form-label" htmlFor="admin-unlock-password">
                {t('adminPanel.pinLabel')}
              </label>
              <div className="input-wrapper">
                <span className="input-icon-left">
                  <Icon name="lock" size={16} />
                </span>
                <input
                  id="admin-unlock-password"
                  type={showPin ? 'text' : 'password'}
                  className="form-control with-icon-left with-icon-right"
                  placeholder="••••••"
                  value={pinInput}
                  onChange={(e) => {
                    setPinInput(e.target.value);
                    if (pinError) setPinError('');
                  }}
                />
                <button
                  type="button"
                  className="input-toggle-btn"
                  onClick={() => setShowPin((prev) => !prev)}
                  aria-label={showPin ? 'Hide password' : 'Show password'}
                >
                  <Icon name={showPin ? 'eyeOff' : 'eye'} size={16} />
                </button>
              </div>
            </div>
            <button type="submit" className="btn btn-gold-gradient" style={{ width: '100%', padding: '11px' }}>
              {t('adminPanel.pinBtn')}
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
            <span className="kpi-label">{t('adminPanel.totalEmployees')}</span>
            <span className="kpi-icon"><Icon name="customers" size={18} /></span>
          </div>
          <div className="kpi-value tabular-nums">{stats.totalEmployees}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">{t('adminPanel.payrollTotal')}</span>
            <span className="kpi-icon"><Icon name="coins" size={18} /></span>
          </div>
          <div className="kpi-value tabular-nums" style={{ fontSize: '1.45rem', color: 'var(--gold-light)' }}>
            {formatMoney(stats.totalPayroll, currency, true)}
          </div>
          <div className="kpi-meta tabular-nums">{formatMoney(stats.totalPayroll, currency)}</div>
        </div>
      </section>

      {/* Mijozlardan Hisob So'rovlari (Bill Requests -> Dispatch to Staff) */}
      <div className="panel" style={{ borderColor: 'var(--border-gold)' }}>
        <div className="panel-header">
          <div>
            <h2 className="panel-title">{t('adminPanel.billReqTitle')}</h2>
            <p className="panel-subtitle">{t('adminPanel.billReqSub')}</p>
          </div>
        </div>
        <div className="panel-body">
          {(state.billRequests || []).length === 0 ? (
            <p className="table-sub-text">{t('common.noData')}</p>
          ) : (
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>{t('staffPortal.tableCol')}</th>
                    <th>{t('staffPortal.clientCol')}</th>
                    <th>{t('common.amount')}</th>
                    <th>{t('clientPortal.timeLabel')}</th>
                    <th>{t('common.status')}</th>
                    <th style={{ textAlign: 'right' }}>{t('common.actions')}</th>
                  </tr>
                </thead>
                <tbody>
                  {(state.billRequests || []).map((req) => (
                    <tr key={req.id}>
                      <td className="table-primary-text">{req.tableNumber}</td>
                      <td>{req.guestName}</td>
                      <td className="tabular-nums" style={{ color: 'var(--gold-light)', fontWeight: 700 }}>
                        {formatMoney(req.amount || 0, currency)}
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
                            ? t('adminPanel.billPending')
                            : req.status === 'SentToStaff'
                            ? t('adminPanel.billSent')
                            : t('adminPanel.billDone')}
                        </span>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        {req.status === 'PendingAdmin' ? (
                          <button
                            type="button"
                            className="btn btn-gold-gradient btn-sm"
                            onClick={() => onDispatchBillToStaff(req.id)}
                          >
                            {t('adminPanel.billDispatchBtn')}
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

      {/* Xodimlar, Lavozimlar va Oylik Maoshlar */}
      <div className="panel" style={{ borderColor: 'var(--border-gold)' }}>
        <div className="panel-header">
          <div>
            <h2 className="panel-title">{t('adminPanel.empTitle')}</h2>
            <p className="panel-subtitle">{t('adminPanel.empSub')}</p>
          </div>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
            <div className="search-box" style={{ minWidth: 200, maxWidth: 240 }}>
              <span className="input-icon-left"><Icon name="search" size={15} /></span>
              <input
                type="text"
                className="form-control with-icon-left"
                placeholder={`${t('common.search')}...`}
                value={empSearch}
                onChange={(e) => setEmpSearch(e.target.value)}
              />
            </div>
            <select
              className="form-control"
              style={{ width: 'auto', minWidth: 165 }}
              value={empPosFilter}
              onChange={(e) => setEmpPosFilter(e.target.value)}
            >
              <option value="ALL">{t('adminPanel.empAllPos')}</option>
              {EMPLOYEE_POSITIONS.map((pos) => (
                <option key={pos} value={pos}>{pos}</option>
              ))}
            </select>
            <button type="button" className="btn btn-gold-gradient btn-sm" onClick={openCreateEmpModal}>
              <Icon name="plus" size={15} />
              <span>{t('adminPanel.empAddBtn')}</span>
            </button>
          </div>
        </div>

        <div className="panel-body">
          {filteredEmployees.length === 0 ? (
            <p className="table-sub-text">{t('common.noData')}</p>
          ) : (
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>{t('adminPanel.empNameCol')}</th>
                    <th>{t('adminPanel.empPosCol')}</th>
                    <th>{t('adminPanel.empSalaryCol')}</th>
                    <th>{t('adminPanel.empShiftCol')}</th>
                    <th>{t('common.status')}</th>
                    <th style={{ textAlign: 'right' }}>{t('common.actions')}</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredEmployees.map((emp) => (
                    <tr key={emp.id}>
                      <td>
                        <div className="table-primary-text">{emp.fullName}</div>
                        <div className="table-sub-text tabular-nums">{t('adminPanel.empHiredLabel')}: {emp.hiredDate || '—'}</div>
                      </td>
                      <td>
                        <span className="badge badge-gold">{emp.position}</span>
                      </td>
                      <td className="tabular-nums" style={{ fontWeight: 700, color: 'var(--gold-light)' }}>
                        {formatMoney(emp.salary, currency)}
                      </td>
                      <td className="tabular-nums">
                        <div>{emp.shift || '—'}</div>
                        <div className="table-sub-text">{emp.phone || '—'}</div>
                      </td>
                      <td>
                        <span className={`badge ${emp.status === 'Active' ? 'badge-success' : 'badge-warning'}`}>
                          <span className="badge-dot" />
                          {emp.status === 'Active' ? t('adminPanel.empWorking') : t('adminPanel.empLeave')}
                        </span>
                      </td>
                      <td>
                        <div className="row-actions">
                          <button
                            type="button"
                            className="btn-icon"
                            title={t('common.edit')}
                            onClick={() => openEditEmpModal(emp)}
                          >
                            <Icon name="edit" size={15} />
                          </button>
                          <button
                            type="button"
                            className="btn-icon danger"
                            title={t('common.delete')}
                            onClick={() => setDeleteEmpTarget(emp)}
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

      {/* Add / Edit Employee Modal */}
      <Modal
        isOpen={empModalOpen}
        onClose={() => setEmpModalOpen(false)}
        title={editingEmployee ? `Xodimni tahrirlash — ${editingEmployee.fullName}` : 'Yangi Xodim Qo‘shish'}
        footer={
          <>
            <button type="button" className="btn btn-secondary" onClick={() => setEmpModalOpen(false)}>
              {t('common.cancel')}
            </button>
            <button type="submit" form="employee-form" className="btn btn-gold-gradient">
              {t('common.save')}
            </button>
          </>
        }
      >
        <form id="employee-form" onSubmit={handleEmpSubmit} className="auth-form" noValidate>
          <div className="form-grid-2">
            <div className="form-field">
              <label className="form-label">Xodim F.I.Sh *</label>
              <input
                type="text"
                className={`form-control ${empErrors.fullName ? 'has-error' : ''}`}
                placeholder="Masalan: Dilshod Rahimov"
                value={empForm.fullName}
                onChange={(e) => setEmpForm({ ...empForm, fullName: e.target.value })}
              />
              {empErrors.fullName && <span className="form-error">{empErrors.fullName}</span>}
            </div>

            <div className="form-field">
              <label className="form-label">Lavozimi *</label>
              <select
                className="form-control"
                value={empForm.position}
                onChange={(e) => setEmpForm({ ...empForm, position: e.target.value })}
              >
                {EMPLOYEE_POSITIONS.map((pos) => (
                  <option key={pos} value={pos}>{pos}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-grid-3">
            <div className="form-field">
              <label className="form-label">Oylik Maosh (UZS) *</label>
              <input
                type="number"
                min="0"
                step="100000"
                className={`form-control ${empErrors.salary ? 'has-error' : ''}`}
                value={empForm.salary}
                onChange={(e) => setEmpForm({ ...empForm, salary: e.target.value })}
              />
              {empErrors.salary && <span className="form-error">{empErrors.salary}</span>}
            </div>

            <div className="form-field">
              <label className="form-label">Ish smenasi</label>
              <input
                type="text"
                className="form-control"
                placeholder="10:00 – 22:00"
                value={empForm.shift}
                onChange={(e) => setEmpForm({ ...empForm, shift: e.target.value })}
              />
            </div>

            <div className="form-field">
              <label className="form-label">Holati</label>
              <select
                className="form-control"
                value={empForm.status}
                onChange={(e) => setEmpForm({ ...empForm, status: e.target.value })}
              >
                <option value="Active">Ishlamoqda</option>
                <option value="Leave">Ta'tilda</option>
              </select>
            </div>
          </div>

          <div className="form-grid-2">
            <div className="form-field">
              <label className="form-label">{t('auth.phone')}</label>
              <input
                type="tel"
                className="form-control"
                placeholder="+998 90 123 45 67"
                value={empForm.phone}
                onChange={(e) => setEmpForm({ ...empForm, phone: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label className="form-label">Ishga kirgan sana</label>
              <input
                type="date"
                className="form-control"
                value={empForm.hiredDate}
                onChange={(e) => setEmpForm({ ...empForm, hiredDate: e.target.value })}
              />
            </div>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteEmpTarget)}
        title={t('common.confirmDelete')}
        message={deleteEmpTarget ? `${deleteEmpTarget.fullName} (${deleteEmpTarget.position})?` : ''}
        onCancel={() => setDeleteEmpTarget(null)}
        onConfirm={() => {
          onDeleteEmployee(deleteEmpTarget.id);
          setDeleteEmpTarget(null);
        }}
      />
    </div>
  );
}
