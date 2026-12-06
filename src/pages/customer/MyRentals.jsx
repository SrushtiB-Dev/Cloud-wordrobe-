import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import CustomerLayout from './CustomerLayout';
import api from '../../services/api';
import { formatCurrency, formatDate, statusBadgeClass, statusLabel } from '../../utils/formatters';

export default function MyRentals() {
  const [rentals, setRentals] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/rentals/my-rentals')
      .then((res) => setRentals(res.data.rentals || []))
      .finally(() => setLoading(false));
  }, []);

  return (
    <CustomerLayout>
      <div className="space-y-6">
        <h2 className="font-serif text-2xl font-medium text-forest">Rental History & Tracking</h2>

        {loading ? (
          <div className="h-48 animate-pulse rounded-2xl bg-ivory-deep/50" />
        ) : rentals.length === 0 ? (
          <div className="card-editorial p-10 text-center">
            <p className="text-sm text-forest/65">No rental orders found.</p>
            <Link to="/shop" className="btn-primary mt-4 !py-2 !text-xs">
              Explore Couture
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {rentals.map((r) => (
              <div key={r._id} className="card-editorial p-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="font-serif text-lg font-medium text-forest">{r.orderNumber}</span>
                    <span className={`rounded-full border px-3 py-0.5 text-[11px] font-medium ${statusBadgeClass(r.status)}`}>
                      {statusLabel(r.status)}
                    </span>
                  </div>
                  <p className="text-xs text-forest/65">
                    {r.shop?.shopName || 'Cloud-Wardrobe Atelier'} • {formatDate(r.startDate)} – {formatDate(r.endDate)} ({r.rentalDays} days)
                  </p>
                  <p className="text-xs text-forest/70">
                    Items: {r.items?.map((i) => `${i.title} (${i.size})`).join(', ')}
                  </p>
                </div>

                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <p className="text-sm font-semibold text-forest">{formatCurrency(r.totalPayable)}</p>
                    <p className="text-[11px] text-forest/60">Deposit: {formatCurrency(r.securityDeposit)}</p>
                  </div>
                  <Link to={`/customer/rentals/${r._id}`} className="btn-secondary !py-2 !px-4 !text-xs">
                    Manage
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </CustomerLayout>
  );
}
