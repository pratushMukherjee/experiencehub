import React from 'react';

interface MetricCardProps {
  label: string;
  value: string | number;
  change?: number;
  loading?: boolean;
}

const MetricCard: React.FC<MetricCardProps> = ({ label, value, change, loading }) => {
  const changeClass = change !== undefined && change >= 0 ? 'change-up' : 'change-down';
  const arrow = change !== undefined && change >= 0 ? '\u2191' : '\u2193';

  return (
    <div className="metric-card">
      <div className="metric-label">{label}</div>
      {loading ? (
        <div className="metric-value loading">--</div>
      ) : (
        <>
          <div className="metric-value">{typeof value === 'number' ? value.toLocaleString() : value}</div>
          {change !== undefined && (
            <div className={`metric-change ${changeClass}`}>
              {arrow} {Math.abs(change).toFixed(1)}%
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default MetricCard;
