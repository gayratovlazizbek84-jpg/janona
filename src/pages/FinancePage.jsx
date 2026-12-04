import React, { useMemo, useState } from 'react';
import Icon from '../components/Icon';
import Modal from '../components/Modal';
import ConfirmDialog from '../components/ConfirmDialog';
import { PAYMENT_METHODS, getTodayISO, offsetDateISO } from '../data/seedData';
import { computeReservationTotal, formatDisplayDate, formatMoney } from '../data/formatters';

export default function FinancePage({ state, t, onAddTransaction, onDeleteTransaction }) {
  const [search, setSearch] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [methodFilter, setMethodFilter] = useState('ALL');
  const [modalOpen, setModalOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [errors, setErrors] = useState({});
  const [form, setForm] = useState({
    customerId: state.customers[0]?.id || '',
    reservationId: '',
    amount: '',
    method: PAYMENT_METHODS[0],
    date: getTodayISO(),
    notes: ''
  });

  const currency = state.settings.currency;
  const today = getTodayISO();
  const weekStart = offsetDateISO(-6);
  const monthPrefix = today.slice(0, 7);

  const reservationLedgers = useMemo(() => {
    return state.reservations
      .filter((r) => r.status !== 'Cancelled')
      .map((res) => {
        const totalBill = computeReservationTotal(res, state.rooms, state.services);
        const paidAmount = state.transactions
          .filter((tx) => tx.reservationId === res.id)
          .reduce((sum, tx) => sum + Number(tx.amount || 0), 0);
        const balance = Math.max(0, totalBill - paidAmount);
        return {
          ...res,
          totalBill,
          paidAmount,
          balance
        };
      })
      .sort((a, b) => (a.date < b.date ? 1 : -1));
  }, [state.reservations, state.rooms, state.services, state.transactions]);

  const metrics = useMemo(() => {
    const totalRevenue = state.transactions.reduce((sum, tx) => sum + Number(tx.amount || 0), 0);
    const dailyRevenue = state.transactions
      .filter((tx) => tx.date === today)
      .reduce((sum, tx) => sum + Number(tx.amount || 0), 0);
    const weeklyRevenue = state.transactions
      .filter((tx) => tx.date >= weekStart && tx.date <= today)
      .reduce((sum, tx) => sum + Number(tx.amount || 0), 0);
    const monthlyRevenue = state.transactions
      .filter((tx) => tx.date && tx.date.startsWith(monthPrefix))
      .reduce((sum, tx) => sum + Number(tx.amount || 0), 0);
    const outstandingBalances = reservationLedgers.reduce((sum, r) => sum + r.balance, 0);

    return {
      totalRevenue,
      dailyRevenue,
      weeklyRevenue,
      monthlyRevenue,
      outstandingBalances
    };
  }, [state.transactions, reservationLedgers, today, weekStart, monthPrefix]);

  const filteredTransactions = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...state.transactions]
      .filter((tx) => {
        const cust = state.customers.find((c) => c.id === tx.customerId);
        const matchesSearch =
          !q ||
          (cust?.fullName || '').toLowerCase().includes(q) ||
          (tx.notes || '').toLowerCase().includes(q);
        const matchesMethod = methodFilter === 'ALL' || tx.method === methodFilter;
        const matchesFrom = !dateFrom || tx.date >= dateFrom;
        const matchesTo = !dateTo || tx.date <= dateTo;
        return matchesSearch && matchesMethod && matchesFrom && matchesTo;
      })
      .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
  }, [state.transactions, state.customers, search, methodFilter, dateFrom, dateTo]);

  const openPaymentModal = (preset = null) => {
    setForm({
      customerId: preset?.customerId || state.customers[0]?.id || '',
      reservationId: preset?.id || '',
      amount: preset?.balance ? String(preset.balance) : '',
      method: PAYMENT_METHODS[0],
      date: getTodayISO(),
      notes: preset ? `Settlement for reservation on ${formatDisplayDate(preset.date)}` : ''
    });
    setErrors({});
    setModalOpen(true);
  };

  const validate = () => {
    const next = {};
    if (!form.customerId) next.customerId = 'Select a VIP customer.';
    if (!form.amount || Number(form.amount) <= 0) next.amount = 'Enter a positive payment amount.';
    if (!form.date) next.date = 'Payment date is required.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    onAddTransaction({
      customerId: form.customerId,
      reservationId: form.reservationId,
      amount: Number(form.amount),
      method: form.method,
      date: form.date,
      notes: form.notes.trim() || 'VIP club settlement'
    });
    setModalOpen(false);
  };

  return (
    <div className="page-stack">
      <div className="section-header-row">
        <div>
          <h2 className="section-heading">{t('finance.heading')}</h2>
          <p className="section-desc">{t('finance.desc')}</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={() => openPaymentModal()}>
          <Icon name="plus" size={16} />
          <span>{t('finance.recordBtn')}</span>
        </button>
      </div>

      {/* Finance KPI Cards */}
      <section className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">{t('finance.daily')}</span>
            <span className="kpi-icon"><Icon name="clock" size={18} /></span>
          </div>
          <div className="kpi-value tabular-nums" style={{ fontSize: '1.5rem' }}>
            {formatMoney(metrics.dailyRevenue, currency, true)}
          </div>
          <div className="kpi-meta tabular-nums">{formatMoney(metrics.dailyRevenue, currency)}</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">{t('finance.weekly')}</span>
            <span className="kpi-icon"><Icon name="calendar" size={18} /></span>
          </div>
          <div className="kpi-value tabular-nums" style={{ fontSize: '1.5rem' }}>
            {formatMoney(metrics.weeklyRevenue, currency, true)}
          </div>
          <div className="kpi-meta tabular-nums">{formatMoney(metrics.weeklyRevenue, currency)}</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">{t('finance.monthly')}</span>
            <span className="kpi-icon"><Icon name="reports" size={18} /></span>
          </div>
          <div className="kpi-value tabular-nums" style={{ fontSize: '1.5rem' }}>
            {formatMoney(metrics.monthlyRevenue, currency, true)}
          </div>
          <div className="kpi-meta tabular-nums">{formatMoney(metrics.monthlyRevenue, currency)}</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">{t('finance.totalVipSpend')}</span>
            <span className="kpi-icon"><Icon name="finance" size={18} /></span>
          </div>
          <div className="kpi-value tabular-nums" style={{ fontSize: '1.5rem' }}>
            {formatMoney(metrics.totalRevenue, currency, true)}
          </div>
          <div className="kpi-meta tabular-nums">{formatMoney(metrics.totalRevenue, currency)}</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">{t('finance.outstanding')}</span>
            <span className="kpi-icon"><Icon name="alert" size={18} /></span>
          </div>
          <div className="kpi-value tabular-nums" style={{ fontSize: '1.5rem', color: 'var(--status-warning)' }}>
            {formatMoney(metrics.outstandingBalances, currency, true)}
          </div>
          <div className="kpi-meta tabular-nums">{formatMoney(metrics.outstandingBalances, currency)}</div>
        </div>
      </section>

      {/* Reservation Payment Tracking */}
      <div className="panel">
        <div className="panel-header">
          <div>
            <h2 className="panel-title">{t('finance.ledgerTitle')}</h2>
            <p className="panel-subtitle">{t('finance.ledgerSub')}</p>
          </div>
        </div>
        <div className="panel-body">
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>VIP Guest</th>
                  <th>Room & Date</th>
                  <th>Total Bill</th>
                  <th>Paid</th>
                  <th>Outstanding</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'right' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {reservationLedgers.map((res) => {
                  const cust = state.customers.find((c) => c.id === res.customerId);
                  const room = state.rooms.find((r) => r.id === res.roomId);
                  const isSettled = res.balance === 0;
                  return (
                    <tr key={res.id}>
                      <td className="table-primary-text">{cust?.fullName || 'VIP Guest'}</td>
                      <td>
                        <div>{room?.name || '—'}</div>
                        <div className="table-sub-text tabular-nums">{formatDisplayDate(res.date)}</div>
                      </td>
                      <td className="tabular-nums">{formatMoney(res.totalBill, currency)}</td>
                      <td className="tabular-nums" style={{ color: 'var(--status-success)' }}>
                        {formatMoney(res.paidAmount, currency)}
                      </td>
                      <td
                        className="tabular-nums"
                        style={{ fontWeight: 600, color: isSettled ? 'var(--text-muted)' : 'var(--status-warning)' }}
                      >
                        {formatMoney(res.balance, currency)}
                      </td>
                      <td>
                        <span className={`badge ${isSettled ? 'badge-success' : 'badge-warning'}`}>
                          {isSettled ? t('finance.settled') : t('finance.balanceDue')}
                        </span>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        {!isSettled ? (
                          <button
                            type="button"
                            className="btn btn-primary btn-sm"
                            onClick={() => openPaymentModal(res)}
                          >
                            {t('finance.settleBtn')}
                          </button>
                        ) : (
                          <span className="table-sub-text">{t('finance.paidInFull')}</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Transaction History with Date Filters */}
      <div className="panel">
        <div className="panel-header">
          <div>
            <h2 className="panel-title">{t('finance.historyTitle')}</h2>
            <p className="panel-subtitle">{t('finance.historySub')}</p>
          </div>
        </div>
        <div className="panel-body">
          <div className="toolbar">
            <div className="toolbar-left">
              <div className="search-box">
                <span className="input-icon-left">
                  <Icon name="search" size={15} />
                </span>
                <input
                  type="text"
                  className="form-control with-icon-left"
                  placeholder="Search member or notes..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>

              <select
                className="form-control"
                style={{ width: 'auto', minWidth: 160 }}
                value={methodFilter}
                onChange={(e) => setMethodFilter(e.target.value)}
              >
                <option value="ALL">All Methods</option>
                {PAYMENT_METHODS.map((m) => (
                  <option key={m} value={m}>{m}</option>
                ))}
              </select>

              <input
                type="date"
                className="form-control"
                style={{ width: 'auto' }}
                value={dateFrom}
                onChange={(e) => setDateFrom(e.target.value)}
                aria-label="Filter from date"
              />
              <input
                type="date"
                className="form-control"
                style={{ width: 'auto' }}
                value={dateTo}
                onChange={(e) => setDateTo(e.target.value)}
                aria-label="Filter to date"
              />
              {(dateFrom || dateTo || methodFilter !== 'ALL' || search) && (
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() => {
                    setSearch('');
                    setMethodFilter('ALL');
                    setDateFrom('');
                    setDateTo('');
                  }}
                >
                  Clear
                </button>
              )}
            </div>
          </div>

          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>VIP Customer</th>
                  <th>Method</th>
                  <th>Notes</th>
                  <th style={{ textAlign: 'right' }}>Amount</th>
                  <th style={{ textAlign: 'right' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredTransactions.length === 0 ? (
                  <tr>
                    <td colSpan="6" style={{ textAlign: 'center', color: 'var(--text-muted)', padding: 28 }}>
                      No transactions match the selected date or filter criteria.
                    </td>
                  </tr>
                ) : (
                  filteredTransactions.map((tx) => {
                    const cust = state.customers.find((c) => c.id === tx.customerId);
                    return (
                      <tr key={tx.id}>
                        <td className="tabular-nums">{formatDisplayDate(tx.date)}</td>
                        <td className="table-primary-text">{cust?.fullName || 'VIP Guest'}</td>
                        <td><span className="badge badge-neutral">{tx.method}</span></td>
                        <td>{tx.notes || '—'}</td>
                        <td className="tabular-nums" style={{ textAlign: 'right', fontWeight: 600, color: 'var(--gold-primary)' }}>
                          {formatMoney(tx.amount, currency)}
                        </td>
                        <td style={{ textAlign: 'right' }}>
                          <button
                            type="button"
                            className="btn-icon danger"
                            title="Delete Transaction"
                            aria-label="Delete Transaction"
                            onClick={() => setDeleteTarget(tx)}
                          >
                            <Icon name="trash" size={15} />
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Record Payment Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Record Customer Payment"
        footer={
          <>
            <button type="button" className="btn btn-secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </button>
            <button type="submit" form="payment-form" className="btn btn-primary">
              Save Payment
            </button>
          </>
        }
      >
        <form id="payment-form" onSubmit={handleSubmit} className="auth-form" noValidate>
          <div className="form-field">
            <label className="form-label">VIP Customer <span className="form-required">*</span></label>
            <select
              className={`form-control ${errors.customerId ? 'has-error' : ''}`}
              value={form.customerId}
              onChange={(e) => setForm({ ...form, customerId: e.target.value })}
            >
              {state.customers.map((c) => (
                <option key={c.id} value={c.id}>{c.fullName} ({c.membershipId})</option>
              ))}
            </select>
            {errors.customerId && <span className="form-error">{errors.customerId}</span>}
          </div>

          <div className="form-field">
            <label className="form-label">Link to Reservation (Optional)</label>
            <select
              className="form-control"
              value={form.reservationId}
              onChange={(e) => setForm({ ...form, reservationId: e.target.value })}
            >
              <option value="">General VIP Tab / Cellar Order</option>
              {reservationLedgers
                .filter((r) => !form.customerId || r.customerId === form.customerId)
                .map((r) => {
                  const room = state.rooms.find((rm) => rm.id === r.roomId);
                  return (
                    <option key={r.id} value={r.id}>
                      {room?.name || 'Salon'} ({formatDisplayDate(r.date)}) — Due: {formatMoney(r.balance, currency)}
                    </option>
                  );
                })}
            </select>
          </div>

          <div className="form-grid-3">
            <div className="form-field">
              <label className="form-label">Amount (UZS) <span className="form-required">*</span></label>
              <input
                type="number"
                min="1"
                step="10000"
                className={`form-control ${errors.amount ? 'has-error' : ''}`}
                value={form.amount}
                onChange={(e) => setForm({ ...form, amount: e.target.value })}
                placeholder="5000000"
              />
              {errors.amount && <span className="form-error">{errors.amount}</span>}
            </div>

            <div className="form-field">
              <label className="form-label">Method</label>
              <select
                className="form-control"
                value={form.method}
                onChange={(e) => setForm({ ...form, method: e.target.value })}
              >
                {PAYMENT_METHODS.map((m) => (
                  <option key={m} value={m}>{m}</option>
                ))}
              </select>
            </div>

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
          </div>

          <div className="form-field">
            <label className="form-label">Notes</label>
            <input
              type="text"
              className="form-control"
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              placeholder="Deposit, final settlement, sommelier pairing..."
            />
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        title="Delete Transaction"
        message="Remove this payment entry from the financial ledger?"
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          onDeleteTransaction(deleteTarget.id);
          setDeleteTarget(null);
        }}
      />
    </div>
  );
}
