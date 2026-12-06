import { useEffect, useState } from 'react';
import ShopkeeperLayout from './ShopkeeperLayout';
import api from '../../services/api';
import { formatCurrency, formatDate } from '../../utils/formatters';

export default function Earnings() {
  const [analytics, setAnalytics] = useState(null);
  const [rentals, setRentals] = useState([]);

  useEffect(() => {
    Promise.all([api.get('/shops/me/analytics'), api.get('/rentals/seller/orders')])
      .then(([aRes, rRes]) => {
        setAnalytics(aRes.data.analytics);
        setRentals((rRes.data.rentals || []).filter((r) => r.paymentStatus === 'paid'));
      })
      .catch(() => {});
  }, []);

  return (
    <ShopkeeperLayout>
      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="card-editorial p-5">
            <p className="text-xs uppercase tracking-wider text-forest/60">Gross Rental Revenue</p>
            <p className="mt-2 font-serif text-3xl font-semibold text-forest">
              {formatCurrency(analytics?.grossRentalRevenue)}
            </p>
          </div>
          <div className="card-editorial p-5">
            <p className="text-xs uppercase tracking-wider text-forest/60">Commission Deducted</p>
            <p className="mt-2 font-serif text-3xl font-semibold text-rose-800">
              -{formatCurrency(analytics?.totalCommissionDeducted)}
            </p>
          </div>
          <div className="card-editorial p-5">
            <p className="text-xs uppercase tracking-wider text-forest/60">Net Boutique Earnings</p>
            <p className="mt-2 font-serif text-3xl font-semibold text-emerald-800">
              {formatCurrency(analytics?.netEarnings)}
            </p>
          </div>
        </div>

        <div className="card-editorial overflow-hidden">
          <div className="border-b border-forest/10 px-6 py-4">
            <h3 className="font-serif text-xl text-forest">Order-wise Earnings Ledger</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-ivory-warm text-xs uppercase tracking-wider text-forest/70">
                <tr>
                  <th className="px-6 py-3">Order</th>
                  <th className="px-6 py-3">Date</th>
                  <th className="px-6 py-3">Rental Amount</th>
                  <th className="px-6 py-3">Commission</th>
                  <th className="px-6 py-3">Net Payout</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-forest/10">
                {rentals.map((r) => (
                  <tr key={r._id}>
                    <td className="px-6 py-3 font-medium text-forest">{r.orderNumber}</td>
                    <td className="px-6 py-3 text-forest/70">{formatDate(r.createdAt)}</td>
                    <td className="px-6 py-3">{formatCurrency(r.rentalAmount)}</td>
                    <td className="px-6 py-3 text-rose-700">
                      -{formatCurrency(r.commissionAmount)} ({r.commissionRate}%)
                    </td>
                    <td className="px-6 py-3 font-semibold text-emerald-800">
                      {formatCurrency(r.sellerNetEarnings)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </ShopkeeperLayout>
  );
}
