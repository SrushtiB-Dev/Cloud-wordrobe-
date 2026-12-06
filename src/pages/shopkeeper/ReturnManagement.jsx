import { useEffect, useState } from 'react';
import ShopkeeperLayout from './ShopkeeperLayout';
import api from '../../services/api';
import { useCart } from '../../context/CartContext';
import { formatCurrency, formatDate, statusBadgeClass, statusLabel } from '../../utils/formatters';

export default function ReturnManagement() {
  const { showToast } = useCart();
  const [returns, setReturns] = useState([]);
  const [inspectTarget, setInspectTarget] = useState(null);
  const [form, setForm] = useState({
    inspectionStatus: 'passed',
    conditionNotes: '',
    deductionAmount: 0,
    deductionReason: '',
  });

  const load = () => {
    api.get('/returns/seller').then((res) => setReturns(res.data.returns || [])).catch(() => {});
  };

  useEffect(() => {
    load();
  }, []);

  const submitInspection = async (e) => {
    e.preventDefault();
    try {
      await api.put(`/returns/${inspectTarget._id}/inspect`, form);
      showToast('Inspection recorded and refund queued');
      setInspectTarget(null);
      load();
    } catch (err) {
      showToast(err.response?.data?.message || 'Inspection failed', 'error');
    }
  };

  const initiateRefund = async (refundId) => {
    try {
      await api.post(`/refunds/${refundId}/initiate`);
      showToast('Refund initiated with payment gateway');
      load();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to initiate refund', 'error');
    }
  };

  const confirmGateway = async (refundId) => {
    try {
      await api.post(`/refunds/${refundId}/confirm-gateway`, { gatewayStatus: 'processed' });
      showToast('Gateway settlement confirmed & rental completed');
      load();
    } catch (err) {
      showToast(err.response?.data?.message || 'Confirmation failed', 'error');
    }
  };

  return (
    <ShopkeeperLayout>
      <div className="space-y-6">
        <h2 className="font-serif text-2xl font-medium text-forest">Return Inspections & Deposit Refunds</h2>

        {returns.length === 0 ? (
          <div className="card-editorial p-10 text-center text-sm text-forest/65">
            No return requests yet.
          </div>
        ) : (
          <div className="space-y-4">
            {returns.map((ret) => (
              <div key={ret._id} className="card-editorial p-6 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="font-serif text-lg text-forest">
                      Order {ret.rental?.orderNumber} — {ret.customer?.fullName}
                    </p>
                    <p className="text-xs text-forest/65">
                      Requested: {formatDate(ret.requestedAt)} • Deposit Held:{' '}
                      {formatCurrency(ret.rental?.securityDeposit)}
                    </p>
                  </div>
                  <span className={`rounded-full border px-3 py-1 text-xs font-medium ${statusBadgeClass(ret.inspectionStatus)}`}>
                    {statusLabel(ret.inspectionStatus)}
                  </span>
                </div>

                {ret.inspectionStatus === 'pending' && (
                  <button
                    onClick={() => {
                      setInspectTarget(ret);
                      setForm({ inspectionStatus: 'passed', conditionNotes: '', deductionAmount: 0, deductionReason: '' });
                    }}
                    className="btn-primary !py-2 !px-4 !text-xs"
                  >
                    Inspect Returned Garment
                  </button>
                )}

                {ret.refund && (
                  <div className="rounded-xl bg-ivory-warm/70 p-4 flex flex-wrap items-center justify-between gap-3 text-sm">
                    <div>
                      <p className="font-medium text-forest">
                        Refundable: {formatCurrency(ret.refund.refundAmount)} (Deduction:{' '}
                        {formatCurrency(ret.refund.deductionAmount)})
                      </p>
                      <p className="text-xs text-forest/65">
                        Refund Status: <strong>{statusLabel(ret.refund.status)}</strong>
                      </p>
                    </div>
                    <div className="flex gap-2">
                      {ret.refund.status === 'pending' && (
                        <button
                          onClick={() => initiateRefund(ret.refund._id)}
                          className="btn-primary !py-2 !px-4 !text-xs"
                        >
                          Initiate Gateway Refund
                        </button>
                      )}
                      {ret.refund.status === 'gateway_initiated' && (
                        <button
                          onClick={() => confirmGateway(ret.refund._id)}
                          className="btn-gold !py-2 !px-4 !text-xs"
                        >
                          Confirm Gateway Settlement
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {inspectTarget && (
          <form onSubmit={submitInspection} className="card-editorial p-6 space-y-4 border-champagne">
            <h3 className="font-serif text-xl text-forest">
              Inspect Order {inspectTarget.rental?.orderNumber}
            </h3>
            <div className="grid gap-4 sm:grid-cols-2">
              <select
                value={form.inspectionStatus}
                onChange={(e) => setForm({ ...form, inspectionStatus: e.target.value })}
                className="input-editorial"
              >
                <option value="passed">Passed — Good Condition (Full Refund)</option>
                <option value="damage_found">Damage / Missing Items Found</option>
              </select>
              {form.inspectionStatus === 'damage_found' && (
                <input
                  type="number"
                  min={0}
                  max={inspectTarget.rental?.securityDeposit || 0}
                  placeholder="Deduction Amount (₹)"
                  value={form.deductionAmount}
                  onChange={(e) => setForm({ ...form, deductionAmount: Number(e.target.value) })}
                  className="input-editorial"
                />
              )}
            </div>
            {form.inspectionStatus === 'damage_found' && (
              <input
                required
                placeholder="Documented deduction reason (required)"
                value={form.deductionReason}
                onChange={(e) => setForm({ ...form, deductionReason: e.target.value })}
                className="input-editorial"
              />
            )}
            <textarea
              rows={2}
              placeholder="Condition notes..."
              value={form.conditionNotes}
              onChange={(e) => setForm({ ...form, conditionNotes: e.target.value })}
              className="input-editorial"
            />
            <div className="flex gap-3">
              <button type="button" onClick={() => setInspectTarget(null)} className="btn-secondary !py-2 !text-xs">
                Cancel
              </button>
              <button type="submit" className="btn-primary !py-2 !text-xs">
                Submit Inspection
              </button>
            </div>
          </form>
        )}
      </div>
    </ShopkeeperLayout>
  );
}
