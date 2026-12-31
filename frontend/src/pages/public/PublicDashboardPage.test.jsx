import { cleanup, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MemoryRouter, Route, Routes } from 'react-router-dom';

const { publicApi } = vi.hoisted(() => ({
  publicApi: {
    getStats: vi.fn(),
    getProgrammes: vi.fn(),
    getActivities: vi.fn(),
    getTransparencyTotals: vi.fn(),
    getVerifiedMealImpact: vi.fn(),
  },
}));

vi.mock('../../services/public/public.service', () => ({ publicService: publicApi }));

import { PublicDashboardPage } from './PublicDashboardPage.jsx';

const POOLS = ['FOOD', 'EDUCATION', 'HEALTHCARE', 'BIO_DIVERSITY', 'OPERATIONS'];

function financialResponse(overrides = {}) {
  return {
    success: true,
    data: {
      simulated: true,
      currency: 'INR',
      receivedAmount: '1200.00',
      allocatedAmount: '425.75',
      disbursedAmount: '100.00',
      allocations: [
        { pool: 'FOOD', amount: '100.25' },
        { pool: 'EDUCATION', amount: '250.50' },
        { pool: 'HEALTHCARE', amount: '0.00' },
        { pool: 'BIO_DIVERSITY', amount: '50.00' },
        { pool: 'OPERATIONS', amount: '25.00' },
      ],
      ...overrides,
    },
  };
}

function impactResponse(overrides = {}) {
  return {
    simulated: true,
    verified: true,
    note: 'Synthetic approved records committed to the isolated prototype ledger.',
    count: 2,
    totalMealsVerified: 56,
    ...overrides,
  };
}

function configureSuccessfulApis(financial = financialResponse(), impact = impactResponse()) {
  publicApi.getStats.mockResolvedValue({ success: true, data: { organisations: 0, programmes: 0, activities: 0 } });
  publicApi.getProgrammes.mockResolvedValue({ success: true, data: [] });
  publicApi.getActivities.mockResolvedValue({ success: true, data: [] });
  publicApi.getTransparencyTotals.mockResolvedValue(financial);
  publicApi.getVerifiedMealImpact.mockResolvedValue(impact);
}

function renderDashboard() {
  return render(
    <MemoryRouter initialEntries={['/dashboard']}>
      <Routes>
        <Route path="/dashboard" element={<PublicDashboardPage />} />
      </Routes>
    </MemoryRouter>,
  );
}

function financialCard(label) {
  const totals = screen.getByRole('region', { name: 'Simulated public totals' });
  return within(totals).getAllByRole('article')
    .find((article) => within(article).queryByText(label));
}

function poolRow(pool) {
  const table = screen.getByRole('table', { name: /Allocation across named pools/ });
  return within(table).getByRole('row', { name: new RegExp(`^${pool}\\b`) });
}

beforeEach(() => {
  configureSuccessfulApis();
});

afterEach(() => cleanup());

