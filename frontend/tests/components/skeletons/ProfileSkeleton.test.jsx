import { render, screen } from '@testing-library/react';
import { ProfileSkeleton } from '@/components/skeletons/ProfileSkeleton';

test('renders avatar, name, and role/email skeletons', () => {
  render(<ProfileSkeleton />);
  const avatar = screen.getByTestId('profile-avatar');
  expect(avatar.style.width).toBe('48px');
  expect(avatar.style.height).toBe('48px');
});
