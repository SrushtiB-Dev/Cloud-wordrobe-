import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bell, Package, ShieldCheck, ArrowRight, CheckCircle2 } from 'lucide-react';
import CustomerLayout from './CustomerLayout';
import api from '../../services/api';
import { formatCurrency, formatDate, statusBadgeClass, statusLabel } from '../../utils/formatters';

const TIMELINE_STEPS = [
  { key: 'awaiting_approval', label: 'Awaiting Approval' },
  { key: 'confirmed', label: 'Confirmed' },
  { key: 'active', label: 'In Possession' },
  { key: 'return_requested', label: 'Return Requested' },
  { key: 'completed', label: 'Refunded & Completed' },
];

const getStepIndex = (status) => {
  if (status === 'dispatched' || status === 'ready_for_pickup') return 1;
  if (status === 'returned_inspecting') return 3;
  const idx = TIMELINE_STEPS.findIndex((s) => s.key === status);
  return idx >= 0 ? idx : 0;
};

export default function CustomerDashboard() {
  const [rentals, setRentals] = useState([]);
  const [refunds, setRefunds] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/rentals/my-rentals'),
      api.get('/refunds/my'),
      api.get('/users/notifications'),
    ])
      .then(([rRes, rfRes, nRes]) => {
        setRentals(rRes.data.rentals || []);
        setRefunds(rfRes.data.refunds || []);
        setNotifications(nRes.data.notifications || []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const activeRentals = rentals.filter((r) => !['completed', 'rejected', 'cancelled'].includes(r.status));
  const heldDeposit = rentals
    .filter((r) => r.paymentStatus === 'paid' && !['completed', 'rejected', 'cancelled'].includes(r.status))
    .reduce((s, r) => s + (r.securityDeposit || 0), 0);
  const latestActive = activeRentals[0];

  return (
    <CustomerLayout>
      <div className="space-y-8">
        {loading ? (
          <div className="grid gap-4 sm:grid-cols-3">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-28 animate-pulse rounded-2xl bg-ivory-deep/60" />
            ))}
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="card-editorial p-6">
              <p className="eyebrow">Active Rentals</p>
              <p className="mt-2 font-serif text-3xl font-semibold text-forest">{activeRentals.length}</p>
              <p className="mt-1 text-xs text-forest/60">{rentals.length} total orders</p>
            </div>
            <div className="card-editorial p-6 bg-ivory-warm/70">
              <p className="eyebrow">Deposits Protected</p>
              <p className="mt-2 font-serif text-3xl font-semibold text-forest">
                {formatCurrency(heldDeposit)}
              </p>
              <p className="mt-1 text-xs text-forest/60 flex items-center gap-1">
                <ShieldCheck className="h-3.5 w-3.5 text-champagne-dark" /> Escrowed until inspection
              </p>
            </div>
            <div className="card-editorial p-6">
              <p className="eyebrow">Deposit Refunds</p>
              <p className="mt-2 font-serif text-3xl font-semibold text-forest">{refunds.length}</p>
              <Link to="/customer/refunds" className="mt-1 inline-block text-xs font-medium text-champagne-dark hover:underline">
                View refund ledger →
              </Link>
            </div>
          </div>
        )}

        {/* Active Booking Progress Timeline */}
        {latestActive && (
          <div className="card-editorial p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="eyebrow">Live Order Tracker</p>
                <h2 className="font-serif text-xl font-medium text-forest">
                  {latestActive.orderNumber} — {latestActive.shop?.shopName || 'Cloud-Wardrobe Atelier'}
                </h2>
              </div>
              <Link to={`/customer/rentals/${latestActive._id}`} className="btn-secondary !py-1.5 !px-4 !text-xs">
                View Details
              </Link>
            </div>

            <div className="grid gap-3 sm:grid-cols-5">
              {TIMELINE_STEPS.map((step, idx) => {
                const currentIdx = getStepIndex(latestActive.status);
                const done = idx <= currentIdx;
                return (
                  <div
                    key={step.key}
                    className={`rounded-xl border p-3 text-xs transition ${
                      done
                        ? 'border-forest bg-forest text-ivory'
                        : 'border-forest/10 bg-ivory-warm/50 text-forest/55'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-semibold">0{idx + 1}</span>
                      {done && <CheckCircle2 className="h-3.5 w-3.5 text-champagne-light" />}
                    </div>
                    <p className="font-medium">{step.label}</p>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Recent Rentals */}
        <div className="card-editorial p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-serif text-xl font-medium text-forest flex items-center gap-2">
              <Package className="h-5 w-5 text-champagne-dark" /> Recent Rentals
            </h2>
            <Link to="/customer/rentals" className="text-xs font-medium text-forest hover:text-champagne-dark">
              View All →
            </Link>
          </div>
          {rentals.length === 0 ? (
            <div className="py-8 text-center">
              <p className="text-sm text-forest/65">You have not placed any rental orders yet.</p>
              <Link to="/shop" className="btn-primary mt-4 !py-2 !text-xs">
                Browse Collection <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-forest/10">
              {rentals.slice(0, 4).map((r) => (
                <Link
                  key={r._id}
                  to={`/customer/rentals/${r._id}`}
                  className="flex flex-wrap items-center justify-between gap-4 py-3.5 hover:bg-ivory-warm/50 rounded-xl px-3 transition"
                >
                  <div>
                    <p className="font-medium text-forest">{r.orderNumber}</p>
                    <p className="text-xs text-forest/60">
                      {formatDate(r.startDate)} – {formatDate(r.endDate)} • {r.items?.length || 0} item(s)
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-semibold text-forest">
                      {formatCurrency(r.totalPayable)}
                    </span>
                    <span className={`rounded-full border px-3 py-1 text-[11px] font-medium ${statusBadgeClass(r.status)}`}>
                      {statusLabel(r.status)}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Notifications */}
        <div className="card-editorial p-6">
          <h2 className="mb-4 font-serif text-xl font-medium text-forest flex items-center gap-2">
            <Bell className="h-5 w-5 text-champagne-dark" /> Concierge Notifications
          </h2>
          {notifications.length === 0 ? (
            <p className="text-sm text-forest/60">No notifications yet.</p>
          ) : (
            <div className="space-y-3">
              {notifications.slice(0, 5).map((n) => (
                <div key={n._id} className="rounded-xl border border-forest/10 bg-ivory-warm/50 p-3.5">
                  <div className="flex justify-between">
                    <p className="text-sm font-medium text-forest">{n.title}</p>
                    <span className="text-[11px] text-forest/50">{formatDate(n.createdAt)}</span>
                  </div>
                  <p className="mt-1 text-xs text-forest/75">{n.message}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </CustomerLayout>
  );
}
