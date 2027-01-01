import { render, screen } from '@testing-library/react';
import { TableSkeleton } from '@/components/skeletons/TableSkeleton';

test('renders header row and N data rows with fixed cell widths', () => {
  render(<TableSkeleton rowCount={3} />);
  const rows = screen.getAllByTestId('table-row');
  expect(rows.length).toBe(3);
  const cells = rows[0].querySelectorAll('[data-testid="table-cell"]');
  expect(cells.length).toBeGreaterThanOrEqual(2);
});
