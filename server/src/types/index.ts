export interface Event {
  id?: number;
  event_type: string;
  event_name: string;
  user_id: string;
  session_id: string;
  page_url?: string;
  properties?: string;
  timestamp?: string;
  created_at?: string;
}

export interface Experiment {
  id?: number;
  name: string;
  description?: string;
  status: 'draft' | 'running' | 'paused' | 'completed';
  variant_a_name: string;
  variant_b_name: string;
  traffic_split: number;
  variant_a_conversions: number;
  variant_b_conversions: number;
  variant_a_impressions: number;
  variant_b_impressions: number;
  start_date?: string;
  end_date?: string;
  created_at?: string;
  updated_at?: string;
}

export interface Journey {
  id?: number;
  name: string;
  description?: string;
  steps: string;
  total_users: number;
  conversion_rate: number;
  avg_duration_seconds: number;
  created_at?: string;
  updated_at?: string;
}

export interface JourneyStepMetric {
  id?: number;
  journey_id: number;
  step_index: number;
  step_name: string;
  users_entered: number;
  users_completed: number;
  drop_off_rate: number;
  avg_time_seconds: number;
}

export interface ExperimentResults {
  experiment: Experiment;
  variant_a_rate: number;
  variant_b_rate: number;
  lift: number;
  z_score: number;
  p_value: number;
  significant: boolean;
}

export interface WebSocketMessage {
  type: string;
  data?: unknown;
  eventTypes?: string[];
}

export interface EventSummary {
  event_type: string;
  count: number;
}

export interface TopPage {
  page_url: string;
  visits: number;
}

export interface UserMetrics {
  unique_users: number;
  total_sessions: number;
  avg_events_per_session: number;
}

export interface RealtimeMetric {
  minute: string;
  count: number;
}

export interface FunnelStep {
  step_name: string;
  users_entered: number;
  users_completed: number;
  drop_off_rate: number;
  avg_time_seconds: number;
}
