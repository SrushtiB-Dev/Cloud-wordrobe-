import { useEffect, useState } from 'react';
import { ExternalLink } from 'lucide-react';
import AdminLayout from './AdminLayout';
import api from '../../services/api';
import { useCart } from '../../context/CartContext';
import { statusBadgeClass, statusLabel } from '../../utils/formatters';

export default function AdminShopVerification() {
  const { showToast } = useCart();
  const [shops, setShops] = useState([]);

  const load = () => {
    api.get('/admin/shopkeepers').then((res) => setShops(res.data.shops || []));
  };

  useEffect(() => {
    load();
  }, []);

  const handleVerify = async (id, verificationStatus) => {
    let rejectionReason = '';
    if (verificationStatus === 'rejected') {
      rejectionReason = window.prompt('Enter rejection reason:') || 'Incomplete verification documents';
    }
    try {
      await api.put(`/admin/shops/${id}/verify`, { verificationStatus, rejectionReason });
      showToast(`Shop ${verificationStatus}`);
      load();
    } catch (err) {
      showToast(err.response?.data?.message || 'Action failed', 'error');
    }
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <h2 className="font-serif text-2xl font-medium text-forest">
          Boutique & Shopkeeper Verification ({shops.length})
        </h2>

        <div className="space-y-4">
          {shops.map((s) => (
            <div key={s._id} className="card-editorial p-6 space-y-3">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-3">
                    <h3 className="font-serif text-xl text-forest">{s.shopName}</h3>
                    <span className={`rounded-full border px-3 py-0.5 text-xs font-medium ${statusBadgeClass(s.verificationStatus)}`}>
                      {statusLabel(s.verificationStatus)}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-forest/70">
                    Owner: <strong>{s.owner?.fullName}</strong> ({s.owner?.email} • {s.owner?.mobile})
                  </p>
                  <p className="text-xs text-forest/65">
                    Address: {s.address}, {s.city} — {s.postalCode}
                  </p>
                </div>

                <div className="flex gap-2">
                  {s.verificationStatus !== 'approved' && (
                    <button
                      onClick={() => handleVerify(s._id, 'approved')}
                      className="btn-primary !py-2 !px-4 !text-xs"
                    >
                      Approve Shop
                    </button>
                  )}
                  {s.verificationStatus !== 'rejected' && (
                    <button
                      onClick={() => handleVerify(s._id, 'rejected')}
                      className="btn-secondary !py-2 !px-4 !text-xs text-rose-700 border-rose-300"
                    >
                      Reject
                    </button>
                  )}
                </div>
              </div>

              {s.documents?.length > 0 && (
                <div className="flex flex-wrap gap-2 pt-2">
                  {s.documents.map((doc) => (
                    <a
                      key={doc._id}
                      href={doc.fileUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-lg border border-forest/15 bg-ivory-warm px-3 py-1.5 text-xs text-forest hover:border-forest"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                      {statusLabel(doc.documentType)} {doc.documentNumber && `(${doc.documentNumber})`}
                    </a>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </AdminLayout>
  );
}
