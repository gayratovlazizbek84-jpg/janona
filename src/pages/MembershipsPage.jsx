import React, { useMemo, useState } from 'react';
import Icon from '../components/Icon';
import { MEMBERSHIP_LEVELS } from '../data/seedData';
import { formatDisplayDate, formatMoney } from '../data/formatters';

export default function MembershipsPage({ state, t, onUpdateCustomerTier }) {
  const [selectedCustomerId, setSelectedCustomerId] = useState(state.customers[0]?.id || '');
  const [search, setSearch] = useState('');
  const currency = state.settings.currency;

  const tierStats = useMemo(() => {
    const result = { GOLD: { count: 0, spend: 0 }, PLATINUM: { count: 0, spend: 0 }, DIAMOND: { count: 0, spend: 0 } };
    state.customers.forEach((cust) => {
      const custSpend = state.transactions
        .filter((tx) => tx.customerId === cust.id)
        .reduce((sum, tx) => sum + Number(tx.amount || 0), 0);
      if (result[cust.membershipLevel]) {
        result[cust.membershipLevel].count += 1;
        result[cust.membershipLevel].spend += custSpend;
      }
    });
    return result;
  }, [state.customers, state.transactions]);

  const previewCustomer = useMemo(
    () => state.customers.find((c) => c.id === selectedCustomerId) || state.customers[0] || null,
    [state.customers, selectedCustomerId]
  );

  const filteredMembers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.customers.filter(
      (c) =>
        !q ||
        c.fullName.toLowerCase().includes(q) ||
        c.membershipId.toLowerCase().includes(q)
    );
  }, [state.customers, search]);

  return (
    <div className="page-stack">
      <div className="section-header-row">
        <div>
          <h2 className="section-heading">{t('memberships.heading')}</h2>
          <p className="section-desc">{t('memberships.desc')}</p>
        </div>
      </div>

      {/* Three Elegant Membership Cards */}
      <section className="membership-cards-grid">
        {['GOLD', 'PLATINUM', 'DIAMOND'].map((key) => {
          const tier = MEMBERSHIP_LEVELS[key];
          const stat = tierStats[key];
          return (
            <article key={key} className={`tier-card ${key.toLowerCase()}`}>
              <div>
                <div className="tier-card-top">
                  <div>
                    <div className="tier-kicker">{state.settings.restaurantName}</div>
                    <h3 className="tier-name">{key}</h3>
                    <div style={{ fontSize: '0.8rem', opacity: 0.78 }}>{tier.tagline}</div>
                  </div>
                  <div className="tier-chip" />
                </div>

                <div style={{ marginTop: 16 }}>
                  <span className="tier-discount">{tier.discount}% {t('memberships.privilege')}</span>
                </div>

                <ul className="tier-benefits" style={{ marginTop: 18 }}>
                  {tier.benefits.map((b) => (
                    <li key={b}>
                      <Icon name="check" size={15} />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="tier-stats-foot tabular-nums">
                <span>{stat.count} {t('memberships.activeMembers')}</span>
                <span>{formatMoney(stat.spend, currency, true)} {t('memberships.totalSpend')}</span>
              </div>
            </article>
          );
        })}
      </section>

      {/* Live Personalized Card Preview + Tier Assignment Table */}
      <section className="dashboard-main-grid">
        <div className="panel">
          <div className="panel-header">
            <div>
              <h2 className="panel-title">{t('memberships.assignTitle')}</h2>
              <p className="panel-subtitle">{t('memberships.assignSub')}</p>
            </div>
            <div className="search-box" style={{ maxWidth: 250 }}>
              <span className="input-icon-left">
                <Icon name="search" size={15} />
              </span>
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
                    <th>VIP Member</th>
                    <th>ID</th>
                    <th>Current Tier</th>
                    <th>Assign Tier</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredMembers.map((cust) => (
                    <tr
                      key={cust.id}
                      onClick={() => setSelectedCustomerId(cust.id)}
                      style={{ cursor: 'pointer' }}
                    >
                      <td>
                        <div className="table-primary-text">{cust.fullName}</div>
                        <div className="table-sub-text">Joined {formatDisplayDate(cust.registrationDate)}</div>
                      </td>
                      <td className="tabular-nums">{cust.membershipId}</td>
                      <td>
                        <span className={`badge badge-${cust.membershipLevel.toLowerCase()}`}>
                          {cust.membershipLevel}
                        </span>
                      </td>
                      <td>
                        <select
                          className="form-control"
                          style={{ minWidth: 140, padding: '7px 10px' }}
                          value={cust.membershipLevel}
                          onClick={(e) => e.stopPropagation()}
                          onChange={(e) => onUpdateCustomerTier(cust.id, e.target.value)}
                        >
                          <option value="GOLD">GOLD</option>
                          <option value="PLATINUM">PLATINUM</option>
                          <option value="DIAMOND">DIAMOND</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="panel">
          <div className="panel-header">
            <div>
              <h2 className="panel-title">{t('memberships.previewTitle')}</h2>
              <p className="panel-subtitle">{t('memberships.previewSub')}</p>
            </div>
          </div>
          <div className="panel-body">
            {previewCustomer ? (
              <div className={`tier-card ${previewCustomer.membershipLevel.toLowerCase()}`} style={{ minHeight: 245 }}>
                <div className="tier-card-top">
                  <div>
                    <div className="tier-kicker">{state.settings.restaurantName} · Private Circle</div>
                    <h3 className="tier-name">{previewCustomer.membershipLevel}</h3>
                  </div>
                  <div className="tier-chip" />
                </div>

                <div style={{ marginTop: 12 }}>
                  <div style={{ fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.16em', opacity: 0.72 }}>
                    Cardholder
                  </div>
                  <div className="serif-title" style={{ fontSize: '1.55rem', fontWeight: 600 }}>
                    {previewCustomer.fullName}
                  </div>
                </div>

                <div className="tier-stats-foot tabular-nums">
                  <span>{previewCustomer.membershipId}</span>
                  <span>Member Since {formatDisplayDate(previewCustomer.registrationDate)}</span>
                </div>
              </div>
            ) : (
              <p className="table-sub-text">No members registered.</p>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
