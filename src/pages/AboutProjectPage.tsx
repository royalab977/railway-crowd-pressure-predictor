import React from 'react';
import { Cpu, HelpCircle, Layers, ShieldAlert, Sparkles, Users } from 'lucide-react';

export const AboutProjectPage: React.FC = () => {
  return (
    <>
      <section className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
          <div>
            <h2 className="card-title" style={{ fontSize: '1.15rem' }}>
              <Sparkles size={19} color="#c084fc" />
              <span>AI-Based Predictive Crowd Pressure and Risk Management System for Railway Stations</span>
            </h2>
            <p className="card-caption">
              Working Frontend Demonstration Prototype — Built for visualization, transparency, and future AI/CV integration.
            </p>
          </div>
          <span className="badge badge-purple">Prototype v1.0</span>
        </div>

        <div className="split-grid">
          <div className="control-group">
            <h3 className="card-title" style={{ fontSize: '0.95rem' }}>
              Problem Statement
            </h3>
            <p style={{ fontSize: '0.87rem', color: 'var(--text-secondary)' }}>
              Railway platforms can become dangerously overcrowded during peak commuter hours or train delays. Passive monitoring alone often alerts staff only after congestion has already formed, leaving little time to manage stairwells, entry gates, or platform edge crowding.
            </p>
          </div>

          <div className="control-group">
            <h3 className="card-title" style={{ fontSize: '0.95rem' }}>
              Proposed Solution
            </h3>
            <p style={{ fontSize: '0.87rem', color: 'var(--text-secondary)' }}>
              Predict crowd pressure 5–10 minutes in advance by combining platform passenger counts, capacity limits, expected inflow/outflow, train delays, and a modular architecture ready for computer-vision CCTV integration—surfacing clear decision-support recommendations for human staff.
            </p>
          </div>
        </div>
      </section>

      {/* Prediction Formula & Limitations */}
      <section className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div className="card-header-row" style={{ marginBottom: 0 }}>
          <div>
            <h2 className="card-title">
              <Cpu size={18} color="#38bdf8" />
              <span>Transparent Prediction Engine Formula & Limitations</span>
            </h2>
            <p className="card-caption">
              The prediction logic resides in an isolated module (`src/prediction/crowdPredictionEngine.ts`) independent of the UI.
            </p>
          </div>
        </div>

        <div className="warning-banner high">
          <ShieldAlert size={18} style={{ flexShrink: 0, marginTop: 2 }} />
          <span>
            <strong>Important Disclaimer:</strong> This engine is a{' '}
            <strong>prototype heuristic</strong>, not a validated machine-learning prediction model, and is not certified for production railway safety operations. All sample counts, schedules, and CCTV feeds are simulated demonstration data.
          </span>
        </div>

        <pre className="formula-box">
{`1. Passenger Flow Forecasts (clamped at >= 0):
   5-min estimate  = max(0, current + 0.5 * expectedArrivals10m - 0.5 * expectedExits10m)
   10-min estimate = max(0, current + expectedArrivals10m - expectedExits10m)

2. Predicted Occupancy (%):
   predictedOccupancy = (predictedPassengers / platformCapacity) * 100

3. Normalized Components (0 to 100):
   occupancyComponent     = clamp(predictedOccupancy, 0, 100)
   normalizedDelayScore   = clamp((trainDelayMinutes / 30) * 100, 0, 100)
   normalizedIncoming     = clamp((expectedArrivals / (platformCapacity * 0.5)) * 100, 0, 100)

4. Composite Crowd-Risk Score (clamped 0 to 100):
   riskScore = round(clamp(
     0.70 * occupancyComponent +
     0.15 * normalizedDelayScore +
     0.15 * normalizedIncoming,
     0, 100
   ))

5. Risk Categories:
   0–39: Low  |  40–59: Moderate  |  60–79: High  |  80–100: Critical`}
        </pre>

        <div className="control-group">
          <h3 className="card-title" style={{ fontSize: '0.92rem' }}>
            <HelpCircle size={16} color="#c084fc" />
            <span>Model Limitations</span>
          </h3>
          <ul className="about-list">
            <li>Assumes linear passenger arrival and exit rates over a 10-minute horizon rather than non-linear surge arrivals when trains disembark simultaneously.</li>
            <li>Does not account for platform geometry, bottleneck width (stairs/escalators), or train coach door distribution.</li>
            <li>Weights (70% occupancy, 15% delay, 15% incoming pressure) are illustrative heuristic parameters, not empirically trained on station sensor logs.</li>
          </ul>
        </div>
      </section>

      {/* Target Users + Implemented vs Future */}
      <section className="charts-grid">
        <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <h2 className="card-title">
            <Users size={18} color="#38bdf8" />
            <span>Target Users</span>
          </h2>
          <ul className="about-list">
            <li><strong>Railway Authorities:</strong> Macro-level visibility into station congestion patterns and capacity bottlenecks.</li>
            <li><strong>Station Management:</strong> Proactive gate metering, platform assignment planning, and staff deployment.</li>
            <li><strong>Railway Security Staff:</strong> Early warning alerts and decision-support recommendations before critical density occurs.</li>
            <li><strong>Passengers:</strong> Safer platform environments and clearer directional guidance during delays or peak hours.</li>
          </ul>
        </div>

        <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <h2 className="card-title">
            <Layers size={18} color="#c084fc" />
            <span>Implemented vs. Proposed Future Capabilities</span>
          </h2>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div className="metric-box">
              <div className="metric-label" style={{ color: '#86efac', fontWeight: 600 }}>
                Currently Implemented (Prototype)
              </div>
              <ul className="about-list" style={{ marginTop: 6, fontSize: '0.8rem' }}>
                <li>Transparent 5m & 10m heuristic engine</li>
                <li>Interactive platform parameter simulator</li>
                <li>Labelled DEMO SIMULATION CCTV panels</li>
                <li>Automated High/Critical alerts & persistence</li>
                <li>Interactive Recharts graphs & CSV export</li>
              </ul>
            </div>
            <div className="metric-box">
              <div className="metric-label" style={{ color: '#7dd3fc', fontWeight: 600 }}>
                Proposed Future Integration
              </div>
              <ul className="about-list" style={{ marginTop: 6, fontSize: '0.8rem' }}>
                <li>Real CCTV-based passenger counting</li>
                <li>Computer-vision crowd density detection</li>
                <li>Real-time railway schedule & GTFS/API feeds</li>
                <li>Trained ML time-series forecasting models</li>
                <li>SMS/mobile alerts & multi-station network view</li>
              </ul>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};
