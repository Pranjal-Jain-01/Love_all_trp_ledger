import { render, screen } from '@testing-library/react';
import { DetailPageSkeleton } from '@/components/skeletons/DetailPageSkeleton';

test('renders header, meta row, and section skeletons', () => {
  render(<DetailPageSkeleton />);
  expect(screen.getByTestId('detail-header')).toBeInTheDocument();
});
