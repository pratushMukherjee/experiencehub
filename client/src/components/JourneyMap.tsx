import React, { useEffect, useState } from 'react';
import { Journey, FunnelStep } from '../types';
import * as api from '../services/api';

const JourneyMap: React.FC = () => {
  const [journeys, setJourneys] = useState<Journey[]>([]);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [funnel, setFunnel] = useState<FunnelStep[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.listJourneys()
      .then((data) => {
        setJourneys(data as Journey[]);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (selectedId !== null) {
      api.getJourneyFunnel(selectedId)
        .then((data) => setFunnel(data as FunnelStep[]))
        .catch(() => setFunnel([]));
    }
  }, [selectedId]);

  if (loading) return <div className="loading-state">Loading journeys...</div>;

  const maxUsers = funnel.length > 0 ? funnel[0].users_entered : 1;

  return (
    <div className="journey-map">
      <h2>Customer Journeys</h2>
      <div className="journey-selector">
        {journeys.map((j) => (
          <button
            key={j.id}
            className={`journey-btn ${selectedId === j.id ? 'active' : ''}`}
            onClick={() => setSelectedId(j.id)}
          >
            <div>{j.name}</div>
            <div className="journey-meta">
              {j.total_users.toLocaleString()} users | {j.conversion_rate}% conversion
            </div>
          </button>
        ))}
      </div>
      {funnel.length > 0 ? (
        <div className="funnel-container">
          {funnel.map((step, idx) => {
            const widthPct = (step.users_entered / maxUsers) * 100;
            return (
              <div key={idx} className="funnel-step">
                <div className="funnel-step-header">
                  <span className="step-name">{step.step_name}</span>
                  <span className="step-users">{step.users_entered.toLocaleString()} users</span>
                </div>
                <div className="funnel-bar-container">
                  <div
                    className="funnel-bar"
                    style={{ width: `${widthPct}%` }}
                  />
                </div>
                <div className="funnel-step-footer">
                  <span>Drop-off: {step.drop_off_rate.toFixed(1)}%</span>
                  <span>Avg time: {step.avg_time_seconds}s</span>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="empty-state">Select a journey to view funnel</div>
      )}
    </div>
  );
};

export default JourneyMap;
