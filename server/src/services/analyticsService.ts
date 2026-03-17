import { queryAll, queryOne, runSql } from '../database';
import { Event, EventSummary, TopPage, UserMetrics, RealtimeMetric } from '../types';

export class AnalyticsService {
  trackEvent(event: Omit<Event, 'id' | 'created_at'>): Event {
    const id = runSql(
      `INSERT INTO events (event_type, event_name, user_id, session_id, page_url, properties, timestamp)
       VALUES (?, ?, ?, ?, ?, ?, COALESCE(?, datetime('now')))`,
      [
        event.event_type,
        event.event_name,
        event.user_id,
        event.session_id,
        event.page_url || null,
        event.properties || null,
        event.timestamp || null,
      ]
    );
    return { id, ...event };
  }

  getEventsSummary(hours: number = 24): EventSummary[] {
    return queryAll<EventSummary>(
      `SELECT event_type, COUNT(*) as count
       FROM events
       WHERE timestamp >= datetime('now', ?)
       GROUP BY event_type
       ORDER BY count DESC`,
      [`-${hours} hours`]
    );
  }

  getTopPages(limit: number = 10): TopPage[] {
    return queryAll<TopPage>(
      `SELECT page_url, COUNT(*) as visits
       FROM events
       WHERE page_url IS NOT NULL
       GROUP BY page_url
       ORDER BY visits DESC
       LIMIT ?`,
      [limit]
    );
  }

  getUserMetrics(): UserMetrics {
    const result = queryOne<UserMetrics>(
      `SELECT
        COUNT(DISTINCT user_id) as unique_users,
        COUNT(DISTINCT session_id) as total_sessions,
        CAST(COUNT(*) AS REAL) / MAX(COUNT(DISTINCT session_id), 1) as avg_events_per_session
       FROM events`
    );
    return result || { unique_users: 0, total_sessions: 0, avg_events_per_session: 0 };
  }

  getRealtimeMetrics(): RealtimeMetric[] {
    return queryAll<RealtimeMetric>(
      `SELECT
        strftime('%Y-%m-%d %H:%M', timestamp) as minute,
        COUNT(*) as count
       FROM events
       WHERE timestamp >= datetime('now', '-5 minutes')
       GROUP BY minute
       ORDER BY minute ASC`
    );
  }

  getRecentEvents(limit: number = 10): Event[] {
    return queryAll<Event>(
      `SELECT * FROM events ORDER BY timestamp DESC LIMIT ?`,
      [limit]
    );
  }

  getTotalEventCount(): number {
    const result = queryOne<{ count: number }>('SELECT COUNT(*) as count FROM events');
    return result?.count || 0;
  }
}
