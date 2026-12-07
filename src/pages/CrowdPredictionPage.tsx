import React, { useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Activity, Info } from 'lucide-react';
import {
  ARRIVAL_EXIT_TREND_SERIES,
  HISTORICAL_PRESSURE_SERIES,
} from '../data/sampleData';
import type { PlatformWithPrediction } from '../types/railway';

interface CrowdPredictionPageProps {
  platforms: PlatformWithPrediction[];
}

const TOOLTIP_STYLE = {
  backgroundColor: '#0b1121',
  border: '1px solid rgba(56, 189, 248, 0.35)',
  borderRadius: '10px',
  color: '#f1f5f9',
  fontSize: '12px',
};

export const CrowdPredictionPage: React.FC<CrowdPredictionPageProps> = ({
  platforms,
}) => {
  const [focusPlatformId, setFocusPlatformId] = useState<string>('all');

  const passengerComparisonData = platforms.map(({ input, prediction }) => ({
    platform: `P${input.platformNumber}`,
    Current: input.currentPassengers,
    'In 5 Min': prediction.forecast5m.predictedPassengers,
    'In 10 Min': prediction.forecast10m.predictedPassengers,
    Capacity: input.capacity,
  }));

  const forecastTrajectoryData = [
    {
      horizon: 'Now (0m)',
      ...Object.fromEntries(
        platforms.map((p) => [
          `P${p.input.platformNumber}`,
          p.prediction.currentRiskScore,
        ]),
      ),
    },
    {
      horizon: '+5 Min',
      ...Object.fromEntries(
        platforms.map((p) => [
          `P${p.input.platformNumber}`,
          p.prediction.forecast5m.riskScore,
        ]),
      ),
    },
    {
      horizon: '+10 Min',
      ...Object.fromEntries(
        platforms.map((p) => [
          `P${p.input.platformNumber}`,
          p.prediction.forecast10m.riskScore,
        ]),
      ),
    },
  ];

  const platformComparisonMetrics = platforms.map(({ input, prediction }) => ({
    platform: `Platform ${input.platformNumber}`,
    'Current Occupancy %': prediction.currentOccupancyPercent,
    '10m Pred. Occupancy %': prediction.forecast10m.occupancyPercent,
    '10m Risk Score': prediction.forecast10m.riskScore,
  }));

  const selectedPlatform =
    focusPlatformId === 'all'
      ? null
      : platforms.find((p) => p.input.id === focusPlatformId) ?? null;

  return (
    <>
      <div className="notice-banner">
        <Info size={16} style={{ flexShrink: 0 }} />
        <span>
          <strong>Simulated & Illustrative Charts:</strong> Forecasts update live from your platform parameters; historical pressure and trend series use representative sample data.
        </span>
      </div>

      <section className="charts-grid">
        {/* 1. Current vs Predicted Passenger Count */}
        <div className="glass-card">
          <div className="card-header-row">
            <div>
              <h2 className="card-title">
                <Activity size={17} color="#38bdf8" />
                <span>Current vs. Predicted Passenger Count</span>
              </h2>
              <p className="card-caption">
                Simulated live counts alongside +5m and +10m heuristic projections.
              </p>
            </div>
            <span className="badge badge-purple">Simulated</span>
          </div>
          <div style={{ width: '100%', height: 290 }}>
            <ResponsiveContainer>
              <BarChart data={passengerComparisonData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" />
                <XAxis dataKey="platform" stroke="#94a3b8" fontSize={12} />
                <YAxis stroke="#94a3b8" fontSize={12} />
                <Tooltip contentStyle={TOOLTIP_STYLE} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="Current" fill="#38bdf8" radius={[4, 4, 0, 0]} />
                <Bar dataKey="In 5 Min" fill="#818cf8" radius={[4, 4, 0, 0]} />
                <Bar dataKey="In 10 Min" fill="#a855f7" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 2. 5-minute and 10-minute Crowd Forecasts */}
        <div className="glass-card">
          <div className="card-header-row">
            <div>
              <h2 className="card-title">5-Minute & 10-Minute Risk Forecasts</h2>
              <p className="card-caption">
                Projected risk score trajectory with High (60) and Critical (80) thresholds.
              </p>
            </div>
            <select
              aria-label="Filter forecast trajectory by platform"
              className="select-field"
              value={focusPlatformId}
              onChange={(e) => setFocusPlatformId(e.target.value)}
            >
              <option value="all">All Platforms</option>
              {platforms.map((p) => (
                <option key={p.input.id} value={p.input.id}>
                  Platform {p.input.platformNumber}
                </option>
              ))}
            </select>
          </div>
          <div style={{ width: '100%', height: 290 }}>
            <ResponsiveContainer>
              <LineChart data={forecastTrajectoryData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" />
                <XAxis dataKey="horizon" stroke="#94a3b8" fontSize={12} />
                <YAxis domain={[0, 100]} stroke="#94a3b8" fontSize={12} />
                <Tooltip contentStyle={TOOLTIP_STYLE} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <ReferenceLine y={60} stroke="#f97316" strokeDasharray="4 4" label={{ value: 'High (60)', fill: '#fdba74', fontSize: 11 }} />
                <ReferenceLine y={80} stroke="#ef4444" strokeDasharray="4 4" label={{ value: 'Critical (80)', fill: '#fca5a5', fontSize: 11 }} />
                {(selectedPlatform ? [selectedPlatform] : platforms).map((p, idx) => {
                  const colors = ['#38bdf8', '#c084fc', '#f43f5e', '#f59e0b'];
                  const key = `P${p.input.platformNumber}`;
                  return (
                    <Line
                      key={key}
                      type="monotone"
                      dataKey={key}
                      stroke={colors[(p.input.platformNumber - 1) % colors.length] ?? colors[idx % colors.length]}
                      strokeWidth={2.5}
                      dot={{ r: 4 }}
                    />
                  );
                })}
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 3. Platform-wise Crowd Comparison */}
        <div className="glass-card">
          <div className="card-header-row">
            <div>
              <h2 className="card-title">Platform-Wise Crowd Comparison</h2>
              <p className="card-caption">
                Current occupancy %, 10-minute predicted occupancy %, and composite risk score.
              </p>
            </div>
            <span className="badge badge-info">Simulated</span>
          </div>
          <div style={{ width: '100%', height: 290 }}>
            <ResponsiveContainer>
              <BarChart data={platformComparisonMetrics}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" />
                <XAxis dataKey="platform" stroke="#94a3b8" fontSize={12} />
                <YAxis stroke="#94a3b8" fontSize={12} />
                <Tooltip contentStyle={TOOLTIP_STYLE} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="Current Occupancy %" fill="#38bdf8" radius={[4, 4, 0, 0]} />
                <Bar dataKey="10m Pred. Occupancy %" fill="#a855f7" radius={[4, 4, 0, 0]} />
                <Bar dataKey="10m Risk Score" fill="#f97316" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 4. Passenger Arrival vs Exit Trends */}
        <div className="glass-card">
          <div className="card-header-row">
            <div>
              <h2 className="card-title">Passenger Arrival vs. Exit Trends</h2>
              <p className="card-caption">
                Illustrative station-wide inflow vs outflow across 10-minute sample windows.
              </p>
            </div>
            <span className="badge badge-purple">Illustrative Sample</span>
          </div>
          <div style={{ width: '100%', height: 290 }}>
            <ResponsiveContainer>
              <AreaChart data={ARRIVAL_EXIT_TREND_SERIES}>
                <defs>
                  <linearGradient id="gradArrivals" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#a855f7" stopOpacity={0.45} />
                    <stop offset="95%" stopColor="#a855f7" stopOpacity={0.02} />
                  </linearGradient>
                  <linearGradient id="gradExits" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#38bdf8" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#38bdf8" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" />
                <XAxis dataKey="windowLabel" stroke="#94a3b8" fontSize={12} />
                <YAxis stroke="#94a3b8" fontSize={12} />
                <Tooltip contentStyle={TOOLTIP_STYLE} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Area
                  type="monotone"
                  dataKey="arrivals"
                  name="Arrivals"
                  stroke="#c084fc"
                  fill="url(#gradArrivals)"
                  strokeWidth={2}
                />
                <Area
                  type="monotone"
                  dataKey="exits"
                  name="Exits"
                  stroke="#38bdf8"
                  fill="url(#gradExits)"
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 5. Historical Sample Crowd-Pressure Chart */}
        <div className="glass-card chart-span-2">
          <div className="card-header-row">
            <div>
              <h2 className="card-title">Historical Sample Crowd-Pressure Trend (15:00 – 18:00)</h2>
              <p className="card-caption">
                Illustrative 3-hour demo progression showing evening rush accumulation across sample platforms.
              </p>
            </div>
            <span className="badge badge-purple">Illustrative Sample Data</span>
          </div>
          <div style={{ width: '100%', height: 310 }}>
            <ResponsiveContainer>
              <LineChart data={HISTORICAL_PRESSURE_SERIES}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" />
                <XAxis dataKey="timeLabel" stroke="#94a3b8" fontSize={12} />
                <YAxis domain={[0, 100]} stroke="#94a3b8" fontSize={12} />
                <Tooltip contentStyle={TOOLTIP_STYLE} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <ReferenceLine y={60} stroke="#f97316" strokeDasharray="4 4" />
                <ReferenceLine y={80} stroke="#ef4444" strokeDasharray="4 4" />
                <Line type="monotone" dataKey="platform1" name="Platform 1" stroke="#38bdf8" strokeWidth={2} />
                <Line type="monotone" dataKey="platform2" name="Platform 2" stroke="#c084fc" strokeWidth={2} />
                <Line type="monotone" dataKey="platform3" name="Platform 3" stroke="#ef4444" strokeWidth={2.5} />
                <Line type="monotone" dataKey="platform4" name="Platform 4" stroke="#f59e0b" strokeWidth={2} />
                <Line type="monotone" dataKey="stationAverage" name="Station Avg" stroke="#94a3b8" strokeDasharray="5 5" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>
    </>
  );
};
