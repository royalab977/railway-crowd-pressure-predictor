import React from 'react';
import { Menu, Radio } from 'lucide-react';
import type { NavPageId } from '../types/railway';

interface TopbarProps {
  activePage: NavPageId;
  clockText: string;
  systemStatusLabel: string;
  onOpenMenu: () => void;
}

const PAGE_TITLES: Record<NavPageId, { title: string; subtitle: string }> = {
  overview: {
    title: 'Station Control Overview',
    subtitle: '5–10 minute platform overcrowding risk summary across monitored platforms',
  },
  monitoring: {
    title: 'Interactive Platform Monitoring & CCTV Simulation',
    subtitle: 'Adjust passenger flow parameters and inspect simulated camera density panels',
  },
  prediction: {
    title: 'Crowd Prediction Graphs',
    subtitle: 'Short-term occupancy forecasts, arrival vs exit trends, and illustrative pressure history',
  },
  schedule: {
    title: 'Train Schedule Board',
    subtitle: 'Sample demonstration train arrivals, delays, and platform assignments',
  },
  alerts: {
    title: 'Decision-Support Alert Center',
    subtitle: 'Automated threshold warnings and preventive recommendations for human staff',
  },
  analytics: {
    title: 'Data & Analytics Reports',
    subtitle: 'Platform comparison, risk distribution, peak periods, and CSV data export',
  },
  about: {
    title: 'About Project & Prediction Methodology',
    subtitle: 'Architecture, transparent heuristic formulas, limitations, and future roadmap',
  },
};

export const Topbar: React.FC<TopbarProps> = ({
  activePage,
  clockText,
  systemStatusLabel,
  onOpenMenu,
}) => {
  const meta = PAGE_TITLES[activePage];
  return (
    <header className="topbar">
      <div className="topbar-left">
        <button
          type="button"
          className="mobile-menu-btn"
          onClick={onOpenMenu}
          aria-label="Open navigation menu"
        >
          <Menu size={18} />
        </button>
        <div>
          <h1 className="page-title">{meta.title}</h1>
          <p className="page-subtitle">{meta.subtitle}</p>
        </div>
      </div>

      <div className="topbar-right">
        <span className="demo-pill">
          <Radio size={13} />
          Demo Simulation
        </span>
        <span className="badge badge-info">{systemStatusLabel}</span>
        <span className="clock-pill" title="Local demonstration clock">
          {clockText}
        </span>
      </div>
    </header>
  );
};
