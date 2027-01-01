import { render } from '@testing-library/react';
import { Skeleton } from '@/components/animations/Skeleton';

test('renders a div with animate-shimmer and rounded-md by default', () => {
  const { container } = render(<Skeleton />);
  const el = container.firstChild;
  expect(el.className).toContain('animate-shimmer');
  expect(el.className).toContain('rounded-md');
  expect(el.style.width).toBe('100%');
  expect(el.style.height).toBe('16px');
  expect(el.style.borderRadius).toBe('4px');
});

test('accepts custom width, height, radius, and className', () => {
  const { container } = render(
    <Skeleton width="220px" height="48px" radius="full" className="mx-auto" />
  );
  const el = container.firstChild;
  expect(el.style.width).toBe('220px');
  expect(el.style.height).toBe('48px');
  expect(el.style.borderRadius).toBe('9999px');
  expect(el.className).toContain('mx-auto');
});
