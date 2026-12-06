import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { TrendingUp } from 'lucide-react';
import AdminLayout from './AdminLayout';
import api from '../../services/api';
import { formatCurrency } from '../../utils/formatters';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [reportSummary, setReportSummary] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.get('/admin/dashboard'), api.get('/admin/reports')])
      .then(([dRes, rRes]) => {
        setStats(dRes.data.stats);
        setReportSummary(rRes.data.summary);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const cards = [
    { label: 'Total Customers', value: stats?.totalCustomers ?? 0, to: '/admin/customers' },
    { label: 'Total Shopkeepers', value: stats?.totalShopkeepers ?? 0, to: '/admin/verification' },
    {
      label: 'Pending Shop Approvals',
      value: stats?.pendingShopApprovals ?? 0,
      highlight: true,
      to: '/admin/verification',
    },
    { label: 'Total Products', value: stats?.totalProducts ?? 0, to: '/admin/products' },
    { label: 'Total Rentals', value: stats?.totalRentals ?? 0, to: '/admin/rentals' },
    { label: 'Total Rental Revenue', value: formatCurrency(stats?.totalRentalRevenue), to: '/admin/payments' },
    {
      label: 'Security Deposits Held',
      value: formatCurrency(stats?.totalSecurityDepositsHeld),
      to: '/admin/payments',
    },
    { label: 'Pending Refunds', value: stats?.pendingRefunds ?? 0, highlight: true, to: '/admin/refunds' },
  ];

  const rev = reportSummary?.totalRentalRevenue || 0;
  const deps = reportSummary?.totalSecurityDeposits || 0;
  const comm = reportSummary?.totalPlatformCommissions || 0;
  const payouts = reportSummary?.totalSellerNetPayouts || 0;
  const maxBar = Math.max(1, rev, deps, comm, payouts);

  return (
    <AdminLayout>
      <div className="space-y-8">
        {loading ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
              <div key={n} className="h-28 animate-pulse rounded-2xl bg-ivory-deep/60" />
            ))}
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {cards.map((c) => (
              <Link key={c.label} to={c.to}>
                <div
                  className={`card-editorial p-5 transition duration-300 hover:-translate-y-0.5 hover:shadow-editorial ${
                    c.highlight ? 'border-champagne bg-ivory-warm/90' : ''
                  }`}
                >
                  <p className="eyebrow">{c.label}</p>
                  <p className="mt-2 font-serif text-3xl font-semibold text-forest">{c.value}</p>
                </div>
              </Link>
            ))}
          </div>
        )}

        {/* Financial Distribution Chart */}
        <div className="card-editorial p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="eyebrow">Financial Telemetry</p>
              <h2 className="font-serif text-xl font-medium text-forest flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-champagne-dark" /> Platform Revenue & Escrow Breakdown
              </h2>
            </div>
            <Link to="/admin/reports" className="text-xs font-medium text-champagne-dark hover:underline">
              Export CSV Report →
            </Link>
          </div>

          <div className="space-y-4">
            {[
              { label: 'Gross Rental Revenue', amount: rev, color: 'bg-forest' },
              { label: 'Escrowed Security Deposits', amount: deps, color: 'bg-champagne' },
              { label: 'Seller Net Payouts', amount: payouts, color: 'bg-forest-light' },
              { label: 'Platform Commissions Earned', amount: comm, color: 'bg-emerald-700' },
            ].map((row) => {
              const widthPct = amountToPct(row.amount, maxBar);
              return (
                <div key={row.label} className="space-y-1.5">
                  <div className="flex justify-between text-xs font-medium text-forest">
                    <span>{row.label}</span>
                    <span>{formatCurrency(row.amount)}</span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-ivory-warm">
                    <div
                      className={`h-full rounded-full ${row.color} transition-all duration-700`}
                      style={{ width: `${widthPct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div className="card-editorial p-5">
            <p className="eyebrow">Platform Commission Earned</p>
            <p className="mt-2 font-serif text-2xl font-semibold text-emerald-800">
              {formatCurrency(stats?.totalCommissionEarned)}
            </p>
          </div>
          <div className="card-editorial p-5">
            <p className="eyebrow">Disputed Deductions</p>
            <p className="mt-2 font-serif text-2xl font-semibold text-rose-700">
              {stats?.disputedReturnsCount ?? 0}
            </p>
          </div>
          <div className="card-editorial p-5">
            <p className="eyebrow">Open Concierge Tickets</p>
            <p className="mt-2 font-serif text-2xl font-semibold text-forest">
              {stats?.openComplaints ?? 0}
            </p>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}

function amountToPct(val, max) {
  if (!val || !max) return 0;
  return Math.max(4, Math.min(100, Math.round((val / max) * 100)));
}
