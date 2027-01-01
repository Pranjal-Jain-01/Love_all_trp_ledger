import { render, screen } from '@testing-library/react';
import { ChartSkeleton } from '@/components/skeletons/ChartSkeleton';

test('renders a fixed-size chart placeholder', () => {
  render(<ChartSkeleton />);
  const chart = screen.getByTestId('chart-placeholder');
  expect(chart.style.height).toBe('280px');
});
