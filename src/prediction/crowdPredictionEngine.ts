import type {
  ForecastPoint,
  PlatformInput,
  PlatformPrediction,
  RiskLevel,
} from '../types/railway';

/**
 * Transparent Crowd Prediction Engine (Prototype Heuristic)
 *
 * Designed to stay decoupled from React/UI code so a validated ML or
 * computer-vision forecasting service can replace `predictPlatformCrowd` later
 * without rewriting UI components.
 */

export const PREDICTION_WEIGHTS = {
  occupancy: 0.7,
  delay: 0.15,
  incomingPressure: 0.15,
} as const;

export const NORMALIZATION_CAPS = {
  maxDelayMinutesForFullScore: 30,
  incomingRatioOfCapacityForFullScore: 0.5,
} as const;

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function classifyRiskLevel(score: number): RiskLevel {
  if (score >= 80) return 'Critical';
  if (score >= 60) return 'High';
  if (score >= 40) return 'Moderate';
  return 'Low';
}

export function computeOccupancyPercent(passengers: number, capacity: number): number {
  if (capacity <= 0) return 0;
  return Number(((Math.max(0, passengers) / capacity) * 100).toFixed(1));
}

export function normalizeDelayScore(trainDelayMinutes: number): number {
  const safeDelay = Math.max(0, trainDelayMinutes);
  const ratio = safeDelay / NORMALIZATION_CAPS.maxDelayMinutesForFullScore;
  return Number(clamp(ratio * 100, 0, 100).toFixed(1));
}

export function normalizeIncomingPressure(
  expectedArrivals: number,
  capacity: number,
): number {
  if (capacity <= 0) return 0;
  const referenceCapacity =
    capacity * NORMALIZATION_CAPS.incomingRatioOfCapacityForFullScore;
  const ratio = Math.max(0, expectedArrivals) / Math.max(1, referenceCapacity);
  return Number(clamp(ratio * 100, 0, 100).toFixed(1));
}

export function computeRiskScore(
  occupancyPercent: number,
  delayScore: number,
  incomingPressureScore: number,
): { score: number; occupancyComponent: number } {
  const occupancyComponent = Number(clamp(occupancyPercent, 0, 100).toFixed(1));
  const raw =
    PREDICTION_WEIGHTS.occupancy * occupancyComponent +
    PREDICTION_WEIGHTS.delay * delayScore +
    PREDICTION_WEIGHTS.incomingPressure * incomingPressureScore;

  return {
    score: Math.round(clamp(raw, 0, 100)),
    occupancyComponent,
  };
}

/**
 * Computes 5-minute and 10-minute passenger forecasts and crowd-risk scores.
 *
 * Formulas:
 * - 5-min estimate:  max(0, current + 0.5 * expectedArrivals10m - 0.5 * expectedExits10m)
 * - 10-min estimate: max(0, current + expectedArrivals10m - expectedExits10m)
 * - Predicted occupancy: (predictedPassengers / capacity) * 100
 * - Risk score: clamp(0.70 * min(occupancy, 100) + 0.15 * delayScore + 0.15 * incomingScore, 0, 100)
 */
export function predictPlatformCrowd(input: PlatformInput): PlatformPrediction {
  const safeCurrent = Math.max(0, Math.round(input.currentPassengers));
  const safeCapacity = Math.max(1, Math.round(input.capacity));
  const safeArrivals = Math.max(0, Math.round(input.expectedArrivals10m));
  const safeExits = Math.max(0, Math.round(input.expectedExits10m));
  const safeDelay = Math.max(0, Math.round(input.trainDelayMinutes));

  const delayScore = normalizeDelayScore(safeDelay);
  const incomingPressure10m = normalizeIncomingPressure(safeArrivals, safeCapacity);
  const incomingPressure5m = normalizeIncomingPressure(
    safeArrivals * 0.5,
    safeCapacity,
  );

  // Current baseline risk
  const currentOccupancyPercent = computeOccupancyPercent(safeCurrent, safeCapacity);
  const currentRisk = computeRiskScore(
    currentOccupancyPercent,
    delayScore,
    incomingPressure5m,
  );
  const currentRiskLevel = classifyRiskLevel(currentRisk.score);

  // 5-minute forecast
  const predicted5mPassengers = Math.max(
    0,
    Math.round(safeCurrent + 0.5 * safeArrivals - 0.5 * safeExits),
  );
  const occupancy5m = computeOccupancyPercent(predicted5mPassengers, safeCapacity);
  const risk5m = computeRiskScore(occupancy5m, delayScore, incomingPressure5m);
  const forecast5m: ForecastPoint = {
    horizonMinutes: 5,
    predictedPassengers: predicted5mPassengers,
    occupancyPercent: occupancy5m,
    riskScore: risk5m.score,
    riskLevel: classifyRiskLevel(risk5m.score),
    occupancyComponent: risk5m.occupancyComponent,
    delayScore,
    incomingPressureScore: incomingPressure5m,
  };

  // 10-minute forecast
  const predicted10mPassengers = Math.max(
    0,
    Math.round(safeCurrent + safeArrivals - safeExits),
  );
  const occupancy10m = computeOccupancyPercent(predicted10mPassengers, safeCapacity);
  const risk10m = computeRiskScore(occupancy10m, delayScore, incomingPressure10m);
  const forecast10m: ForecastPoint = {
    horizonMinutes: 10,
    predictedPassengers: predicted10mPassengers,
    occupancyPercent: occupancy10m,
    riskScore: risk10m.score,
    riskLevel: classifyRiskLevel(risk10m.score),
    occupancyComponent: risk10m.occupancyComponent,
    delayScore,
    incomingPressureScore: incomingPressure10m,
  };

  const peakRiskScore = Math.max(
    currentRisk.score,
    forecast5m.riskScore,
    forecast10m.riskScore,
  );
  const peakRiskLevel = classifyRiskLevel(peakRiskScore);

  let warningMessage: string | null = null;
  if (forecast10m.riskLevel === 'Critical' || forecast5m.riskLevel === 'Critical') {
    const horizon = forecast5m.riskLevel === 'Critical' ? '5 minutes' : '10 minutes';
    warningMessage = `Critical overcrowding risk forecasted on Platform ${input.platformNumber} within ${horizon} (${Math.max(forecast5m.predictedPassengers, forecast10m.predictedPassengers)} est. passengers).`;
  } else if (forecast10m.riskLevel === 'High' || forecast5m.riskLevel === 'High') {
    const horizon = forecast5m.riskLevel === 'High' ? '5 minutes' : '10 minutes';
    warningMessage = `High crowd pressure projected on Platform ${input.platformNumber} within ${horizon}. Prepare passenger-flow guidance.`;
  }

  return {
    platformId: input.id,
    platformNumber: input.platformNumber,
    currentOccupancyPercent,
    currentRiskScore: currentRisk.score,
    currentRiskLevel,
    forecast5m,
    forecast10m,
    peakRiskScore,
    peakRiskLevel,
    warningMessage,
    isWarningActive: peakRiskLevel === 'High' || peakRiskLevel === 'Critical',
  };
}
