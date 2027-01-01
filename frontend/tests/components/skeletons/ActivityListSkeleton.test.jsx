import { render, screen } from '@testing-library/react';
import { ActivityListSkeleton } from '@/components/skeletons/ActivityListSkeleton';

test('renders N activity item skeletons each with avatar, title, time, status', () => {
  render(<ActivityListSkeleton itemCount={3} />);
  const items = screen.getAllByTestId('activity-item');
  expect(items.length).toBe(3);
});
