import React, { useState } from 'react';
import Dashboard from './components/Dashboard';
import ExperimentPanel from './components/ExperimentPanel';
import JourneyMap from './components/JourneyMap';
import { useWebSocket } from './hooks/useWebSocket';
import './App.css';

type Tab = 'dashboard' | 'experiments' | 'journeys';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<Tab>('dashboard');
  const { isConnected } = useWebSocket(
    `ws://${window.location.hostname}:3001`
  );

  return (
    <div className="app">
      <header className="app-header">
        <div className="header-left">
          <h1 className="app-title">ExperienceHub</h1>
          <span className="app-subtitle">Digital Experience Dashboard</span>
        </div>
        <div className="header-right">
          <span className={`ws-status ${isConnected ? 'connected' : 'disconnected'}`}>
            {isConnected ? 'Live' : 'Offline'}
          </span>
        </div>
      </header>
      <nav className="app-nav">
        <button
          className={`nav-tab ${activeTab === 'dashboard' ? 'active' : ''}`}
          onClick={() => setActiveTab('dashboard')}
        >
          Dashboard
        </button>
        <button
          className={`nav-tab ${activeTab === 'experiments' ? 'active' : ''}`}
          onClick={() => setActiveTab('experiments')}
        >
          Experiments
        </button>
        <button
          className={`nav-tab ${activeTab === 'journeys' ? 'active' : ''}`}
          onClick={() => setActiveTab('journeys')}
        >
          Journeys
        </button>
      </nav>
      <main className="app-main">
        {activeTab === 'dashboard' && <Dashboard />}
        {activeTab === 'experiments' && <ExperimentPanel />}
        {activeTab === 'journeys' && <JourneyMap />}
      </main>
    </div>
  );
};

export default App;
