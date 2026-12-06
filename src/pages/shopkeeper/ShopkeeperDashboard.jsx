import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, CheckCircle2, Clock, TrendingUp, Star } from 'lucide-react';
import ShopkeeperLayout from './ShopkeeperLayout';
import api from '../../services/api';
import { formatCurrency } from '../../utils/formatters';

export default function ShopkeeperDashboard() {
  const [analytics, setAnalytics] = useState(null);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.get('/shops/me/analytics'), api.get('/rentals/seller/orders')])
      .then(([aRes, oRes]) => {
        setAnalytics(aRes.data.analytics);
        setOrders(oRes.data.rentals || []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const status = analytics?.verificationStatus || 'pending';

  // Build real revenue chart bars from paid orders (last 6 orders)
  const paidOrders = orders
    .filter((o) => o.paymentStatus === 'paid' && !['rejected', 'cancelled'].includes(o.status))
    .slice(0, 6)
    .reverse();
  const maxOrderAmt = Math.max(1, ...paidOrders.map((o) => o.rentalAmount || 0));

  return (
    <ShopkeeperLayout>
      <div className="space-y-6">
        {status !== 'approved' ? (
          <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5 flex items-start gap-3 text-amber-900">
            <AlertTriangle className="h-5 w-5 shrink-0 mt-0.5" />
            <div>
              <p className="font-medium">
                Verification Status: <span className="uppercase">{status}</span>
              </p>
              <p className="mt-1 text-xs">
                You cannot list or manage clothing products until a Cloud-Wardrobe Admin approves your
                boutique. Please ensure your verification documents are uploaded in Shop Profile.
              </p>
              <Link to="/shopkeeper/profile" className="mt-2 inline-block text-xs font-semibold underline">
                Review Shop Profile & Documents →
              </Link>
            </div>
          </div>
        ) : (
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 flex items-center justify-between gap-2.5 text-sm text-emerald-900">
            <span className="inline-flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-700" />
              Your boutique is verified and live on Cloud-Wardrobe.
            </span>
            {analytics?.ratingCount > 0 && (
              <span className="inline-flex items-center gap-1 text-xs font-semibold">
                <Star className="h-3.5 w-3.5 fill-champagne text-champagne" />
                {analytics.ratingAverage} ({analytics.ratingCount} reviews)
              </span>
            )}
          </div>
        )}

        {loading ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="h-28 animate-pulse rounded-2xl bg-ivory-deep/60" />
            ))}
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="card-editorial p-5">
              <p className="eyebrow">Listed Garments</p>
              <p className="mt-2 font-serif text-3xl font-semibold text-forest">
                {analytics?.totalProducts ?? 0}
              </p>
            </div>
            <div className="card-editorial p-5">
              <p className="eyebrow">Pending Approvals</p>
              <p className="mt-2 font-serif text-3xl font-semibold text-amber-700">
                {analytics?.pendingApprovals ?? 0}
              </p>
            </div>
            <div className="card-editorial p-5">
              <p className="eyebrow">Gross Revenue</p>
              <p className="mt-2 font-serif text-3xl font-semibold text-forest">
                {formatCurrency(analytics?.grossRentalRevenue)}
              </p>
            </div>
            <div className="card-editorial p-5 bg-ivory-warm/70">
              <p className="eyebrow">Net Earnings</p>
              <p className="mt-2 font-serif text-3xl font-semibold text-emerald-800">
                {formatCurrency(analytics?.netEarnings)}
              </p>
            </div>
          </div>
        )}

        {/* Revenue Chart */}
        <div className="card-editorial p-6 space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="eyebrow">Performance</p>
              <h2 className="font-serif text-xl font-medium text-forest flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-champagne-dark" /> Recent Order Revenue vs. Net Payout
              </h2>
            </div>
            <Link to="/shopkeeper/earnings" className="text-xs font-medium text-champagne-dark hover:underline">
              Full Ledger →
            </Link>
          </div>

          {paidOrders.length === 0 ? (
            <p className="py-8 text-center text-sm text-forest/60">
              Revenue analytics will appear here once paid bookings are received.
            </p>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-6 gap-4 items-end pt-4 h-52 border-b border-forest/10 pb-4">
              {paidOrders.map((o) => {
                const grossPct = Math.max(12, Math.round(((o.rentalAmount || 0) / maxOrderAmt) * 100));
                const netPct = Math.max(8, Math.round(((o.sellerNetEarnings || 0) / maxOrderAmt) * 100));
                return (
                  <div key={o._id} className="flex flex-col items-center gap-2 h-full justify-end">
                    <div className="flex items-end gap-1.5 h-36 w-full justify-center">
                      <div
                        className="w-5 rounded-t-md bg-champagne/70 transition-all"
                        style={{ height: `${grossPct}%` }}
                        title={`Gross: ${formatCurrency(o.rentalAmount)}`}
                      />
                      <div
                        className="w-5 rounded-t-md bg-forest transition-all"
                        style={{ height: `${netPct}%` }}
                        title={`Net: ${formatCurrency(o.sellerNetEarnings)}`}
                      />
                    </div>
                    <span className="text-[10px] font-medium text-forest/70 truncate max-w-full">
                      {o.orderNumber.slice(-6)}
                    </span>
                  </div>
                );
              })}
            </div>
          )}

          {paidOrders.length > 0 && (
            <div className="flex gap-6 text-xs text-forest/70">
              <span className="inline-flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-sm bg-champagne/70" /> Gross Rental
              </span>
              <span className="inline-flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-sm bg-forest" /> Net Boutique Earnings
              </span>
            </div>
          )}
        </div>

        <div className="card-editorial p-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Clock className="h-5 w-5 text-champagne-dark" />
            <div>
              <p className="font-medium text-forest">Quick Actions</p>
              <p className="text-xs text-forest/65">
                {analytics?.activeRentals ?? 0} active rental(s) • Commission deducted:{' '}
                {formatCurrency(analytics?.totalCommissionDeducted)}
              </p>
            </div>
          </div>
          <div className="flex gap-3">
            <Link to="/shopkeeper/orders" className="btn-secondary !py-2 !px-4 !text-xs">
              View Orders
            </Link>
            {status === 'approved' && (
              <Link to="/shopkeeper/add-product" className="btn-primary !py-2 !px-4 !text-xs">
                + Add Garment
              </Link>
            )}
          </div>
        </div>
      </div>
    </ShopkeeperLayout>
  );
}
