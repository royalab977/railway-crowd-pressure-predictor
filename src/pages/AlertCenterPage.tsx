import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  RotateCcw,
  ShieldAlert,
} from 'lucide-react';
import { RiskBadge } from '../components/RiskBadge';
import type { CrowdAlert } from '../types/railway';

interface AlertCenterPageProps {
  alerts: CrowdAlert[];
  onAcknowledge: (alertId: string) => void;
  onResolve: (alertId: string) => void;
  onReopen: (alertId: string) => void;
}

export const AlertCenterPage: React.FC<AlertCenterPageProps> = ({
  alerts,
  onAcknowledge,
  onResolve,
  onReopen,
}) => {
  const [viewTab, setViewTab] = useState<'active' | 'resolved'>('active');
  const [riskFilter, setRiskFilter] = useState<'all' | 'Critical' | 'High'>('all');

  const activeAlerts = useMemo(
    () => alerts.filter((a) => a.status !== 'resolved'),
    [alerts],
  );
  const resolvedAlerts = useMemo(
    () => alerts.filter((a) => a.status === 'resolved'),
    [alerts],
  );

  const visibleAlerts = useMemo(() => {
    const base = viewTab === 'active' ? activeAlerts : resolvedAlerts;
    if (riskFilter === 'all') return base;
    return base.filter((a) => a.riskLevel === riskFilter);
  }, [activeAlerts, resolvedAlerts, viewTab, riskFilter]);

  return (
    <>
      <div className="notice-banner">
        <ShieldAlert size={16} style={{ flexShrink: 0 }} />
        <span>
          <strong>Automated Threshold Alerts (Demo):</strong> Alerts trigger automatically when a platform's 5- or 10-minute risk score reaches High (60+) or Critical (80+). Every suggested action is a <strong>decision-support recommendation for human railway staff</strong>.
        </span>
      </div>

      <section className="glass-card">
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 12,
          }}
        >
          <div className="tab-group" role="tablist" aria-label="Alert views">
            <button
              type="button"
              className={`tab-btn ${viewTab === 'active' ? 'active' : ''}`}
              onClick={() => setViewTab('active')}
            >
              Active Alerts ({activeAlerts.length})
            </button>
            <button
              type="button"
              className={`tab-btn ${viewTab === 'resolved' ? 'active' : ''}`}
              onClick={() => setViewTab('resolved')}
            >
              Resolved Alerts ({resolvedAlerts.length})
            </button>
          </div>

          <div className="filter-bar">
            <label htmlFor="alert-risk-filter" style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
              Risk Filter:
            </label>
            <select
              id="alert-risk-filter"
              className="select-field"
              value={riskFilter}
              onChange={(e) =>
                setRiskFilter(e.target.value as 'all' | 'Critical' | 'High')
              }
            >
              <option value="all">All Risk Levels</option>
              <option value="Critical">Critical Only (80–100)</option>
              <option value="High">High Only (60–79)</option>
            </select>
          </div>
        </div>
      </section>

      {visibleAlerts.length === 0 ? (
        <section className="glass-card empty-state">
          <CheckCircle2 size={32} color="#22c55e" />
          <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
            {viewTab === 'active'
              ? 'No active alerts match the current filter'
              : 'No resolved alerts match the current filter'}
          </div>
          <p style={{ maxWidth: 480, fontSize: '0.86rem' }}>
            {viewTab === 'active'
              ? 'All filtered platforms are below High/Critical alert thresholds, or their alerts have already been resolved. You can simulate higher passenger inflow on the Platform Monitoring page.'
              : 'Resolved alerts appear here once railway staff mark an active warning as resolved.'}
          </p>
        </section>
      ) : (
        <section style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {visibleAlerts.map((alert) => (
            <article
              key={alert.id}
              className={`alert-card ${alert.riskLevel.toLowerCase()}`}
            >
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 10,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                  <AlertTriangle
                    size={18}
                    color={alert.riskLevel === 'Critical' ? '#ef4444' : '#f97316'}
                  />
                  <strong style={{ fontSize: '1rem' }}>
                    Platform {alert.platformNumber}
                  </strong>
                  <RiskBadge level={alert.riskLevel} score={alert.riskScore} />
                  <span className="badge badge-info">{alert.forecastTime}</span>
                  {alert.status === 'acknowledged' && (
                    <span className="badge badge-purple">Acknowledged by Staff</span>
                  )}
                  {alert.status === 'resolved' && (
                    <span className="badge badge-low">Resolved</span>
                  )}
                </div>

                <div
                  className="mono-num"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                    fontSize: '0.78rem',
                    color: 'var(--text-secondary)',
                  }}
                >
                  <Clock size={13} />
                  <span>{alert.timestamp}</span>
                </div>
              </div>

              <p style={{ fontSize: '0.9rem', color: 'var(--text-primary)' }}>
                {alert.description}
              </p>

              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: 18,
                  fontSize: '0.82rem',
                  color: 'var(--text-secondary)',
                }}
              >
                <span>
                  Predicted Passenger Count:{' '}
                  <strong className="mono-num" style={{ color: '#fff' }}>
                    {alert.predictedPassengers}
                  </strong>
                </span>
                <span>
                  Forecast Window:{' '}
                  <strong style={{ color: '#fff' }}>{alert.forecastTime}</strong>
                </span>
              </div>

              <div className="decision-box">{alert.suggestedAction}</div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                {alert.status !== 'resolved' ? (
                  <>
                    <button
                      type="button"
                      className="btn btn-outline-blue"
                      disabled={alert.status === 'acknowledged'}
                      onClick={() => onAcknowledge(alert.id)}
                    >
                      <CheckCircle2 size={15} />
                      <span>
                        {alert.status === 'acknowledged'
                          ? 'Acknowledged'
                          : 'Acknowledge Alert'}
                      </span>
                    </button>
                    <button
                      type="button"
                      className="btn btn-success"
                      onClick={() => onResolve(alert.id)}
                    >
                      <CheckCircle2 size={15} />
                      <span>Resolve Alert</span>
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    className="btn"
                    onClick={() => onReopen(alert.id)}
                  >
                    <RotateCcw size={15} />
                    <span>Reopen Alert</span>
                  </button>
                )}
              </div>
            </article>
          ))}
        </section>
      )}
    </>
  );
};
