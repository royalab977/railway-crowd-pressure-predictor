import type { RiskLevel, TrainStatus } from '../types/railway';

export function getRiskBadgeClass(level: RiskLevel): string {
  switch (level) {
    case 'Critical':
      return 'badge-critical';
    case 'High':
      return 'badge-high';
    case 'Moderate':
      return 'badge-moderate';
    case 'Low':
    default:
      return 'badge-low';
  }
}

export function getTrainStatusClass(status: TrainStatus): string {
  switch (status) {
    case 'Delayed':
      return 'badge-critical';
    case 'Approaching':
      return 'badge-info';
    case 'Boarding':
      return 'badge-purple';
    case 'On Time':
    default:
      return 'badge-low';
  }
}

export function formatTimeNow(): string {
  const now = new Date();
  return now.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

export function formatNumber(value: number): string {
  return value.toLocaleString();
}
