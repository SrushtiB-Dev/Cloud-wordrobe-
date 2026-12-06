import { useEffect, useState } from 'react';
import AdminLayout from './AdminLayout';
import api from '../../services/api';
import { formatCurrency, formatDate, statusBadgeClass, statusLabel } from '../../utils/formatters';

export default function AdminPayments() {
  const [payments, setPayments] = useState([]);

  useEffect(() => {
    api.get('/admin/payments').then((res) => setPayments(res.data.payments || []));
  }, []);

  return (
    <AdminLayout>
      <div className="card-editorial overflow-hidden">
        <div className="border-b border-forest/10 px-6 py-4">
          <h2 className="font-serif text-xl text-forest">Payment & Escrowed Deposit Ledger</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-ivory-warm text-xs uppercase tracking-wider text-forest/70">
              <tr>
                <th className="px-5 py-3">Order</th>
                <th className="px-5 py-3">Customer</th>
                <th className="px-5 py-3">Rental Fee</th>
                <th className="px-5 py-3">Security Deposit</th>
                <th className="px-5 py-3">Total</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-forest/10">
              {payments.map((p) => (
                <tr key={p._id}>
                  <td className="px-5 py-3 font-medium text-forest">{p.rental?.orderNumber}</td>
                  <td className="px-5 py-3 text-forest/75">{p.customer?.fullName}</td>
                  <td className="px-5 py-3">{formatCurrency(p.rentalChargesComponent)}</td>
                  <td className="px-5 py-3 font-medium text-champagne-dark">
                    {formatCurrency(p.securityDepositComponent)}
                  </td>
                  <td className="px-5 py-3 font-semibold text-forest">{formatCurrency(p.totalAmount)}</td>
                  <td className="px-5 py-3">
                    <span className={`rounded-full border px-2.5 py-0.5 text-[11px] ${statusBadgeClass(p.status)}`}>
                      {statusLabel(p.status)}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-xs text-forest/65">{formatDate(p.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </AdminLayout>
  );
}
