import { render, screen } from '@testing-library/react';
import { DashboardSkeleton } from '@/components/skeletons/DashboardSkeleton';

test('renders stat row, chart placeholder, and activity list without crashing', () => {
  render(<DashboardSkeleton />);
  const stats = screen.getAllByTestId('dashboard-stat');
  expect(stats.length).toBeGreaterThanOrEqual(4);
  const chart = screen.getByTestId('dashboard-chart');
  expect(chart).toBeInTheDocument();
  const activities = screen.getAllByTestId('dashboard-activity-item');
  expect(activities.length).toBeGreaterThanOrEqual(3);
});
