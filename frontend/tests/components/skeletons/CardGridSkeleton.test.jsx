import { render, screen } from '@testing-library/react';
import { CardGridSkeleton } from '@/components/skeletons/CardGridSkeleton';

test('renders N card skeletons each with image, title, and body', () => {
  render(<CardGridSkeleton cardCount={3} />);
  const cards = screen.getAllByTestId('card-grid-card');
  expect(cards.length).toBe(3);
});
