import React from 'react';
import { Event } from '../types';

interface EventFeedProps {
  events: Event[];
}

const typeColors: Record<string, string> = {
  pageview: '#4a9eff',
  click: '#50c878',
  form_submit: '#ffa500',
  purchase: '#ff6b6b',
};

const EventFeed: React.FC<EventFeedProps> = ({ events }) => {
  return (
    <div className="event-feed">
      <h3>Recent Events</h3>
      <div className="event-list">
        {events.length === 0 ? (
          <div className="empty-state">No events yet</div>
        ) : (
          events.map((event) => (
            <div key={event.id} className="event-item">
              <span
                className="event-type-badge"
                style={{ backgroundColor: typeColors[event.event_type] || '#888' }}
              >
                {event.event_type}
              </span>
              <span className="event-page">{event.page_url || '-'}</span>
              <span className="event-user">{event.user_id.substring(0, 8)}</span>
              <span className="event-time">
                {new Date(event.timestamp).toLocaleTimeString()}
              </span>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default EventFeed;
