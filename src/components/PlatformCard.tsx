import React from 'react';
import { AlertTriangle, ArrowRight, Train, Users } from 'lucide-react';
import type { PlatformWithPrediction } from '../types/railway';
import { RiskBadge } from './RiskBadge';

interface PlatformCardProps {
  data: PlatformWithPrediction;
  onInspect: (platformId: string) => void;
}

function getBarColor(occupancy: number): string {
  if (occupancy >= 85) return 'linear-gradient(90deg, #f97316, #ef4444)';
  if (occupancy >= 65) return 'linear-gradient(90deg, #eab308, #f97316)';
  return 'linear-gradient(90deg, #38bdf8, #a855f7)';
}

export const PlatformCard: React.FC<PlatformCardProps> = ({ data, onInspect }) => {
  const { input, prediction } = data;
  const barWidth = Math.min(100, Math.max(2, prediction.currentOccupancyPercent));

  const cardHighlight =
    prediction.peakRiskLevel === 'Critical'
      ? 'warning-critical'
      : prediction.peakRiskLevel === 'High'
        ? 'warning-high'
        : '';

  return (
    <article className={`platform-card ${cardHighlight}`}>
      <div className="platform-head">
        <div>
          <div className="platform-num">Platform {input.platformNumber}</div>
          <div className="platform-sector">
            {input.sector} · {input.name.split('—')[1]?.trim() ?? input.name}
          </div>
        </div>
        <RiskBadge
          level={prediction.currentRiskLevel}
          score={prediction.currentRiskScore}
        />
      </div>

      <div>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            fontSize: '0.82rem',
            marginBottom: '6px',
          }}
        >
          <span style={{ color: 'var(--text-secondary)', display: 'inline-flex', alignItems: 'center', gap: 5 }}>
            <Users size={14} /> Current Occupancy
          </span>
          <span className="mono-num" style={{ fontWeight: 600 }}>
            {input.currentPassengers} / {input.capacity} ({prediction.currentOccupancyPercent}%)
          </span>
        </div>
        <div className="progress-track">
          <div
            className="progress-fill"
            style={{
              width: `${barWidth}%`,
              background: getBarColor(prediction.currentOccupancyPercent),
            }}
          />
        </div>
      </div>

      <div className="metrics-row">
        <div className="metric-box">
          <div className="metric-label">+5 Min Forecast</div>
          <div className="metric-value">
            {prediction.forecast5m.predictedPassengers} pax · {prediction.forecast5m.occupancyPercent}%
          </div>
          <div style={{ marginTop: 6 }}>
            <RiskBadge
              level={prediction.forecast5m.riskLevel}
              score={prediction.forecast5m.riskScore}
            />
          </div>
        </div>

        <div className="metric-box">
          <div className="metric-label">+10 Min Forecast</div>
          <div className="metric-value">
            {prediction.forecast10m.predictedPassengers} pax · {prediction.forecast10m.occupancyPercent}%
          </div>
          <div style={{ marginTop: 6 }}>
            <RiskBadge
              level={prediction.forecast10m.riskLevel}
              score={prediction.forecast10m.riskScore}
            />
          </div>
        </div>
      </div>

      <div className="train-strip">
        <div style={{ display: 'flex', alignItems: 'center', gap: 7, minWidth: 0 }}>
          <Train size={15} color="#38bdf8" />
          <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            <strong>{input.upcomingTrainNumber}</strong> {input.upcomingTrainName}
          </span>
        </div>
        <span className="mono-num" style={{ color: input.trainDelayMinutes > 0 ? '#fdba74' : '#86efac', whiteSpace: 'nowrap' }}>
          {input.upcomingArrivalTime} ({input.trainDelayMinutes > 0 ? `+${input.trainDelayMinutes}m` : 'On time'})
        </span>
      </div>

      {prediction.warningMessage && (
        <div
          className={`warning-banner ${prediction.peakRiskLevel === 'Critical' ? 'critical' : 'high'}`}
        >
          <AlertTriangle size={16} style={{ flexShrink: 0, marginTop: 2 }} />
          <span>{prediction.warningMessage}</span>
        </div>
      )}

      <button
        type="button"
        className="btn btn-outline-blue"
        onClick={() => onInspect(input.id)}
      >
        <span>Adjust Parameters in Monitoring</span>
        <ArrowRight size={15} />
      </button>
    </article>
  );
};
