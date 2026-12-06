import { useEffect, useState } from 'react';
import AdminLayout from './AdminLayout';
import api from '../../services/api';
import { useCart } from '../../context/CartContext';
import { formatCurrency, formatDate, statusBadgeClass, statusLabel } from '../../utils/formatters';

export default function AdminRentals() {
  const { showToast } = useCart();
  const [rentals, setRentals] = useState([]);

  const load = () => {
    api.get('/admin/rentals').then((res) => setRentals(res.data.rentals || []));
  };

  useEffect(() => {
    load();
  }, []);

  const updateStatus = async (id, status) => {
    try {
      await api.put(`/rentals/${id}/status`, { status });
      showToast(`Order updated to ${statusLabel(status)}`);
      load();
    } catch (err) {
      showToast(err.response?.data?.message || 'Update failed', 'error');
    }
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <h2 className="font-serif text-2xl font-medium text-forest">
          All Rental Bookings ({rentals.length})
        </h2>
        <div className="space-y-4">
          {rentals.map((r) => (
            <div key={r._id} className="card-editorial p-5 flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-3">
                  <span className="font-serif text-lg text-forest">{r.orderNumber}</span>
                  <span className={`rounded-full border px-3 py-0.5 text-[11px] font-medium ${statusBadgeClass(r.status)}`}>
                    {statusLabel(r.status)}
                  </span>
                </div>
                <p className="text-xs text-forest/70 mt-1">
                  Customer: {r.customer?.fullName} • Seller: {r.shop?.shopName || 'Cloud-Wardrobe Atelier'}
                </p>
                <p className="text-xs text-forest/60">
                  {formatDate(r.startDate)} – {formatDate(r.endDate)}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <div className="text-right text-sm">
                  <p className="font-semibold text-forest">{formatCurrency(r.totalPayable)}</p>
                  <p className="text-xs text-forest/60">Deposit: {formatCurrency(r.securityDeposit)}</p>
                </div>
                {r.status === 'awaiting_approval' && (
                  <button onClick={() => updateStatus(r._id, 'confirmed')} className="btn-primary !py-1.5 !px-3 !text-xs">
                    Confirm
                  </button>
                )}
                {r.status === 'confirmed' && (
                  <button
                    onClick={() => updateStatus(r._id, r.fulfillmentMethod === 'shop_pickup' ? 'ready_for_pickup' : 'dispatched')}
                    className="btn-secondary !py-1.5 !px-3 !text-xs"
                  >
                    Dispatch
                  </button>
                )}
                {(r.status === 'dispatched' || r.status === 'ready_for_pickup') && (
                  <button onClick={() => updateStatus(r._id, 'active')} className="btn-primary !py-1.5 !px-3 !text-xs">
                    Mark Active
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </AdminLayout>
  );
}
