import React from 'react';
import {
  AlertTriangle,
  ArrowDownRight,
  ArrowUpRight,
  Clock,
  RotateCcw,
  SlidersHorizontal,
  Users,
} from 'lucide-react';
import { CctvSimulationPanel } from '../components/CctvSimulationPanel';
import { RiskBadge } from '../components/RiskBadge';
import type { CameraFeed, PlatformInput, PlatformWithPrediction } from '../types/railway';

interface PlatformMonitoringPageProps {
  platforms: PlatformWithPrediction[];
  selectedPlatformId: string;
  onSelectPlatform: (id: string) => void;
  onUpdatePlatform: (id: string, patch: Partial<PlatformInput>) => void;
  onResetDemoData: () => void;
  cameraFeeds: CameraFeed[];
}

export const PlatformMonitoringPage: React.FC<PlatformMonitoringPageProps> = ({
  platforms,
  selectedPlatformId,
  onSelectPlatform,
  onUpdatePlatform,
  onResetDemoData,
  cameraFeeds,
}) => {
  const active =
    platforms.find((p) => p.input.id === selectedPlatformId) ?? platforms[0];

  if (!active) {
    return (
      <div className="glass-card empty-state">
        <p>No platform configuration found.</p>
        <button type="button" className="btn btn-primary" onClick={onResetDemoData}>
          Restore Demo Data
        </button>
      </div>
    );
  }

  const { input, prediction } = active;

  const handleNumberChange = (
    field: keyof Pick<
      PlatformInput,
      | 'currentPassengers'
      | 'capacity'
      | 'expectedArrivals10m'
      | 'expectedExits10m'
      | 'trainDelayMinutes'
    >,
    rawValue: string,
    min: number,
    max: number,
  ) => {
    const parsed = Number(rawValue);
    if (Number.isNaN(parsed)) return;
    const clamped = Math.min(max, Math.max(min, Math.round(parsed)));
    onUpdatePlatform(input.id, { [field]: clamped });
  };

  return (
    <>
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
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 10 }}>
            <label htmlFor="platform-selector" style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
              Active Platform:
            </label>
            <select
              id="platform-selector"
              className="select-field"
              value={input.id}
              onChange={(e) => onSelectPlatform(e.target.value)}
            >
              {platforms.map((p) => (
                <option key={p.input.id} value={p.input.id}>
                  {p.input.name}
                </option>
              ))}
            </select>

            <div className="tab-group" role="tablist" aria-label="Quick platform selector">
              {platforms.map((p) => (
                <button
                  key={p.input.id}
                  type="button"
                  className={`tab-btn ${p.input.id === input.id ? 'active' : ''}`}
                  onClick={() => onSelectPlatform(p.input.id)}
                >
                  P{p.input.platformNumber}
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            className="btn"
            onClick={onResetDemoData}
          >
            <RotateCcw size={15} />
            <span>Reset Demo Data</span>
          </button>
        </div>
      </section>

      <section className="split-grid">
        {/* Controls Column */}
        <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="card-header-row" style={{ marginBottom: 4 }}>
            <div>
              <h2 className="card-title">
                <SlidersHorizontal size={18} color="#38bdf8" />
                <span>Interactive Simulation Controls — Platform {input.platformNumber}</span>
              </h2>
              <p className="card-caption">
                Adjust any parameter below to simulate crowd build-up or mitigation in real time.
              </p>
            </div>
          </div>

          <div className="control-group">
            <div className="control-label-row">
              <label htmlFor="ctrl-current">Current Passenger Count</label>
              <input
                id="ctrl-current-num"
                type="number"
                min={0}
                max={1500}
                className="input-field mono-num"
                style={{ width: 96 }}
                value={input.currentPassengers}
                onChange={(e) =>
                  handleNumberChange('currentPassengers', e.target.value, 0, 1500)
                }
              />
            </div>
            <input
              id="ctrl-current"
              type="range"
              min={0}
              max={1200}
              value={Math.min(1200, input.currentPassengers)}
              onChange={(e) =>
                handleNumberChange('currentPassengers', e.target.value, 0, 1500)
              }
              className="range-slider"
            />
          </div>

          <div className="control-group">
            <div className="control-label-row">
              <label htmlFor="ctrl-capacity">Platform Capacity (Max Safe Threshold)</label>
              <input
                id="ctrl-capacity-num"
                type="number"
                min={100}
                max={2000}
                className="input-field mono-num"
                style={{ width: 96 }}
                value={input.capacity}
                onChange={(e) =>
                  handleNumberChange('capacity', e.target.value, 100, 2000)
                }
              />
            </div>
            <input
              id="ctrl-capacity"
              type="range"
              min={150}
              max={1500}
              step={10}
              value={Math.min(1500, input.capacity)}
              onChange={(e) =>
                handleNumberChange('capacity', e.target.value, 100, 2000)
              }
              className="range-slider"
            />
          </div>

          <div className="control-group">
            <div className="control-label-row">
              <label htmlFor="ctrl-arrivals" style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <ArrowUpRight size={15} color="#38bdf8" />
                Expected Arrivals (Next 10 min)
              </label>
              <input
                id="ctrl-arrivals-num"
                type="number"
                min={0}
                max={1000}
                className="input-field mono-num"
                style={{ width: 96 }}
                value={input.expectedArrivals10m}
                onChange={(e) =>
                  handleNumberChange('expectedArrivals10m', e.target.value, 0, 1000)
                }
              />
            </div>
            <input
              id="ctrl-arrivals"
              type="range"
              min={0}
              max={600}
              value={Math.min(600, input.expectedArrivals10m)}
              onChange={(e) =>
                handleNumberChange('expectedArrivals10m', e.target.value, 0, 1000)
              }
              className="range-slider"
            />
          </div>

          <div className="control-group">
            <div className="control-label-row">
              <label htmlFor="ctrl-exits" style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <ArrowDownRight size={15} color="#22c55e" />
                Expected Exits (Next 10 min)
              </label>
              <input
                id="ctrl-exits-num"
                type="number"
                min={0}
                max={1000}
                className="input-field mono-num"
                style={{ width: 96 }}
                value={input.expectedExits10m}
                onChange={(e) =>
                  handleNumberChange('expectedExits10m', e.target.value, 0, 1000)
                }
              />
            </div>
            <input
              id="ctrl-exits"
              type="range"
              min={0}
              max={600}
              value={Math.min(600, input.expectedExits10m)}
              onChange={(e) =>
                handleNumberChange('expectedExits10m', e.target.value, 0, 1000)
              }
              className="range-slider"
            />
          </div>

          <div className="control-group">
            <div className="control-label-row">
              <label htmlFor="ctrl-delay" style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <Clock size={15} color="#f97316" />
                Train Delay (Minutes)
              </label>
              <input
                id="ctrl-delay-num"
                type="number"
                min={0}
                max={120}
                className="input-field mono-num"
                style={{ width: 96 }}
                value={input.trainDelayMinutes}
                onChange={(e) =>
                  handleNumberChange('trainDelayMinutes', e.target.value, 0, 120)
                }
              />
            </div>
            <input
              id="ctrl-delay"
              type="range"
              min={0}
              max={45}
              value={Math.min(45, input.trainDelayMinutes)}
              onChange={(e) =>
                handleNumberChange('trainDelayMinutes', e.target.value, 0, 120)
              }
              className="range-slider"
            />
          </div>
        </div>

        {/* Live Prediction Output Column */}
        <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="card-header-row" style={{ marginBottom: 2 }}>
            <div>
              <h2 className="card-title">
                <Users size={18} color="#c084fc" />
                <span>Live Heuristic Output</span>
              </h2>
              <p className="card-caption">
                {input.upcomingTrainNumber} · {input.upcomingTrainName}
              </p>
            </div>
            <RiskBadge level={prediction.peakRiskLevel} score={prediction.peakRiskScore} />
          </div>

          {prediction.warningMessage ? (
            <div
              className={`warning-banner ${prediction.peakRiskLevel === 'Critical' ? 'critical' : 'high'}`}
            >
              <AlertTriangle size={17} style={{ flexShrink: 0, marginTop: 2 }} />
              <span>{prediction.warningMessage}</span>
            </div>
          ) : (
            <div className="notice-banner">
              <span>
                Platform {input.platformNumber} is currently within Low/Moderate forecasted pressure bounds.
              </span>
            </div>
          )}

          <div className="metrics-row">
            <div className="metric-box">
              <div className="metric-label">Current Occupancy</div>
              <div className="metric-value">{prediction.currentOccupancyPercent}%</div>
              <div style={{ marginTop: 6 }}>
                <RiskBadge level={prediction.currentRiskLevel} score={prediction.currentRiskScore} />
              </div>
            </div>
            <div className="metric-box">
              <div className="metric-label">Net 10m Flow</div>
              <div className="metric-value">
                {input.expectedArrivals10m - input.expectedExits10m >= 0 ? '+' : ''}
                {input.expectedArrivals10m - input.expectedExits10m} pax
              </div>
              <div className="kpi-sub" style={{ marginTop: 6 }}>
                Arrivals {input.expectedArrivals10m} − Exits {input.expectedExits10m}
              </div>
            </div>
          </div>

          <div className="metrics-row">
            <div className="metric-box">
              <div className="metric-label">+5 Minute Prediction</div>
              <div className="metric-value">
                {prediction.forecast5m.predictedPassengers} pax
              </div>
              <div className="kpi-sub" style={{ margin: '4px 0 6px' }}>
                Occupancy: {prediction.forecast5m.occupancyPercent}%
              </div>
              <RiskBadge
                level={prediction.forecast5m.riskLevel}
                score={prediction.forecast5m.riskScore}
              />
            </div>

            <div className="metric-box">
              <div className="metric-label">+10 Minute Prediction</div>
              <div className="metric-value">
                {prediction.forecast10m.predictedPassengers} pax
              </div>
              <div className="kpi-sub" style={{ margin: '4px 0 6px' }}>
                Occupancy: {prediction.forecast10m.occupancyPercent}%
              </div>
              <RiskBadge
                level={prediction.forecast10m.riskLevel}
                score={prediction.forecast10m.riskScore}
              />
            </div>
          </div>

          <div className="control-group">
            <div style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-primary)' }}>
              10-Minute Risk Score Breakdown (Weighted Heuristic)
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>70% Predicted Occupancy Component</span>
                <span className="mono-num">
                  0.70 × {prediction.forecast10m.occupancyComponent} = {(0.7 * prediction.forecast10m.occupancyComponent).toFixed(1)}
                </span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>15% Normalized Train Delay Score</span>
                <span className="mono-num">
                  0.15 × {prediction.forecast10m.delayScore} = {(0.15 * prediction.forecast10m.delayScore).toFixed(1)}
                </span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>15% Normalized Incoming Pressure</span>
                <span className="mono-num">
                  0.15 × {prediction.forecast10m.incomingPressureScore} = {(0.15 * prediction.forecast10m.incomingPressureScore).toFixed(1)}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <CctvSimulationPanel feeds={cameraFeeds} />
    </>
  );
};
