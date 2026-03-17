import { describe, test, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import Dashboard from '../src/components/Dashboard';

// Mock fetch globally
beforeEach(() => {
  vi.stubGlobal('fetch', vi.fn(() =>
    Promise.resolve({
      ok: true,
      json: () => Promise.resolve([]),
    })
  ));

  // Mock EventSource
  vi.stubGlobal('EventSource', vi.fn(() => ({
    onmessage: null,
    onerror: null,
    close: vi.fn(),
  })));
});

describe('Dashboard', () => {
  test('renders metric cards with loading state', () => {
    render(<Dashboard />);

    expect(screen.getByText('Total Events (24h)')).toBeDefined();
    expect(screen.getByText('Unique Users')).toBeDefined();
    expect(screen.getByText('Active Sessions')).toBeDefined();
    expect(screen.getByText('Avg Events/Session')).toBeDefined();
  });
});
