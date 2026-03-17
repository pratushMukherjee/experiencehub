import { describe, test, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import MetricCard from '../src/components/MetricCard';

describe('MetricCard', () => {
  test('renders label and value correctly', () => {
    render(<MetricCard label="Total Events" value={1234} />);

    expect(screen.getByText('Total Events')).toBeDefined();
    expect(screen.getByText('1,234')).toBeDefined();
  });
});
