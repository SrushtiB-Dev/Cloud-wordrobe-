import { useEffect, useState } from 'react';
import AdminLayout from './AdminLayout';
import api from '../../services/api';
import { useCart } from '../../context/CartContext';
import { formatCurrency, statusBadgeClass, statusLabel } from '../../utils/formatters';

export default function AdminRefunds() {
  const { showToast } = useCart();
  const [refunds, setRefunds] = useState([]);

  const load = () => {
    api.get('/refunds/all').then((res) => setRefunds(res.data.refunds || []));
  };

  useEffect(() => {
    load();
  }, []);

  const resolveDispute = async (returnId, originalDeposit) => {
    const val = window.prompt(`Enter final approved deduction (0 to ${originalDeposit}):`, '0');
    if (val === null) return;
    const note = window.prompt('Resolution note:', 'Reviewed and resolved by Cloud-Wardrobe Admin');
    try {
      await api.put(`/returns/${returnId}/resolve-dispute`, {
        finalDeductionAmount: Number(val),
        adminResolutionNote: note || '',
      });
      showToast('Dispute resolved');
      load();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to resolve dispute', 'error');
    }
  };

  const initiateRefund = async (id) => {
    try {
      await api.post(`/refunds/${id}/initiate`);
      showToast('Refund initiated with gateway');
      load();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed', 'error');
    }
  };

  const confirmRefund = async (id) => {
    try {
      await api.post(`/refunds/${id}/confirm-gateway`, { gatewayStatus: 'processed' });
      showToast('Gateway refund confirmed');
      load();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed', 'error');
    }
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <h2 className="font-serif text-2xl font-medium text-forest">
          Deposit Refunds & Disputed Deductions
        </h2>
        {refunds.length === 0 ? (
          <div className="card-editorial p-10 text-center text-sm text-forest/65">
            No refund records yet.
          </div>
        ) : (
          <div className="space-y-4">
            {refunds.map((rf) => (
              <div key={rf._id} className="card-editorial p-6 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <p className="font-serif text-lg text-forest">
                      Order {rf.rental?.orderNumber} — {rf.customer?.fullName}
                    </p>
                    <p className="text-xs text-forest/65">
                      Deposit: {formatCurrency(rf.originalDepositAmount)} • Deduction:{' '}
                      {formatCurrency(rf.deductionAmount)} • Refundable:{' '}
                      <strong>{formatCurrency(rf.refundAmount)}</strong>
                    </p>
                  </div>
                  <span className={`rounded-full border px-3 py-1 text-xs font-medium ${statusBadgeClass(rf.status)}`}>
                    {statusLabel(rf.status)}
                  </span>
                </div>

                {rf.returnRecord?.disputeStatus === 'disputed' && (
                  <div className="rounded-xl bg-rose-50 border border-rose-200 p-3.5 text-xs text-rose-900 flex flex-wrap justify-between items-center gap-3">
                    <div>
                      <p className="font-semibold">Customer Disputed Deduction</p>
                      <p>Reason: {rf.returnRecord.disputeReason}</p>
                    </div>
                    <button
                      onClick={() => resolveDispute(rf.returnRecord._id, rf.originalDepositAmount)}
                      className="btn-primary !py-1.5 !px-3 !text-xs"
                    >
                      Resolve Dispute
                    </button>
                  </div>
                )}

                <div className="flex gap-2">
                  {rf.status === 'pending' && (
                    <button onClick={() => initiateRefund(rf._id)} className="btn-primary !py-2 !px-4 !text-xs">
                      Initiate Gateway Refund
                    </button>
                  )}
                  {rf.status === 'gateway_initiated' && (
                    <button onClick={() => confirmRefund(rf._id)} className="btn-gold !py-2 !px-4 !text-xs">
                      Confirm Gateway Settlement
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
