import { initDatabase, closeDatabase, getDatabase } from './database';
import { AnalyticsService } from './services/analyticsService';
import { ExperimentService } from './services/experimentService';
import { JourneyService } from './services/journeyService';
import { v4 as uuidv4 } from 'uuid';

async function seed(): Promise<void> {
  await initDatabase();
  const db = getDatabase();
  const analytics = new AnalyticsService();
  const experiments = new ExperimentService();
  const journeys = new JourneyService();

  console.log('Seeding database...');

  // Clear existing data
  db.run('DELETE FROM journey_step_metrics');
  db.run('DELETE FROM journeys');
  db.run('DELETE FROM experiments');
  db.run('DELETE FROM events');

  // --- Seed Experiments ---
  const exp1 = experiments.createExperiment({
    name: 'Homepage Hero Banner Test',
    description: 'Testing new hero banner design vs current control',
    status: 'running',
    variant_a_name: 'Current Banner',
    variant_b_name: 'New Design',
    traffic_split: 0.5,
    start_date: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
  });
  for (let i = 0; i < 1250; i++) experiments.recordImpression(exp1.id!, 'a');
  for (let i = 0; i < 1300; i++) experiments.recordImpression(exp1.id!, 'b');
  for (let i = 0; i < 87; i++) experiments.recordConversion(exp1.id!, 'a');
  for (let i = 0; i < 117; i++) experiments.recordConversion(exp1.id!, 'b');

  const exp2 = experiments.createExperiment({
    name: 'Checkout Flow Optimization',
    description: 'Simplified checkout vs multi-step checkout',
    status: 'completed',
    variant_a_name: 'Multi-Step',
    variant_b_name: 'Single Page',
    traffic_split: 0.5,
    start_date: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
    end_date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
  });
  for (let i = 0; i < 5000; i++) experiments.recordImpression(exp2.id!, 'a');
  for (let i = 0; i < 5100; i++) experiments.recordImpression(exp2.id!, 'b');
  for (let i = 0; i < 350; i++) experiments.recordConversion(exp2.id!, 'a');
  for (let i = 0; i < 510; i++) experiments.recordConversion(exp2.id!, 'b');

  experiments.createExperiment({
    name: 'Pricing Page Layout',
    description: 'Testing horizontal vs vertical pricing card layout',
    status: 'draft',
    variant_a_name: 'Vertical Cards',
    variant_b_name: 'Horizontal Cards',
    traffic_split: 0.5,
  });

  console.log('  3 experiments created');

  // --- Seed Journeys ---
  const journey1 = journeys.createJourney({
    name: 'New User Onboarding',
    description: 'First-time user journey from signup to first purchase',
    steps: JSON.stringify([
      { name: 'Landing Page', type: 'page' },
      { name: 'Sign Up', type: 'action' },
      { name: 'Email Verification', type: 'action' },
      { name: 'Profile Setup', type: 'page' },
      { name: 'First Purchase', type: 'conversion' },
    ]),
    total_users: 12500,
    conversion_rate: 8.4,
    avg_duration_seconds: 86400,
  });

  const j1Steps = [
    { step_index: 0, step_name: 'Landing Page', users_entered: 12500, users_completed: 8750, drop_off_rate: 30.0, avg_time_seconds: 45 },
    { step_index: 1, step_name: 'Sign Up', users_entered: 8750, users_completed: 5250, drop_off_rate: 40.0, avg_time_seconds: 120 },
    { step_index: 2, step_name: 'Email Verification', users_entered: 5250, users_completed: 4200, drop_off_rate: 20.0, avg_time_seconds: 3600 },
    { step_index: 3, step_name: 'Profile Setup', users_entered: 4200, users_completed: 2100, drop_off_rate: 50.0, avg_time_seconds: 180 },
    { step_index: 4, step_name: 'First Purchase', users_entered: 2100, users_completed: 1050, drop_off_rate: 50.0, avg_time_seconds: 600 },
  ];
  for (const step of j1Steps) {
    journeys.createStepMetric({ ...step, journey_id: journey1.id!, id: 0 });
  }

  const journey2 = journeys.createJourney({
    name: 'Cart Abandonment Recovery',
    description: 'Journey to recover users who abandoned their cart',
    steps: JSON.stringify([
      { name: 'Cart Abandoned', type: 'trigger' },
      { name: 'Email Sent', type: 'action' },
      { name: 'Email Opened', type: 'action' },
      { name: 'Return to Cart', type: 'page' },
      { name: 'Purchase Complete', type: 'conversion' },
    ]),
    total_users: 3400,
    conversion_rate: 15.2,
    avg_duration_seconds: 172800,
  });

  const j2Steps = [
    { step_index: 0, step_name: 'Cart Abandoned', users_entered: 3400, users_completed: 3400, drop_off_rate: 0, avg_time_seconds: 0 },
    { step_index: 1, step_name: 'Email Sent', users_entered: 3400, users_completed: 3060, drop_off_rate: 10.0, avg_time_seconds: 3600 },
    { step_index: 2, step_name: 'Email Opened', users_entered: 3060, users_completed: 1530, drop_off_rate: 50.0, avg_time_seconds: 7200 },
    { step_index: 3, step_name: 'Return to Cart', users_entered: 1530, users_completed: 918, drop_off_rate: 40.0, avg_time_seconds: 14400 },
    { step_index: 4, step_name: 'Purchase Complete', users_entered: 918, users_completed: 517, drop_off_rate: 43.7, avg_time_seconds: 300 },
  ];
  for (const step of j2Steps) {
    journeys.createStepMetric({ ...step, journey_id: journey2.id!, id: 0 });
  }

  console.log('  2 journeys created with step metrics');

  // --- Seed Events ---
  const eventTypes = ['pageview', 'click', 'form_submit', 'purchase'];
  const pages = [
    '/home', '/products', '/products/detail', '/cart', '/checkout',
    '/about', '/blog', '/blog/post-1', '/pricing', '/contact',
  ];
  const eventNames: Record<string, string[]> = {
    pageview: ['Page View', 'Page Load'],
    click: ['Button Click', 'Link Click', 'CTA Click', 'Nav Click'],
    form_submit: ['Contact Form', 'Newsletter Signup', 'Login Form', 'Search Form'],
    purchase: ['Product Purchase', 'Subscription Start', 'Upgrade Plan'],
  };

  const userIds: string[] = [];
  for (let i = 0; i < 30; i++) {
    userIds.push(uuidv4().substring(0, 8));
  }

  const sessionIds: string[] = [];
  for (let i = 0; i < 60; i++) {
    sessionIds.push(uuidv4().substring(0, 12));
  }

  const now = Date.now();
  const twentyFourHoursAgo = now - 24 * 60 * 60 * 1000;

  for (let i = 0; i < 150; i++) {
    const eventType = eventTypes[Math.floor(Math.random() * eventTypes.length)];
    const names = eventNames[eventType];
    const eventName = names[Math.floor(Math.random() * names.length)];
    const userId = userIds[Math.floor(Math.random() * userIds.length)];
    const sessionId = sessionIds[Math.floor(Math.random() * sessionIds.length)];
    const pageUrl = pages[Math.floor(Math.random() * pages.length)];
    const timestamp = new Date(
      twentyFourHoursAgo + Math.random() * (now - twentyFourHoursAgo)
    ).toISOString().replace('T', ' ').substring(0, 19);

    const properties: Record<string, unknown> = {};
    if (eventType === 'purchase') {
      properties.amount = Math.floor(Math.random() * 200) + 10;
      properties.currency = 'USD';
    }
    if (eventType === 'click') {
      properties.element = ['button', 'link', 'cta'][Math.floor(Math.random() * 3)];
    }

    analytics.trackEvent({
      event_type: eventType,
      event_name: eventName,
      user_id: userId,
      session_id: sessionId,
      page_url: pageUrl,
      properties: Object.keys(properties).length > 0 ? JSON.stringify(properties) : undefined,
      timestamp,
    });
  }

  console.log('  150 events created');
  console.log('Database seeded successfully!');

  closeDatabase();
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
