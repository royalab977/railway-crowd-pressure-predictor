import React, { useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { BarChart3, Download, Info } from 'lucide-react';
import {
  ARRIVAL_EXIT_TREND_SERIES,
  PEAK_CROWD_PERIODS,
} from '../data/sampleData';
import type { PlatformWithPrediction, RiskLevel } from '../types/railway';
import { exportPlatformsToCsv } from '../utils/csvExport';

interface DataAnalyticsPageProps {
  platforms: PlatformWithPrediction[];
}

const TOOLTIP_STYLE = {
  backgroundColor: '#0b1121',
  border: '1px solid rgba(56, 189, 248, 0.35)',
  borderRadius: '10px',
  color: '#f1f5f9',
  fontSize: '12px',
};

const RISK_COLORS: Record<RiskLevel, string> = {
  Low: '#22c55e',
  Moderate: '#eab308',
  High: '#f97316',
  Critical: '#ef4444',
};

export const DataAnalyticsPage: React.FC<DataAnalyticsPageProps> = ({
  platforms,
}) => {
  const [exportNote, setExportNote] = useState<string | null>(null);

  const avgOccupancy =
    platforms.length > 0
      ? (
          platforms.reduce(
            (sum, p) => sum + p.prediction.currentOccupancyPercent,
            0,
          ) / platforms.length
        ).toFixed(1)
      : '0.0';

  const avgForecast10mOccupancy =
    platforms.length > 0
      ? (
          platforms.reduce(
            (sum, p) => sum + p.prediction.forecast10m.occupancyPercent,
            0,
          ) / platforms.length
        ).toFixed(1)
      : '0.0';

  const platformCrowdComparison = platforms.map(({ input, prediction }) => ({
    name: `Platform ${input.platformNumber}`,
    'Current Occupancy %': prediction.currentOccupancyPercent,
    '10m Forecast %': prediction.forecast10m.occupancyPercent,
    'Risk Score': prediction.forecast10m.riskScore,
  }));

  const riskCounts: Record<RiskLevel, number> = {
    Low: 0,
    Moderate: 0,
    High: 0,
    Critical: 0,
  };
  for (const p of platforms) {
    riskCounts[p.prediction.forecast10m.riskLevel] += 1;
  }

  const riskDistributionData = (Object.keys(riskCounts) as RiskLevel[])
    .filter((level) => riskCounts[level] > 0)
    .map((level) => ({
      name: level,
      value: riskCounts[level],
      color: RISK_COLORS[level],
    }));

  const handleExportCsv = () => {
    exportPlatformsToCsv(platforms);
    setExportNote(
      `Exported ${platforms.length} platform rows (simulated demonstration data) to CSV.`,
    );
  };

  return (
    <>
      <div
        className="glass-card"
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 14,
        }}
      >
        <div>
          <h2 className="card-title">
            <BarChart3 size={18} color="#38bdf8" />
            <span>Station Analytics & Demonstration Export</span>
          </h2>
          <p className="card-caption">
            Aggregates current browser state with illustrative historical peak-period samples.
          </p>
        </div>

        <button type="button" className="btn btn-primary" onClick={handleExportCsv}>
          <Download size={15} />
          <span>Export Demo Data (CSV)</span>
        </button>
      </div>

      {exportNote && (
        <div className="notice-banner">
          <Info size={16} />
          <span>{exportNote}</span>
        </div>
      )}

      <section className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-top">
            <span>Average Current Occupancy</span>
          </div>
          <div className="kpi-value">{avgOccupancy}%</div>
          <div className="kpi-sub">Mean across {platforms.length} monitored platforms</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-top">
            <span>Average 10m Predicted Occupancy</span>
          </div>
          <div className="kpi-value">{avgForecast10mOccupancy}%</div>
          <div className="kpi-sub">Based on current arrival & exit rates</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-top">
            <span>Peak Sample Window</span>
          </div>
          <div className="kpi-value" style={{ fontSize: '1.25rem' }}>
            17:15 – 19:15
          </div>
          <div className="kpi-sub">Illustrative evening rush (82% avg occ.)</div>
        </div>
      </section>

      <section className="charts-grid">
        {/* Platform Crowd Comparison */}
        <div className="glass-card">
          <div className="card-header-row">
            <div>
              <h3 className="card-title">Platform Crowd Comparison</h3>
              <p className="card-caption">Occupancy percentage vs. 10-minute risk score.</p>
            </div>
            <span className="badge badge-info">Simulated</span>
          </div>
          <div style={{ width: '100%', height: 280 }}>
            <ResponsiveContainer>
              <BarChart data={platformCrowdComparison}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" />
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} />
                <YAxis stroke="#94a3b8" fontSize={12} />
                <Tooltip contentStyle={TOOLTIP_STYLE} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="Current Occupancy %" fill="#38bdf8" radius={[4, 4, 0, 0]} />
                <Bar dataKey="10m Forecast %" fill="#a855f7" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Risk Distribution */}
        <div className="glass-card">
          <div className="card-header-row">
            <div>
              <h3 className="card-title">10-Minute Risk Distribution</h3>
              <p className="card-caption">Share of monitored platforms by predicted risk category.</p>
            </div>
            <span className="badge badge-purple">Live State</span>
          </div>
          <div style={{ width: '100%', height: 280 }}>
            <ResponsiveContainer>
              <PieChart>
                <Pie
                  data={riskDistributionData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={58}
                  outerRadius={95}
                  paddingAngle={4}
                  label={({ name, value }) => `${name}: ${value}`}
                >
                  {riskDistributionData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip contentStyle={TOOLTIP_STYLE} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Passenger Arrival Trends */}
        <div className="glass-card">
          <div className="card-header-row">
            <div>
              <h3 className="card-title">Passenger Arrival Trends</h3>
              <p className="card-caption">Illustrative sample inflow and net crowd build-up.</p>
            </div>
            <span className="badge badge-purple">Sample Data</span>
          </div>
          <div style={{ width: '100%', height: 270 }}>
            <ResponsiveContainer>
              <LineChart data={ARRIVAL_EXIT_TREND_SERIES}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" />
                <XAxis dataKey="windowLabel" stroke="#94a3b8" fontSize={12} />
                <YAxis stroke="#94a3b8" fontSize={12} />
                <Tooltip contentStyle={TOOLTIP_STYLE} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Line type="monotone" dataKey="arrivals" name="Incoming Arrivals" stroke="#c084fc" strokeWidth={2.5} />
                <Line type="monotone" dataKey="netChange" name="Net Platform Gain" stroke="#38bdf8" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Peak Crowd Periods */}
        <div className="glass-card">
          <div className="card-header-row">
            <div>
              <h3 className="card-title">Peak Crowd Periods (Sample Profile)</h3>
              <p className="card-caption">Illustrative occupancy and peak risk score by station shift.</p>
            </div>
            <span className="badge badge-purple">Illustrative</span>
          </div>
          <div style={{ width: '100%', height: 270 }}>
            <ResponsiveContainer>
              <BarChart data={PEAK_CROWD_PERIODS}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" />
                <XAxis
                  dataKey="period"
                  stroke="#94a3b8"
                  fontSize={11}
                  tickFormatter={(v: string) => v.split(' ')[0] ?? v}
                />
                <YAxis domain={[0, 100]} stroke="#94a3b8" fontSize={12} />
                <Tooltip contentStyle={TOOLTIP_STYLE} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="avgOccupancy" name="Avg Occupancy %" fill="#38bdf8" radius={[4, 4, 0, 0]} />
                <Bar dataKey="peakRiskScore" name="Peak Risk Score" fill="#f97316" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>
    </>
  );
};
