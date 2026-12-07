import React, { useEffect, useMemo, useState } from 'react';
import { Sidebar } from './components/Sidebar';
import { Topbar } from './components/Topbar';
import { INITIAL_PLATFORMS, SAMPLE_TRAIN_SCHEDULE } from './data/sampleData';
import { AboutProjectPage } from './pages/AboutProjectPage';
import { AlertCenterPage } from './pages/AlertCenterPage';
import { CrowdPredictionPage } from './pages/CrowdPredictionPage';
import { DataAnalyticsPage } from './pages/DataAnalyticsPage';
import { OverviewPage } from './pages/OverviewPage';
import { PlatformMonitoringPage } from './pages/PlatformMonitoringPage';
import { TrainSchedulePage } from './pages/TrainSchedulePage';
import { predictPlatformCrowd } from './prediction/crowdPredictionEngine';
import { simulatedVisionProvider } from './prediction/visionAdapter';
import type {
  NavPageId,
  PlatformInput,
  PlatformWithPrediction,
} from './types/railway';
import {
  generateDynamicAlerts,
  type AlertStatusMap,
} from './utils/alertGenerator';
import { formatTimeNow } from './utils/formatters';

const STORAGE_KEYS = {
  platforms: 'rcpp_demo_platforms_v1',
  alertStatuses: 'rcpp_demo_alert_statuses_v1',
  activePage: 'rcpp_demo_active_page_v1',
} as const;

function loadStoredPlatforms(): PlatformInput[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.platforms);
    if (!raw) return INITIAL_PLATFORMS;
    const parsed = JSON.parse(raw) as PlatformInput[];
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed;
    }
  } catch {
    // Ignore malformed storage and fall back to sample defaults
  }
  return INITIAL_PLATFORMS;
}

function loadStoredAlertStatuses(): AlertStatusMap {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.alertStatuses);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as AlertStatusMap;
    if (parsed && typeof parsed === 'object') {
      return parsed;
    }
  } catch {
    // Ignore malformed storage
  }
  return {};
}

function loadStoredPage(): NavPageId {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.activePage) as NavPageId | null;
    const validPages: NavPageId[] = [
      'overview',
      'monitoring',
      'prediction',
      'schedule',
      'alerts',
      'analytics',
      'about',
    ];
    if (raw && validPages.includes(raw)) return raw;
  } catch {
    // Ignore
  }
  return 'overview';
}

export const App: React.FC = () => {
  const [activePage, setActivePage] = useState<NavPageId>(loadStoredPage);
  const [platforms, setPlatforms] = useState<PlatformInput[]>(loadStoredPlatforms);
  const [selectedPlatformId, setSelectedPlatformId] = useState<string>(
    () => loadStoredPlatforms()[0]?.id ?? 'platform-1',
  );
  const [alertStatuses, setAlertStatuses] = useState<AlertStatusMap>(
    loadStoredAlertStatuses,
  );
  const [clockText, setClockText] = useState<string>(formatTimeNow);
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setClockText(formatTimeNow());
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.platforms, JSON.stringify(platforms));
    } catch {
      // Ignore storage quota errors
    }
  }, [platforms]);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEYS.alertStatuses,
        JSON.stringify(alertStatuses),
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [alertStatuses]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.activePage, activePage);
    } catch {
      // Ignore
    }
  }, [activePage]);

  const platformsWithPredictions: PlatformWithPrediction[] = useMemo(() => {
    return platforms.map((input) => ({
      input,
      prediction: predictPlatformCrowd(input),
    }));
  }, [platforms]);

  const cameraFeeds = useMemo(() => {
    return simulatedVisionProvider.getCameraFeeds(
      platformsWithPredictions,
      clockText,
    );
  }, [platformsWithPredictions, clockText]);

  const alerts = useMemo(() => {
    return generateDynamicAlerts(
      platformsWithPredictions,
      alertStatuses,
      clockText,
    );
  }, [platformsWithPredictions, alertStatuses, clockText]);

  const activeAlertCount = useMemo(
    () => alerts.filter((a) => a.status !== 'resolved').length,
    [alerts],
  );

  const systemStatusLabel = useMemo(() => {
    const hasCritical = platformsWithPredictions.some(
      (p) => p.prediction.peakRiskLevel === 'Critical',
    );
    const hasHigh = platformsWithPredictions.some(
      (p) => p.prediction.peakRiskLevel === 'High',
    );
    if (hasCritical) return 'Critical Watch';
    if (hasHigh) return 'Elevated Pressure';
    return 'Nominal Flow';
  }, [platformsWithPredictions]);

  const handleUpdatePlatform = (id: string, patch: Partial<PlatformInput>) => {
    setPlatforms((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...patch } : item)),
    );
  };

  const handleResetDemoData = () => {
    setPlatforms(INITIAL_PLATFORMS);
    setAlertStatuses({});
    setSelectedPlatformId(INITIAL_PLATFORMS[0].id);
  };

  const handleInspectPlatform = (platformId: string) => {
    setSelectedPlatformId(platformId);
    setActivePage('monitoring');
  };

  const handleAcknowledgeAlert = (alertId: string) => {
    setAlertStatuses((prev) => ({
      ...prev,
      [alertId]: { status: 'acknowledged', updatedAt: formatTimeNow() },
    }));
  };

  const handleResolveAlert = (alertId: string) => {
    setAlertStatuses((prev) => ({
      ...prev,
      [alertId]: { status: 'resolved', updatedAt: formatTimeNow() },
    }));
  };

  const handleReopenAlert = (alertId: string) => {
    setAlertStatuses((prev) => ({
      ...prev,
      [alertId]: { status: 'active', updatedAt: formatTimeNow() },
    }));
  };

  return (
    <div className="app-shell">
      <Sidebar
        activePage={activePage}
        onSelectPage={setActivePage}
        activeAlertCount={activeAlertCount}
        isOpen={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
      />

      <div className="main-workspace">
        <Topbar
          activePage={activePage}
          clockText={clockText}
          systemStatusLabel={systemStatusLabel}
          onOpenMenu={() => setMobileMenuOpen(true)}
        />

        <main className="page-content">
          {activePage === 'overview' && (
            <OverviewPage
              platforms={platformsWithPredictions}
              trains={SAMPLE_TRAIN_SCHEDULE}
              systemStatusLabel={systemStatusLabel}
              onInspectPlatform={handleInspectPlatform}
              onNavigate={setActivePage}
            />
          )}

          {activePage === 'monitoring' && (
            <PlatformMonitoringPage
              platforms={platformsWithPredictions}
              selectedPlatformId={selectedPlatformId}
              onSelectPlatform={setSelectedPlatformId}
              onUpdatePlatform={handleUpdatePlatform}
              onResetDemoData={handleResetDemoData}
              cameraFeeds={cameraFeeds}
            />
          )}

          {activePage === 'prediction' && (
            <CrowdPredictionPage platforms={platformsWithPredictions} />
          )}

          {activePage === 'schedule' && (
            <TrainSchedulePage trains={SAMPLE_TRAIN_SCHEDULE} />
          )}

          {activePage === 'alerts' && (
            <AlertCenterPage
              alerts={alerts}
              onAcknowledge={handleAcknowledgeAlert}
              onResolve={handleResolveAlert}
              onReopen={handleReopenAlert}
            />
          )}

          {activePage === 'analytics' && (
            <DataAnalyticsPage platforms={platformsWithPredictions} />
          )}

          {activePage === 'about' && <AboutProjectPage />}
        </main>
      </div>
    </div>
  );
};

export default App;
