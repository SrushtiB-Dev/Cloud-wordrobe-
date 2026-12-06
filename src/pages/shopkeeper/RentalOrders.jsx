import { useEffect, useState } from 'react';
import ShopkeeperLayout from './ShopkeeperLayout';
import api from '../../services/api';
import { useCart } from '../../context/CartContext';
import { formatCurrency, formatDate, statusBadgeClass, statusLabel } from '../../utils/formatters';

export default function RentalOrders() {
  const { showToast } = useCart();
  const [rentals, setRentals] = useState([]);

  const load = () => {
    api.get('/rentals/seller/orders').then((res) => setRentals(res.data.rentals || [])).catch(() => {});
  };

  useEffect(() => {
    load();
  }, []);

  const updateStatus = async (id, status, rejectionReason = '') => {
    try {
      await api.put(`/rentals/${id}/status`, { status, rejectionReason });
      showToast(`Order marked ${statusLabel(status)}`);
      load();
    } catch (err) {
      showToast(err.response?.data?.message || 'Action failed', 'error');
    }
  };

  return (
    <ShopkeeperLayout>
      <div className="space-y-6">
        <h2 className="font-serif text-2xl font-medium text-forest">Rental Bookings</h2>
        {rentals.length === 0 ? (
          <div className="card-editorial p-10 text-center text-sm text-forest/65">
            No rental requests yet.
          </div>
        ) : (
          <div className="space-y-4">
            {rentals.map((r) => (
              <div key={r._id} className="card-editorial p-6 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-3">
                      <span className="font-serif text-lg font-medium text-forest">{r.orderNumber}</span>
                      <span className={`rounded-full border px-3 py-0.5 text-[11px] font-medium ${statusBadgeClass(r.status)}`}>
                        {statusLabel(r.status)}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-forest/70">
                      Customer: <strong>{r.customer?.fullName}</strong> ({r.customer?.mobile}) •{' '}
                      {statusLabel(r.fulfillmentMethod)}
                    </p>
                    <p className="text-xs text-forest/65">
                      Dates: {formatDate(r.startDate)} – {formatDate(r.endDate)} ({r.rentalDays} days)
                    </p>
                  </div>
                  <div className="text-right text-sm">
                    <p className="font-semibold text-forest">Net: {formatCurrency(r.sellerNetEarnings)}</p>
                    <p className="text-xs text-forest/60">
                      Rent: {formatCurrency(r.rentalAmount)} • Comm: -{formatCurrency(r.commissionAmount)}
                    </p>
                  </div>
                </div>

                <div className="rounded-xl bg-ivory-warm/60 p-3 text-xs text-forest/80">
                  {r.items?.map((it) => (
                    <div key={it._id}>
                      • {it.title} — Size {it.size} ({it.color}) × {it.quantity}
                    </div>
                  ))}
                </div>

                <div className="flex flex-wrap gap-2">
                  {r.status === 'awaiting_approval' && (
                    <>
                      <button
                        onClick={() => updateStatus(r._id, 'confirmed')}
                        className="btn-primary !py-2 !px-4 !text-xs"
                      >
                        Accept Booking
                      </button>
                      <button
                        onClick={() => {
                          const reason = window.prompt('Reason for declining booking:');
                          if (reason !== null) updateStatus(r._id, 'rejected', reason);
                        }}
                        className="btn-secondary !py-2 !px-4 !text-xs text-rose-700 border-rose-300"
                      >
                        Reject Booking
                      </button>
                    </>
                  )}
                  {r.status === 'confirmed' && (
                    <button
                      onClick={() =>
                        updateStatus(
                          r._id,
                          r.fulfillmentMethod === 'shop_pickup' ? 'ready_for_pickup' : 'dispatched'
                        )
                      }
                      className="btn-primary !py-2 !px-4 !text-xs"
                    >
                      {r.fulfillmentMethod === 'shop_pickup' ? 'Mark Ready for Pickup' : 'Mark Dispatched'}
                    </button>
                  )}
                  {(r.status === 'dispatched' || r.status === 'ready_for_pickup') && (
                    <button
                      onClick={() => updateStatus(r._id, 'active')}
                      className="btn-primary !py-2 !px-4 !text-xs"
                    >
                      Confirm Handover (Active)
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </ShopkeeperLayout>
  );
}
