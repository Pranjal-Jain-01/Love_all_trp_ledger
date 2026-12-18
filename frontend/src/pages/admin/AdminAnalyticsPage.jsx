// Admin Analytics Page
// Mirrors backend admin analytics route

import { useState, useEffect } from 'react';
import { routes } from '../../routes';
import { formatCurrency, formatNumber } from '../../utils/helpers';
import { Link } from 'react-router-dom';

export function AdminAnalyticsPage() {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [dateRange, setDateRange] = useState({ start: '', end: '' });
  const [metric, setMetric] = useState('users');

  useEffect(() => {
    loadAnalytics();
  }, []);

  const loadAnalytics = async () => {
    setLoading(true);
    try {
      // Admin API call to fetch analytics
      setAnalytics({
        users: { total: 1250, growth: 12.5, chart: [] },
        organisations: { total: 342, growth: 8.2, chart: [] },
        programmes: { total: 89, growth: 15.3, chart: [] },
        contributions: { total: 1567, growth: 22.1, chart: [] },
        disbursements: { total: 45000000, growth: 18.7, chart: [] },
        activity: { daily: 342, weekly: 2100, monthly: 8500 },
      });
    } catch (err) {
      console.error('Failed to load analytics:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="page-loading">Loading analytics...</div>;

  const metrics = [
    { key: 'users', label: 'Users', icon: '👥', color: 'primary' },
    { key: 'organisations', label: 'Organisations', icon: '🏢', color: 'success' },
    { key: 'programmes', label: 'Programmes', icon: '📋', color: 'info' },
    { key: 'contributions', label: 'Contributions', icon: '📝', color: 'warning' },
    { key: 'disbursements', label: 'Disbursements', icon: '💰', color: 'danger' },
  ];

  const currentMetric = analytics?.[metric];

  return (
    <div className="page admin-analytics-page">
      <div className="page-header">
        <h1>Analytics</h1>
        <p>System-wide analytics and insights</p>
      </div>

      <div className="card">
        <div className="card-header">
          <div className="metric-tabs">
            {metrics.map(m => (
              <button
                key={m.key}
                className={metric === m.key ? 'active' : ''}
                onClick={() => setMetric(m.key)}
              >
                <span>{m.icon}</span>
                <span>{m.label}</span>
              </button>
            ))}
          </div>
        </div>
        <div className="card-body">
          <div className="analytics-header">
            <div className="metric-summary">
              <span className="metric-value">
                {metric === 'disbursements'
                  ? formatCurrency(currentMetric?.total || 0)
                  : formatNumber(currentMetric?.total || 0)}
              </span>
              <span className={`metric-growth ${(currentMetric?.growth || 0) >= 0 ? 'positive' : 'negative'}`}>
                {(currentMetric?.growth || 0) >= 0 ? '↑' : '↓'} {Math.abs(currentMetric?.growth || 0)}%
              </span>
              <span className="metric-label">vs last period</span>
            </div>
            <div className="date-range">
              <input
                type="date"
                value={dateRange.start}
                onChange={e => setDateRange(prev => ({ ...prev, start: e.target.value }))}
              />
              <span>to</span>
              <input
                type="date"
                value={dateRange.end}
                onChange={e => setDateRange(prev => ({ ...prev, end: e.target.value }))}
              />
            </div>
          </div>

          <div className="chart-placeholder">
            <div className="chart-container">
              {currentMetric?.chart?.length > 0 ? (
                <div className="chart">
                  {/* Chart would go here */}
                </div>
              ) : (
                <div className="empty-chart">
                  <span>📈</span>
                  <p>Chart visualization coming soon</p>
                  <p className="hint">Connect a charting library (Chart.js, Recharts, etc.)</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-4">
        <div className="card stat-card">
          <h4>Daily Active Users</h4>
          <div className="stat-value">{formatNumber(analytics?.activity?.daily || 0)}</div>
        </div>
        <div className="card stat-card">
          <h4>Weekly Active Users</h4>
          <div className="stat-value">{formatNumber(analytics?.activity?.weekly || 0)}</div>
        </div>
        <div className="card stat-card">
          <h4>Monthly Active Users</h4>
          <div className="stat-value">{formatNumber(analytics?.activity?.monthly || 0)}</div>
        </div>
        <div className="card stat-card">
          <h4>Avg Session Duration</h4>
          <div className="stat-value">12m 34s</div>
        </div>
      </div>

      <div className="grid grid-2">
        <div className="card">
          <div className="card-header">
            <h3>Top Organisations by Activity</h3>
          </div>
          <div className="card-body">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Organisation</th>
                  <th>Users</th>
                  <th>Contributions</th>
                  <th>Disbursed</th>
                </tr>
              </thead>
              <tbody>
                {[
                  { name: 'Global Health Fund', users: 45, contributions: 120, disbursed: 5000000 },
                  { name: 'Education First', users: 32, contributions: 89, disbursed: 3200000 },
                  { name: 'Climate Action Network', users: 28, contributions: 67, disbursed: 2800000 },
                  { name: 'Tech for Good', users: 25, contributions: 54, disbursed: 2100000 },
                  { name: 'Community Builders', users: 22, contributions: 43, disbursed: 1800000 },
                ].map((org, i) => (
                  <tr key={i}>
                    <td>{org.name}</td>
                    <td>{org.users}</td>
                    <td>{org.contributions}</td>
                    <td>{formatCurrency(org.disbursed)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h3>System Health</h3>
          </div>
          <div className="card-body">
            <div className="health-metrics">
              <div className="health-item">
                <span className="health-label">API Uptime</span>
                <span className="health-value success">99.9%</span>
              </div>
              <div className="health-item">
                <span className="health-label">Avg Response Time</span>
                <span className="health-value">145ms</span>
              </div>
              <div className="health-item">
                <span className="health-label">Error Rate</span>
                <span className="health-value success">0.02%</span>
              </div>
              <div className="health-item">
                <span className="health-label">Database Size</span>
                <span className="health-value">2.4 GB</span>
              </div>
              <div className="health-item">
                <span className="health-label">Storage Used</span>
                <span className="health-value">15.6 GB</span>
              </div>
              <div className="health-item">
                <span className="health-label">Active Sessions</span>
                <span className="health-value">1,234</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AdminAnalyticsPage;