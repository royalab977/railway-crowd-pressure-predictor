import React from 'react';
import type { RiskLevel } from '../types/railway';
import { getRiskBadgeClass } from '../utils/formatters';

interface RiskBadgeProps {
  level: RiskLevel;
  score?: number;
}

export const RiskBadge: React.FC<RiskBadgeProps> = ({ level, score }) => {
  return (
    <span className={`badge ${getRiskBadgeClass(level)}`}>
      {level}
      {typeof score === 'number' ? ` (${score})` : ''}
    </span>
  );
};
