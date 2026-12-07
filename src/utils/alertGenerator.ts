import type { AlertStatus, CrowdAlert, PlatformWithPrediction } from '../types/railway';

export interface AlertStatusRecord {
  status: AlertStatus;
  updatedAt: string;
}

export type AlertStatusMap = Record<string, AlertStatusRecord>;

export function buildPreventiveAction(
  platformNumber: number,
  riskLevel: 'High' | 'Critical',
  delayMinutes: number,
): string {
  if (riskLevel === 'Critical') {
    const delayNote =
      delayMinutes >= 10
        ? ' Coordinate platform announcements regarding the delayed arrival and consider holding concourse entry gates briefly.'
        : ' Open secondary exit corridors and deploy crowd-marshal staff near platform stairs and escalators.';
    return `Decision-Support Recommendation (For Human Railway Staff): Initiate temporary passenger-flow metering at Platform ${platformNumber} entry points and dispatch station staff.${delayNote}`;
  }

  return `Decision-Support Recommendation (For Human Railway Staff): Monitor Platform ${platformNumber} escalators and concourse bottlenecks, and prepare staff for directional passenger guidance before the next train arrives.`;
}

export function generateDynamicAlerts(
  platforms: PlatformWithPrediction[],
  statusMap: AlertStatusMap,
  fallbackTimestamp: string,
): CrowdAlert[] {
  const alerts: CrowdAlert[] = [];

  for (const { input, prediction } of platforms) {
    const f5 = prediction.forecast5m;
    const f10 = prediction.forecast10m;

    const highestForecastScore = Math.max(f5.riskScore, f10.riskScore);
    if (highestForecastScore < 60) {
      continue;
    }

    const uses5m = f5.riskScore >= f10.riskScore;
    const targetForecast = uses5m ? f5 : f10;
    const riskLevel: 'High' | 'Critical' =
      targetForecast.riskScore >= 80 ? 'Critical' : 'High';
    const forecastTime: CrowdAlert['forecastTime'] =
      f5.riskLevel === riskLevel ? 'Within 5 minutes' : 'Within 10 minutes';

    const alertKey = `alert-${input.id}-${riskLevel}`;
    const stored = statusMap[alertKey];
    const status: AlertStatus = stored?.status ?? 'active';

    const description =
      riskLevel === 'Critical'
        ? `Platform ${input.platformNumber} may reach critical crowd pressure (${targetForecast.riskScore}/100, ~${targetForecast.predictedPassengers} passengers) ${forecastTime.toLowerCase()}. Consider passenger-flow management and coordination with station staff.`
        : `Platform ${input.platformNumber} is projected to enter high crowd pressure (${targetForecast.riskScore}/100, ~${targetForecast.predictedPassengers} passengers) ${forecastTime.toLowerCase()}.`;

    alerts.push({
      id: alertKey,
      platformId: input.id,
      platformNumber: input.platformNumber,
      riskLevel,
      riskScore: targetForecast.riskScore,
      predictedPassengers: targetForecast.predictedPassengers,
      forecastTime,
      description,
      suggestedAction: buildPreventiveAction(
        input.platformNumber,
        riskLevel,
        input.trainDelayMinutes,
      ),
      timestamp: stored?.updatedAt ?? fallbackTimestamp,
      status,
    });
  }

  return alerts.sort((a, b) => b.riskScore - a.riskScore);
}
