import * as skeletons from '@/components/skeletons';

test('exports all 8 page-level skeleton components', () => {
  expect(skeletons.DashboardSkeleton).toBeDefined();
  expect(skeletons.TableSkeleton).toBeDefined();
  expect(skeletons.CardGridSkeleton).toBeDefined();
  expect(skeletons.FormSkeleton).toBeDefined();
  expect(skeletons.DetailPageSkeleton).toBeDefined();
  expect(skeletons.ProfileSkeleton).toBeDefined();
  expect(skeletons.ChartSkeleton).toBeDefined();
  expect(skeletons.ActivityListSkeleton).toBeDefined();
});
