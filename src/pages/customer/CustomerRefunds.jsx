import { useEffect, useState } from 'react';
import CustomerLayout from './CustomerLayout';
import api from '../../services/api';
import { formatCurrency, formatDate, statusBadgeClass, statusLabel } from '../../utils/formatters';

export default function CustomerRefunds() {
  const [refunds, setRefunds] = useState([]);

  useEffect(() => {
    api.get('/refunds/my').then((res) => setRefunds(res.data.refunds || []));
  }, []);

  return (
    <CustomerLayout>
      <div className="space-y-6">
        <h2 className="font-serif text-2xl font-medium text-forest">Security Deposit Refunds</h2>
        {refunds.length === 0 ? (
          <div className="card-editorial p-10 text-center text-sm text-forest/65">
            No deposit refunds recorded yet.
          </div>
        ) : (
          <div className="space-y-4">
            {refunds.map((rf) => (
              <div key={rf._id} className="card-editorial p-6 flex flex-wrap items-center justify-between gap-4">
                <div className="space-y-1">
                  <p className="font-serif text-lg text-forest">Order {rf.rental?.orderNumber}</p>
                  <p className="text-xs text-forest/65">
                    Original Deposit: {formatCurrency(rf.originalDepositAmount)} • Deduction:{' '}
                    {formatCurrency(rf.deductionAmount)}
                  </p>
                  {rf.gatewayRefundId && (
                    <p className="text-xs text-forest/60">
                      Gateway Ref: {rf.gatewayRefundId} ({rf.gatewayConfirmed ? 'Confirmed' : 'Awaiting Confirmation'})
                    </p>
                  )}
                  <p className="text-[11px] text-forest/50">Updated: {formatDate(rf.updatedAt)}</p>
                </div>
                <div className="text-right space-y-1">
                  <p className="text-lg font-semibold text-forest">{formatCurrency(rf.refundAmount)}</p>
                  <span className={`inline-block rounded-full border px-3 py-0.5 text-[11px] font-medium ${statusBadgeClass(rf.status)}`}>
                    {statusLabel(rf.status)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </CustomerLayout>
  );
}
