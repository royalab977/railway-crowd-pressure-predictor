import React from 'react';
import {
  Activity,
  AlertTriangle,
  BarChart3,
  CalendarClock,
  Info,
  LayoutDashboard,
  SlidersHorizontal,
  TrainFront,
  X,
  type LucideIcon,
} from 'lucide-react';
import type { NavPageId } from '../types/railway';

interface SidebarProps {
  activePage: NavPageId;
  onSelectPage: (page: NavPageId) => void;
  activeAlertCount: number;
  isOpen: boolean;
  onClose: () => void;
}

const NAV_ITEMS: Array<{
  id: NavPageId;
  label: string;
  icon: LucideIcon;
}> = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'monitoring', label: 'Platform Monitoring', icon: SlidersHorizontal },
  { id: 'prediction', label: 'Crowd Prediction', icon: Activity },
  { id: 'schedule', label: 'Train Schedule', icon: CalendarClock },
  { id: 'alerts', label: 'Alert Center', icon: AlertTriangle },
  { id: 'analytics', label: 'Data & Analytics', icon: BarChart3 },
  { id: 'about', label: 'About Project', icon: Info },
];

export const Sidebar: React.FC<SidebarProps> = ({
  activePage,
  onSelectPage,
  activeAlertCount,
  isOpen,
  onClose,
}) => {
  return (
    <>
      <div
        className={`sidebar-backdrop ${isOpen ? 'open' : ''}`}
        onClick={onClose}
        aria-hidden="true"
      />
      <aside className={`sidebar ${isOpen ? 'open' : ''}`} aria-label="Main navigation">
        <div className="sidebar-brand">
          <div className="brand-icon">
            <TrainFront size={22} />
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div className="brand-title">Railway Crowd Pressure Predictor</div>
            <div className="brand-subtitle">Control Prototype</div>
          </div>
          <button
            type="button"
            className="mobile-menu-btn"
            onClick={onClose}
            aria-label="Close navigation menu"
          >
            <X size={16} />
          </button>
        </div>

        <nav className="sidebar-nav">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                className={`nav-item ${isActive ? 'active' : ''}`}
                onClick={() => {
                  onSelectPage(item.id);
                  onClose();
                }}
              >
                <span className="nav-item-main">
                  <Icon size={17} />
                  <span>{item.label}</span>
                </span>
                {item.id === 'alerts' && activeAlertCount > 0 && (
                  <span className="nav-badge">{activeAlertCount}</span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <div className="status-dot-row">
            <span className="pulse-dot" />
            <span>Demo Simulation Mode</span>
          </div>
          <div>
            Runs locally in browser state using sample station data. Not connected to live railway sensors.
          </div>
        </div>
      </aside>
    </>
  );
};
