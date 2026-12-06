import { useEffect, useState } from 'react';
import AdminLayout from './AdminLayout';
import api from '../../services/api';
import { useCart } from '../../context/CartContext';
import { formatDate } from '../../utils/formatters';

export default function AdminCustomers() {
  const { showToast } = useCart();
  const [customers, setCustomers] = useState([]);

  const load = () => {
    api.get('/admin/customers').then((res) => setCustomers(res.data.customers || []));
  };

  useEffect(() => {
    load();
  }, []);

  const toggleStatus = async (id) => {
    await api.put(`/admin/users/${id}/toggle-status`);
    showToast('Customer status updated');
    load();
  };

  return (
    <AdminLayout>
      <div className="card-editorial overflow-hidden">
        <div className="border-b border-forest/10 px-6 py-4">
          <h2 className="font-serif text-xl text-forest">Registered Customers ({customers.length})</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-ivory-warm text-xs uppercase tracking-wider text-forest/70">
              <tr>
                <th className="px-6 py-3">Name</th>
                <th className="px-6 py-3">Email</th>
                <th className="px-6 py-3">Mobile</th>
                <th className="px-6 py-3">Joined</th>
                <th className="px-6 py-3">Status</th>
                <th className="px-6 py-3">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-forest/10">
              {customers.map((c) => (
                <tr key={c._id}>
                  <td className="px-6 py-3 font-medium text-forest">{c.fullName}</td>
                  <td className="px-6 py-3 text-forest/75">{c.email}</td>
                  <td className="px-6 py-3 text-forest/75">{c.mobile}</td>
                  <td className="px-6 py-3 text-forest/65">{formatDate(c.createdAt)}</td>
                  <td className="px-6 py-3">
                    <span className={`text-xs font-semibold ${c.isActive ? 'text-emerald-700' : 'text-rose-700'}`}>
                      {c.isActive ? 'Active' : 'Suspended'}
                    </span>
                  </td>
                  <td className="px-6 py-3">
                    <button
                      onClick={() => toggleStatus(c._id)}
                      className="text-xs font-medium text-champagne-dark hover:underline"
                    >
                      {c.isActive ? 'Suspend' : 'Activate'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </AdminLayout>
  );
}
