import React, { useEffect, useState } from 'react';
import MetricCard from './MetricCard';
import EventFeed from './EventFeed';
import { Event, EventSummary, TopPage, UserMetrics } from '../types';
import * as api from '../services/api';

const Dashboard: React.FC = () => {
  const [summary, setSummary] = useState<EventSummary[]>([]);
  const [topPages, setTopPages] = useState<TopPage[]>([]);
  const [userMetrics, setUserMetrics] = useState<UserMetrics | null>(null);
  const [recentEvents, setRecentEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      const [summaryData, pagesData, usersData] = await Promise.all([
        api.getEventsSummary(),
        api.getTopPages(),
        api.getUserMetrics(),
      ]);
      setSummary(summaryData as EventSummary[]);
      setTopPages(pagesData as TopPage[]);
      setUserMetrics(usersData as UserMetrics);
      setLoading(false);
    } catch {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 5000);
    return () => clearInterval(interval);
  }, []);

  // Listen for SSE events
  useEffect(() => {
    let eventSource: EventSource | null = null;
    try {
      eventSource = new EventSource('/api/events/stream');
      eventSource.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          if (data.events) {
            setRecentEvents(data.events);
          }
        } catch {
          // ignore parse errors
        }
      };
    } catch {
      // SSE not available
    }
    return () => {
      if (eventSource) eventSource.close();
    };
  }, []);

  const totalEvents = summary.reduce((sum, s) => sum + s.count, 0);

  return (
    <div className="dashboard">
      <div className="metrics-grid">
        <MetricCard
          label="Total Events (24h)"
          value={totalEvents}
          change={12.5}
          loading={loading}
        />
        <MetricCard
          label="Unique Users"
          value={userMetrics?.unique_users || 0}
          change={5.2}
          loading={loading}
        />
        <MetricCard
          label="Active Sessions"
          value={userMetrics?.total_sessions || 0}
          change={-2.1}
          loading={loading}
        />
        <MetricCard
          label="Avg Events/Session"
          value={userMetrics?.avg_events_per_session?.toFixed(1) || '0'}
          change={8.3}
          loading={loading}
        />
      </div>

      <div className="dashboard-content">
        <div className="dashboard-main">
          <EventFeed events={recentEvents} />
        </div>
        <div className="dashboard-sidebar">
          <div className="top-pages">
            <h3>Top Pages</h3>
            {topPages.length === 0 ? (
              <div className="empty-state">No page data</div>
            ) : (
              <ul className="page-list">
                {topPages.map((page, idx) => (
                  <li key={idx} className="page-item">
                    <span className="page-url">{page.page_url}</span>
                    <span className="page-visits">{page.visits}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <div className="event-breakdown">
            <h3>Event Types</h3>
            {summary.map((s, idx) => (
              <div key={idx} className="breakdown-item">
                <span className="breakdown-type">{s.event_type}</span>
                <span className="breakdown-count">{s.count}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
