import React from 'react';
import {
  Activity,
  AlertOctagon,
  Gauge,
  Layers,
  ShieldCheck,
  TrainFront,
  Users,
} from 'lucide-react';
import { PlatformCard } from '../components/PlatformCard';
import type { NavPageId, PlatformWithPrediction, TrainScheduleItem } from '../types/railway';
import { formatNumber } from '../utils/formatters';

interface OverviewPageProps {
  platforms: PlatformWithPrediction[];
  trains: TrainScheduleItem[];
  systemStatusLabel: string;
  onInspectPlatform: (platformId: string) => void;
  onNavigate: (page: NavPageId) => void;
}

export const OverviewPage: React.FC<OverviewPageProps> = ({
  platforms,
  trains,
  systemStatusLabel,
  onInspectPlatform,
  onNavigate,
}) => {
  const totalPlatforms = platforms.length;
  const totalPassengers = platforms.reduce(
    (sum, p) => sum + p.input.currentPassengers,
    0,
  );
  const highRiskPlatforms = platforms.filter(
    (p) => p.prediction.peakRiskLevel === 'High' || p.prediction.peakRiskLevel === 'Critical',
  );
  const criticalCount = platforms.filter(
    (p) => p.prediction.peakRiskLevel === 'Critical',
  ).length;
  const avgCrowdPressure =
    totalPlatforms > 0
      ? Math.round(
          platforms.reduce((sum, p) => sum + p.prediction.forecast10m.riskScore, 0) /
            totalPlatforms,
        )
      : 0;
  const avgOccupancy =
    totalPlatforms > 0
      ? (
          platforms.reduce(
            (sum, p) => sum + p.prediction.currentOccupancyPercent,
            0,
          ) / totalPlatforms
        ).toFixed(1)
      : '0.0';

  return (
    <>
      {highRiskPlatforms.length > 0 && (
        <div
          className={`warning-banner ${criticalCount > 0 ? 'critical' : 'high'}`}
          style={{ justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap' }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <AlertOctagon size={19} style={{ flexShrink: 0 }} />
            <span>
              <strong>Active Forecast Warning:</strong> {highRiskPlatforms.length}{' '}
              platform(s) projected to enter High or Critical crowd pressure within 5–10
              minutes ({highRiskPlatforms.map((p) => `Platform ${p.input.platformNumber}`).join(', ')}).
            </span>
          </div>
          <button
            type="button"
            className="btn"
            onClick={() => onNavigate('alerts')}
          >
            Open Alert Center
          </button>
        </div>
      )}

      <section className="kpi-grid" aria-label="Station summary metrics">
        <div className="kpi-card">
          <div className="kpi-top">
            <span>Platforms Monitored</span>
            <span className="kpi-icon">
              <Layers size={16} />
            </span>
          </div>
          <div className="kpi-value">{totalPlatforms}</div>
          <div className="kpi-sub">Sample station platforms active</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-top">
            <span>Current Passengers</span>
            <span className="kpi-icon purple">
              <Users size={16} />
            </span>
          </div>
          <div className="kpi-value">{formatNumber(totalPassengers)}</div>
          <div className="kpi-sub">Across all monitored platforms</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-top">
            <span>Platforms at High Risk</span>
            <span className={`kpi-icon ${highRiskPlatforms.length > 0 ? 'danger' : ''}`}>
              <AlertOctagon size={16} />
            </span>
          </div>
          <div className="kpi-value">{highRiskPlatforms.length}</div>
          <div className="kpi-sub">
            {criticalCount > 0 ? `${criticalCount} Critical · ` : ''}High or Critical (5–10m)
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-top">
            <span>Upcoming Trains</span>
            <span className="kpi-icon">
              <TrainFront size={16} />
            </span>
          </div>
          <div className="kpi-value">{trains.length}</div>
          <div className="kpi-sub">Sample scheduled arrivals</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-top">
            <span>Avg Crowd Pressure</span>
            <span className="kpi-icon purple">
              <Gauge size={16} />
            </span>
          </div>
          <div className="kpi-value">{avgCrowdPressure}/100</div>
          <div className="kpi-sub">Avg current occupancy: {avgOccupancy}%</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-top">
            <span>Current System Status</span>
            <span className="kpi-icon">
              {highRiskPlatforms.length > 0 ? <Activity size={16} /> : <ShieldCheck size={16} />}
            </span>
          </div>
          <div className="kpi-value" style={{ fontSize: '1.15rem', paddingTop: 4 }}>
            {systemStatusLabel}
          </div>
          <div className="kpi-sub">Prototype demo heuristic active</div>
        </div>
      </section>

      <section>
        <div className="card-header-row" style={{ marginBottom: 14 }}>
          <div>
            <h2 className="card-title">Platform Telemetry & 5–10 Min Forecasts</h2>
            <p className="card-caption">
              Live browser calculations using transparent passenger flow, capacity, and train delay inputs (simulated demo data).
            </p>
          </div>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => onNavigate('prediction')}
          >
            View Forecast Charts
          </button>
        </div>

        <div className="platform-grid">
          {platforms.map((item) => (
            <PlatformCard
              key={item.input.id}
              data={item}
              onInspect={onInspectPlatform}
            />
          ))}
        </div>
      </section>
    </>
  );
};
