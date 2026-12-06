import { useEffect, useState } from 'react';
import CustomerLayout from './CustomerLayout';
import api from '../../services/api';
import { useCart } from '../../context/CartContext';
import { formatCurrency, formatDate, statusBadgeClass, statusLabel } from '../../utils/formatters';

export default function CustomerReturns() {
  const { showToast } = useCart();
  const [returns, setReturns] = useState([]);
  const [disputeId, setDisputeId] = useState(null);
  const [disputeReason, setDisputeReason] = useState('');

  const load = () => {
    api.get('/returns/my').then((res) => setReturns(res.data.returns || []));
  };

  useEffect(() => {
    load();
  }, []);

  const handleDispute = async (e) => {
    e.preventDefault();
    try {
      await api.post(`/returns/${disputeId}/dispute`, { disputeReason });
      showToast('Dispute submitted for Admin review');
      setDisputeId(null);
      setDisputeReason('');
      load();
    } catch (err) {
      showToast(err.response?.data?.message || 'Dispute failed', 'error');
    }
  };

  return (
    <CustomerLayout>
      <div className="space-y-6">
        <h2 className="font-serif text-2xl font-medium text-forest">Return & Inspection History</h2>
        {returns.length === 0 ? (
          <div className="card-editorial p-10 text-center text-sm text-forest/65">
            No return requests yet.
          </div>
        ) : (
          <div className="space-y-4">
            {returns.map((ret) => (
              <div key={ret._id} className="card-editorial p-6 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="font-serif text-lg text-forest">Order {ret.rental?.orderNumber}</p>
                    <p className="text-xs text-forest/60">Requested: {formatDate(ret.requestedAt)}</p>
                  </div>
                  <span className={`rounded-full border px-3 py-1 text-xs font-medium ${statusBadgeClass(ret.inspectionStatus)}`}>
                    Inspection: {statusLabel(ret.inspectionStatus)}
                  </span>
                </div>

                {ret.conditionNotes && (
                  <p className="text-sm text-forest/75">Inspector Notes: {ret.conditionNotes}</p>
                )}

                {ret.deductionAmount > 0 && (
                  <div className="rounded-xl bg-rose-50 border border-rose-200 p-3.5 text-sm text-rose-900 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="font-medium">
                        Documented Deduction: {formatCurrency(ret.deductionAmount)}
                      </p>
                      <p className="text-xs">{ret.deductionReason}</p>
                    </div>
                    {ret.disputeStatus === 'none' ? (
                      <button
                        onClick={() => setDisputeId(ret._id)}
                        className="rounded-full border border-rose-300 bg-white px-4 py-1.5 text-xs font-medium text-rose-800 hover:bg-rose-100"
                      >
                        Dispute Deduction
                      </button>
                    ) : (
                      <span className="text-xs font-semibold uppercase">
                        Dispute: {statusLabel(ret.disputeStatus)}
                      </span>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {disputeId && (
          <form onSubmit={handleDispute} className="card-editorial p-6 space-y-3">
            <h3 className="font-serif text-lg text-forest">Dispute Deduction</h3>
            <textarea
              required
              rows={3}
              placeholder="Explain why you are disputing this deduction for Admin review..."
              value={disputeReason}
              onChange={(e) => setDisputeReason(e.target.value)}
              className="input-editorial"
            />
            <div className="flex gap-3">
              <button type="button" onClick={() => setDisputeId(null)} className="btn-secondary !py-2 !text-xs">
                Cancel
              </button>
              <button type="submit" className="btn-primary !py-2 !text-xs">
                Submit Dispute to Admin
              </button>
            </div>
          </form>
        )}
      </div>
    </CustomerLayout>
  );
}
