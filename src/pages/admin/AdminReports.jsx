import { useEffect, useState } from 'react';
import { Download } from 'lucide-react';
import AdminLayout from './AdminLayout';
import api from '../../services/api';
import { useCart } from '../../context/CartContext';
import { formatCurrency, statusBadgeClass, statusLabel } from '../../utils/formatters';

export default function AdminReports() {
  const { showToast } = useCart();
  const [summary, setSummary] = useState(null);
  const [complaints, setComplaints] = useState([]);

  const load = () => {
    Promise.all([api.get('/admin/reports'), api.get('/admin/complaints')]).then(([repRes, compRes]) => {
      setSummary(repRes.data.summary);
      setComplaints(compRes.data.complaints || []);
    });
  };

  useEffect(() => {
    load();
  }, []);

  const downloadCsv = async () => {
    const res = await api.get('/admin/reports?format=csv', { responseType: 'blob' });
    const url = window.URL.createObjectURL(new Blob([res.data]));
    const a = document.createElement('a');
    a.href = url;
    a.download = 'cloud-wardrobe-financial-report.csv';
    a.click();
  };

  const resolveComplaint = async (id) => {
    const adminResponse = window.prompt('Enter concierge resolution response:');
    if (adminResponse === null) return;
    await api.put(`/admin/complaints/${id}`, { status: 'resolved', adminResponse });
    showToast('Complaint resolved');
    load();
  };

  return (
    <AdminLayout>
      <div className="space-y-8">
        <div className="card-editorial p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h2 className="font-serif text-2xl font-medium text-forest">Financial Report</h2>
            <button onClick={downloadCsv} className="btn-primary !py-2 !px-4 !text-xs">
              <Download className="h-4 w-4" /> Export CSV Report
            </button>
          </div>
          {summary && (
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="rounded-xl bg-ivory-warm p-4">
                <p className="text-xs text-forest/60 uppercase">Paid Orders</p>
                <p className="font-serif text-2xl text-forest">{summary.totalPaidOrders}</p>
              </div>
              <div className="rounded-xl bg-ivory-warm p-4">
                <p className="text-xs text-forest/60 uppercase">Rental Revenue</p>
                <p className="font-serif text-2xl text-forest">{formatCurrency(summary.totalRentalRevenue)}</p>
              </div>
              <div className="rounded-xl bg-ivory-warm p-4">
                <p className="text-xs text-forest/60 uppercase">Platform Commissions</p>
                <p className="font-serif text-2xl text-emerald-800">{formatCurrency(summary.totalPlatformCommissions)}</p>
              </div>
            </div>
          )}
        </div>

        <div className="card-editorial p-6 space-y-4">
          <h2 className="font-serif text-2xl font-medium text-forest">
            Concierge Complaints & Inquiries ({complaints.length})
          </h2>
          {complaints.length === 0 ? (
            <p className="text-sm text-forest/65">No complaints logged.</p>
          ) : (
            <div className="space-y-3">
              {complaints.map((c) => (
                <div key={c._id} className="rounded-xl border border-forest/10 bg-white p-4 flex flex-wrap justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="font-medium text-forest">{c.subject}</p>
                      <span className={`rounded-full border px-2.5 py-0.5 text-[11px] ${statusBadgeClass(c.status)}`}>
                        {statusLabel(c.status)}
                      </span>
                    </div>
                    <p className="text-xs text-forest/70 mt-1">{c.description}</p>
                    <p className="text-[11px] text-forest/50 mt-1">From: {c.user?.fullName} ({c.user?.email})</p>
                  </div>
                  {c.status !== 'resolved' && (
                    <button onClick={() => resolveComplaint(c._id)} className="btn-secondary !py-1.5 !px-3 !text-xs h-fit">
                      Resolve Ticket
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}
