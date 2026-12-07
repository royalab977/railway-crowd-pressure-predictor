export type NavPageId =
  | 'overview'
  | 'monitoring'
  | 'prediction'
  | 'schedule'
  | 'alerts'
  | 'analytics'
  | 'about';

export type RiskLevel = 'Low' | 'Moderate' | 'High' | 'Critical';

export type TrainStatus = 'On Time' | 'Delayed' | 'Approaching' | 'Boarding';

export type AlertStatus = 'active' | 'acknowledged' | 'resolved';

export interface PlatformInput {
  id: string;
  platformNumber: number;
  name: string;
  sector: string;
  currentPassengers: number;
  capacity: number;
  expectedArrivals10m: number;
  expectedExits10m: number;
  trainDelayMinutes: number;
  upcomingTrainNumber: string;
  upcomingTrainName: string;
  upcomingArrivalTime: string;
  minutesToArrival: number;
}

export interface ForecastPoint {
  horizonMinutes: 0 | 5 | 10;
  predictedPassengers: number;
  occupancyPercent: number;
  riskScore: number;
  riskLevel: RiskLevel;
  occupancyComponent: number;
  delayScore: number;
  incomingPressureScore: number;
}

export interface PlatformPrediction {
  platformId: string;
  platformNumber: number;
  currentOccupancyPercent: number;
  currentRiskScore: number;
  currentRiskLevel: RiskLevel;
  forecast5m: ForecastPoint;
  forecast10m: ForecastPoint;
  peakRiskScore: number;
  peakRiskLevel: RiskLevel;
  warningMessage: string | null;
  isWarningActive: boolean;
}

export interface PlatformWithPrediction {
  input: PlatformInput;
  prediction: PlatformPrediction;
}

export interface DensityHotspot {
  id: string;
  x: number; // percentage 0..100
  y: number; // percentage 0..100
  radius: number;
  intensity: 'low' | 'moderate' | 'high';
}

export interface CameraFeed {
  cameraId: string;
  platformId: string;
  platformNumber: number;
  zoneLabel: string;
  status: 'Simulated Stream' | 'Standby Simulation';
  lastUpdated: string;
  simulatedCount: number;
  isDemoSimulation: true;
  hotspots: DensityHotspot[];
}

export interface TrainScheduleItem {
  id: string;
  trainNumber: string;
  trainName: string;
  platformNumber: number;
  scheduledArrival: string;
  estimatedArrival: string;
  delayMinutes: number;
  status: TrainStatus;
  expectedBoarding: number;
}

export interface CrowdAlert {
  id: string;
  platformId: string;
  platformNumber: number;
  riskLevel: 'High' | 'Critical';
  riskScore: number;
  predictedPassengers: number;
  forecastTime: 'Within 5 minutes' | 'Within 10 minutes';
  description: string;
  suggestedAction: string;
  timestamp: string;
  status: AlertStatus;
}

export interface HistoricalPressurePoint {
  timeLabel: string;
  platform1: number;
  platform2: number;
  platform3: number;
  platform4: number;
  stationAverage: number;
}

export interface ArrivalExitTrendPoint {
  windowLabel: string;
  arrivals: number;
  exits: number;
  netChange: number;
}

export interface PeakPeriodSample {
  period: string;
  avgOccupancy: number;
  peakRiskScore: number;
  dominantPlatform: string;
}
