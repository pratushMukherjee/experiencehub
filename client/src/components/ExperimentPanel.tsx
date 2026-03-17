import React, { useEffect, useState } from 'react';
import { Experiment, ExperimentResults } from '../types';
import * as api from '../services/api';

const statusColors: Record<string, string> = {
  draft: '#888',
  running: '#4a9eff',
  paused: '#ffa500',
  completed: '#50c878',
};

const ExperimentPanel: React.FC = () => {
  const [experiments, setExperiments] = useState<Experiment[]>([]);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [results, setResults] = useState<ExperimentResults | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.listExperiments()
      .then((data) => {
        setExperiments(data as Experiment[]);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (selectedId !== null) {
      api.getExperimentResults(selectedId)
        .then((data) => setResults(data as ExperimentResults))
        .catch(() => setResults(null));
    }
  }, [selectedId]);

  if (loading) return <div className="loading-state">Loading experiments...</div>;

  return (
    <div className="experiment-panel">
      <h2>A/B Experiments</h2>
      <div className="experiment-grid">
        <div className="experiment-list">
          {experiments.map((exp) => (
            <div
              key={exp.id}
              className={`experiment-item ${selectedId === exp.id ? 'selected' : ''}`}
              onClick={() => setSelectedId(exp.id)}
            >
              <div className="experiment-header">
                <span className="experiment-name">{exp.name}</span>
                <span
                  className="status-badge"
                  style={{ backgroundColor: statusColors[exp.status] }}
                >
                  {exp.status}
                </span>
              </div>
              <div className="experiment-desc">{exp.description || 'No description'}</div>
            </div>
          ))}
        </div>
        <div className="experiment-detail">
          {results ? (
            <>
              <h3>{results.experiment.name}</h3>
              <div className="variant-comparison">
                <div className="variant-card">
                  <h4>{results.experiment.variant_a_name}</h4>
                  <div className="variant-stats">
                    <div>Impressions: {results.experiment.variant_a_impressions.toLocaleString()}</div>
                    <div>Conversions: {results.experiment.variant_a_conversions.toLocaleString()}</div>
                    <div className="conversion-rate">Rate: {(results.variant_a_rate * 100).toFixed(2)}%</div>
                  </div>
                </div>
                <div className="variant-card">
                  <h4>{results.experiment.variant_b_name}</h4>
                  <div className="variant-stats">
                    <div>Impressions: {results.experiment.variant_b_impressions.toLocaleString()}</div>
                    <div>Conversions: {results.experiment.variant_b_conversions.toLocaleString()}</div>
                    <div className="conversion-rate">Rate: {(results.variant_b_rate * 100).toFixed(2)}%</div>
                  </div>
                </div>
              </div>
              <div className="traffic-split">
                <div className="split-label">Traffic Split</div>
                <div className="split-bar">
                  <div
                    className="split-a"
                    style={{ width: `${(1 - results.experiment.traffic_split) * 100}%` }}
                  >
                    {((1 - results.experiment.traffic_split) * 100).toFixed(0)}%
                  </div>
                  <div
                    className="split-b"
                    style={{ width: `${results.experiment.traffic_split * 100}%` }}
                  >
                    {(results.experiment.traffic_split * 100).toFixed(0)}%
                  </div>
                </div>
              </div>
              <div className="stats-summary">
                <div>Lift: {results.lift.toFixed(2)}%</div>
                <div>Z-Score: {results.z_score.toFixed(4)}</div>
                <div>P-Value: {results.p_value.toFixed(4)}</div>
                <div className={`significance ${results.significant ? 'significant' : 'not-significant'}`}>
                  {results.significant ? 'Statistically Significant' : 'Not Significant'}
                </div>
              </div>
            </>
          ) : (
            <div className="empty-state">Select an experiment to view details</div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ExperimentPanel;
