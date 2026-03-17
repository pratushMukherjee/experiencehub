const API_BASE = '/api';

async function fetchJson<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${url}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  if (!res.ok) {
    throw new Error(`API error: ${res.status} ${res.statusText}`);
  }
  return res.json();
}

// Analytics
export const getEventsSummary = (hours = 24) =>
  fetchJson(`/analytics/summary?hours=${hours}`);

export const getTopPages = (limit = 10) =>
  fetchJson(`/analytics/top-pages?limit=${limit}`);

export const getUserMetrics = () =>
  fetchJson(`/analytics/users`);

export const getRealtimeMetrics = () =>
  fetchJson(`/analytics/realtime`);

export const trackEvent = (event: {
  event_type: string;
  event_name: string;
  user_id: string;
  session_id: string;
  page_url?: string;
  properties?: Record<string, unknown>;
}) =>
  fetchJson('/analytics/events', {
    method: 'POST',
    body: JSON.stringify(event),
  });

// Experiments
export const listExperiments = () =>
  fetchJson('/experiments');

export const getExperiment = (id: number) =>
  fetchJson(`/experiments/${id}`);

export const getExperimentResults = (id: number) =>
  fetchJson(`/experiments/${id}/results`);

export const createExperiment = (data: Record<string, unknown>) =>
  fetchJson('/experiments', {
    method: 'POST',
    body: JSON.stringify(data),
  });

// Journeys
export const listJourneys = () =>
  fetchJson('/journeys');

export const getJourney = (id: number) =>
  fetchJson(`/journeys/${id}`);

export const getJourneyFunnel = (id: number) =>
  fetchJson(`/journeys/${id}/funnel`);
