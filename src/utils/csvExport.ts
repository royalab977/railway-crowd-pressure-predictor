import type { PlatformWithPrediction } from '../types/railway';

export function exportPlatformsToCsv(platforms: PlatformWithPrediction[]): void {
  const headers = [
    'Platform Number',
    'Platform Name',
    'Sector',
    'Current Passengers',
    'Capacity',
    'Current Occupancy (%)',
    'Current Risk Score',
    'Current Risk Level',
    'Expected Arrivals (10m)',
    'Expected Exits (10m)',
    'Train Delay (min)',
    'Predicted 5m Passengers',
    'Predicted 5m Occupancy (%)',
    'Predicted 5m Risk Score',
    'Predicted 5m Risk Level',
    'Predicted 10m Passengers',
    'Predicted 10m Occupancy (%)',
    'Predicted 10m Risk Score',
    'Predicted 10m Risk Level',
    'Upcoming Train',
    'Data Source',
  ];

  const rows = platforms.map(({ input, prediction }) => [
    input.platformNumber,
    `"${input.name}"`,
    `"${input.sector}"`,
    input.currentPassengers,
    input.capacity,
    prediction.currentOccupancyPercent,
    prediction.currentRiskScore,
    prediction.currentRiskLevel,
    input.expectedArrivals10m,
    input.expectedExits10m,
    input.trainDelayMinutes,
    prediction.forecast5m.predictedPassengers,
    prediction.forecast5m.occupancyPercent,
    prediction.forecast5m.riskScore,
    prediction.forecast5m.riskLevel,
    prediction.forecast10m.predictedPassengers,
    prediction.forecast10m.occupancyPercent,
    prediction.forecast10m.riskScore,
    prediction.forecast10m.riskLevel,
    `"${input.upcomingTrainNumber} - ${input.upcomingTrainName}"`,
    '"Simulated Demo Data"',
  ]);

  const csvContent = [
    headers.join(','),
    ...rows.map((row) => row.join(',')),
  ].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const stamp = new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-');
  link.href = url;
  link.setAttribute('download', `railway-crowd-demo-report-${stamp}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
