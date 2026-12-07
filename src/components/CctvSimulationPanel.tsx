import React from 'react';
import { Camera, Clock, Users } from 'lucide-react';
import type { CameraFeed } from '../types/railway';

interface CctvSimulationPanelProps {
  feeds: CameraFeed[];
}

export const CctvSimulationPanel: React.FC<CctvSimulationPanelProps> = ({ feeds }) => {
  return (
    <section className="glass-card">
      <div className="card-header-row">
        <div>
          <h2 className="card-title">
            <Camera size={18} color="#c084fc" />
            <span>CCTV Crowd Simulation Panels</span>
          </h2>
          <p className="card-caption">
            Placeholder density feeds structured via a modular vision adapter (`visionAdapter.ts`) for future computer-vision integration.
          </p>
        </div>
        <span className="cctv-sim-tag">DEMO SIMULATION</span>
      </div>

      <div className="notice-banner" style={{ marginBottom: 16 }}>
        <Camera size={16} style={{ flexShrink: 0 }} />
        <span>
          <strong>No live CCTV hardware connected.</strong> Passenger counts and thermal/density hotspots below are simulated from the platform state for demonstration only.
        </span>
      </div>

      <div className="cctv-grid">
        {feeds.map((feed) => (
          <div key={feed.cameraId} className="cctv-card">
            <div className="cctv-viewport">
              <div className="cctv-overlay-top">
                <span className="cctv-cam-id">{feed.cameraId}</span>
                <span className="cctv-sim-tag">DEMO SIMULATION</span>
              </div>

              {feed.hotspots.map((spot) => (
                <div
                  key={spot.id}
                  className={`cctv-hotspot ${spot.intensity}`}
                  style={{
                    left: `${spot.x}%`,
                    top: `${spot.y}%`,
                    width: `${spot.radius * 3.1}px`,
                    height: `${spot.radius * 3.1}px`,
                  }}
                />
              ))}

              <div className="cctv-platform-line" />
              <div
                style={{
                  position: 'absolute',
                  bottom: 6,
                  left: 12,
                  right: 12,
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: '0.68rem',
                  fontFamily: 'var(--font-mono)',
                  color: 'var(--text-secondary)',
                }}
              >
                <span>PLATFORM {feed.platformNumber} EDGE</span>
                <span>SYNTHETIC OVERLAY</span>
              </div>
            </div>

            <div className="cctv-meta">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <strong>Platform {feed.platformNumber}</strong>
                <span className="badge badge-purple">{feed.status}</span>
              </div>
              <div style={{ color: 'var(--text-secondary)', fontSize: '0.76rem' }}>
                {feed.zoneLabel}
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: 4, borderTop: '1px solid rgba(148,163,184,0.1)' }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, color: 'var(--text-secondary)' }}>
                  <Users size={14} color="#38bdf8" />
                  Sim. Count: <strong className="mono-num" style={{ color: '#fff' }}>{feed.simulatedCount}</strong>
                </span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, color: 'var(--text-muted)', fontSize: '0.74rem' }}>
                  <Clock size={12} />
                  {feed.lastUpdated}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};
