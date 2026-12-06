import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Trash2, Eye, EyeOff, Pencil } from 'lucide-react';
import ShopkeeperLayout from './ShopkeeperLayout';
import api from '../../services/api';
import { useCart } from '../../context/CartContext';
import { formatCurrency, getImageUrl } from '../../utils/formatters';

export default function ManageProducts() {
  const { showToast } = useCart();
  const [products, setProducts] = useState([]);

  const load = () => {
    api.get('/products/seller/mine').then((res) => setProducts(res.data.products || [])).catch(() => {});
  };

  useEffect(() => {
    load();
  }, []);

  const toggleAvailability = async (prod) => {
    try {
      await api.put(`/products/${prod._id}`, { isAvailable: !prod.isAvailable });
      showToast(`Garment marked ${!prod.isAvailable ? 'available' : 'unavailable'}`);
      load();
    } catch (err) {
      showToast(err.response?.data?.message || 'Update failed', 'error');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this garment permanently?')) return;
    try {
      await api.delete(`/products/${id}`);
      showToast('Garment removed');
      load();
    } catch (err) {
      showToast(err.response?.data?.message || 'Delete failed', 'error');
    }
  };

  return (
    <ShopkeeperLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="font-serif text-2xl font-medium text-forest">
            Your Garments ({products.length})
          </h2>
          <Link to="/shopkeeper/add-product" className="btn-primary !py-2 !px-4 !text-xs">
            + Add Garment
          </Link>
        </div>

        {products.length === 0 ? (
          <div className="card-editorial p-10 text-center text-sm text-forest/65">
            No garments listed yet.
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {products.map((p) => (
              <div key={p._id} className="card-editorial p-4 flex gap-4">
                <img
                  src={getImageUrl(p.images?.[0]?.url)}
                  alt={p.title}
                  className="h-28 w-24 rounded-xl object-cover shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <h3 className="font-serif text-lg text-forest truncate">{p.title}</h3>
                  <p className="text-xs text-forest/65">
                    Rent: {formatCurrency(p.dailyRent)}/day • Deposit: {formatCurrency(p.securityDeposit)}
                  </p>
                  <p className="mt-1 text-xs text-forest/60">
                    Variants: {p.variants?.map((v) => `${v.size}(${v.totalStock})`).join(', ')}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <Link
                      to={`/shopkeeper/products/${p._id}/edit`}
                      className="inline-flex items-center gap-1 rounded-full border border-forest/20 px-3 py-1 text-xs text-forest hover:bg-forest/5"
                    >
                      <Pencil className="h-3 w-3" /> Edit
                    </Link>
                    <button
                      onClick={() => toggleAvailability(p)}
                      className="inline-flex items-center gap-1 rounded-full border border-forest/20 px-3 py-1 text-xs text-forest hover:bg-forest/5"
                    >
                      {p.isAvailable ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
                      {p.isAvailable ? 'Available' : 'Paused'}
                    </button>
                    <button
                      onClick={() => handleDelete(p._id)}
                      className="inline-flex items-center gap-1 rounded-full border border-rose-200 px-3 py-1 text-xs text-rose-700 hover:bg-rose-50"
                    >
                      <Trash2 className="h-3 w-3" /> Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </ShopkeeperLayout>
  );
}
