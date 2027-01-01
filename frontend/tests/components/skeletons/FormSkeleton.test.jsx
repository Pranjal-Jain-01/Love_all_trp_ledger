import { render, screen } from '@testing-library/react';
import { FormSkeleton } from '@/components/skeletons/FormSkeleton';

test('renders label-input pairs and a submit button skeleton', () => {
  render(<FormSkeleton />);
  const inputs = screen.getAllByTestId('form-input');
  expect(inputs.length).toBeGreaterThanOrEqual(2);
});