describe('/dashboard simulated totals', () => {
  it('renders financial totals, verified meals, all pools, and simulated-data labels', async () => {
    renderDashboard();

    await waitFor(() => expect(financialCard('Received')).toHaveTextContent('1,200.00'));
    expect(financialCard('Received')).toHaveTextContent('1,200.00');
    expect(financialCard('Allocated')).toHaveTextContent('425.75');
    expect(financialCard('Disbursed')).toHaveTextContent('100.00');

    const mealCard = financialCard('Approved, ledger-committed meal records');
    expect(mealCard).toHaveTextContent('2');
    expect(mealCard).toHaveTextContent('56 meals verified');

    expect(screen.getByText('TEST DATA')).toBeInTheDocument();
    expect(screen.getByText('Simulated public totals')).toBeInTheDocument();
    for (const pool of POOLS) expect(poolRow(pool)).toBeInTheDocument();
    expect(poolRow('FOOD')).toHaveTextContent('100.25');
    expect(poolRow('EDUCATION')).toHaveTextContent('250.50');
    expect(poolRow('HEALTHCARE')).toHaveTextContent('0.00');
    expect(poolRow('BIO_DIVERSITY')).toHaveTextContent('50.00');
    expect(poolRow('OPERATIONS')).toHaveTextContent('25.00');
    expect(screen.queryByText(/Pool allocation details do not match/)).not.toBeInTheDocument();
    expect(publicApi.getTransparencyTotals).toHaveBeenCalledOnce();
    expect(publicApi.getVerifiedMealImpact).toHaveBeenCalledOnce();
  });

  it('renders valid zero totals and all five zero-allocation pools as zero', async () => {
    configureSuccessfulApis(
      financialResponse({
        receivedAmount: '0.00',
        allocatedAmount: '0.00',
        disbursedAmount: '0.00',
        allocations: POOLS.map((pool) => ({ pool, amount: '0.00' })),
      }),
      impactResponse({ count: 0, totalMealsVerified: 0 }),
    );
    renderDashboard();

    await waitFor(() => expect(financialCard('Received')).toHaveTextContent('0.00'));
    expect(financialCard('Received')).toHaveTextContent('0.00');
    expect(financialCard('Allocated')).toHaveTextContent('0.00');
    expect(financialCard('Disbursed')).toHaveTextContent('0.00');
    expect(financialCard('Approved, ledger-committed meal records')).toHaveTextContent('0');
    for (const pool of POOLS) expect(poolRow(pool)).toHaveTextContent('0.00');
    expect(screen.queryByText('Unavailable')).not.toBeInTheDocument();
  });

  it('shows unavailable states after API failures without showing financial figures', async () => {
    publicApi.getTransparencyTotals.mockRejectedValue(new Error('API unavailable'));
    publicApi.getVerifiedMealImpact.mockRejectedValue(new Error('API unavailable'));
    renderDashboard();

    expect(await screen.findByRole('button', { name: 'Retry financial totals' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Retry verified activity totals' })).toBeInTheDocument();
    expect(financialCard('Received')).toHaveTextContent('Unavailable');
    expect(financialCard('Allocated')).toHaveTextContent('Unavailable');
    expect(financialCard('Disbursed')).toHaveTextContent('Unavailable');
    expect(financialCard('Approved, ledger-committed meal records')).toHaveTextContent('Unavailable');
    expect(screen.queryByText('1,200.00')).not.toBeInTheDocument();
    expect(screen.queryByText('425.75')).not.toBeInTheDocument();
    expect(screen.queryByText('100.00')).not.toBeInTheDocument();
  });

  it('keeps verified meal totals visible when the financial totals API fails', async () => {
    publicApi.getTransparencyTotals.mockRejectedValue(new Error('Financial totals unavailable'));
    renderDashboard();

    expect(await screen.findByRole('button', { name: 'Retry financial totals' })).toBeInTheDocument();
    expect(financialCard('Received')).toHaveTextContent('Unavailable');
    expect(financialCard('Allocated')).toHaveTextContent('Unavailable');
    expect(financialCard('Disbursed')).toHaveTextContent('Unavailable');
    for (const pool of POOLS) expect(poolRow(pool)).toHaveTextContent('Unavailable');

    const mealCard = financialCard('Approved, ledger-committed meal records');
    await waitFor(() => expect(mealCard).toHaveTextContent('56 meals verified'));
    expect(mealCard).toHaveTextContent('2');
    expect(screen.queryByRole('button', { name: 'Retry verified activity totals' })).not.toBeInTheDocument();
  });

  it('keeps financial totals and all pools visible when the verified-meal API fails', async () => {
    publicApi.getVerifiedMealImpact.mockRejectedValue(new Error('Verified meal totals unavailable'));
    renderDashboard();

    expect(await screen.findByRole('button', { name: 'Retry verified activity totals' })).toBeInTheDocument();
    expect(financialCard('Received')).toHaveTextContent('1,200.00');
    expect(financialCard('Allocated')).toHaveTextContent('425.75');
    expect(financialCard('Disbursed')).toHaveTextContent('100.00');
    expect(financialCard('Approved, ledger-committed meal records')).toHaveTextContent('Unavailable');
    expect(financialCard('Approved, ledger-committed meal records')).not.toHaveTextContent('meals verified');
    expect(poolRow('FOOD')).toHaveTextContent('100.25');
    expect(poolRow('EDUCATION')).toHaveTextContent('250.50');
    expect(poolRow('HEALTHCARE')).toHaveTextContent('0.00');
    expect(poolRow('BIO_DIVERSITY')).toHaveTextContent('50.00');
    expect(poolRow('OPERATIONS')).toHaveTextContent('25.00');
    expect(screen.queryByRole('button', { name: 'Retry financial totals' })).not.toBeInTheDocument();
  });

  it.each([
    ['missing financial amount', financialResponse({ receivedAmount: undefined })],
    ['invalid financial amount', financialResponse({ receivedAmount: 'not-an-amount' })],
    ['missing pool allocation', financialResponse({ allocations: financialResponse().data.allocations.slice(0, 4) })],
  ])('rejects a malformed response with %s and displays no fabricated totals', async (_label, response) => {
    publicApi.getTransparencyTotals.mockResolvedValue(response);
    renderDashboard();

    expect(await screen.findByRole('button', { name: 'Retry financial totals' })).toBeInTheDocument();
    expect(financialCard('Received')).toHaveTextContent('Unavailable');
    expect(financialCard('Allocated')).toHaveTextContent('Unavailable');
    expect(financialCard('Disbursed')).toHaveTextContent('Unavailable');
    for (const pool of POOLS) expect(poolRow(pool)).toHaveTextContent('Unavailable');
    expect(screen.queryByText('1,200.00')).not.toBeInTheDocument();
    expect(screen.queryByText('425.75')).not.toBeInTheDocument();
  });

  it.each([
    ['missing meal quantity', impactResponse({ totalMealsVerified: undefined })],
    ['invalid count', impactResponse({ count: '2' })],
    ['null response', null],
    ['unexpected nested response', { data: impactResponse() }],
  ])('shows no verified-impact totals for a malformed response with %s', async (_label, response) => {
    publicApi.getVerifiedMealImpact.mockResolvedValue(response);
    renderDashboard();

    expect(await screen.findByRole('button', { name: 'Retry verified activity totals' })).toBeInTheDocument();
    const mealCard = financialCard('Approved, ledger-committed meal records');
    expect(mealCard).toHaveTextContent('Unavailable');
    expect(mealCard).not.toHaveTextContent('2');
    expect(mealCard).not.toHaveTextContent('56');
    expect(mealCard).not.toHaveTextContent('meals verified');
  });

  it('warns when supplied pool allocations do not reconcile with the allocated total', async () => {
    publicApi.getTransparencyTotals.mockResolvedValue(financialResponse({ allocatedAmount: '426.00' }));
    renderDashboard();

    expect(await screen.findByRole('alert')).toHaveTextContent('Pool allocation details do not match the allocated total.');
    expect(financialCard('Allocated')).toHaveTextContent('426.00');
    expect(poolRow('HEALTHCARE')).toHaveTextContent('0.00');
  });
});
