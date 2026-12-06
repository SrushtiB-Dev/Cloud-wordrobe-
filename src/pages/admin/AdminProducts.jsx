import { useEffect, useState } from 'react';
import { Trash2, Plus, Upload } from 'lucide-react';
import AdminLayout from './AdminLayout';
import api from '../../services/api';
import { useCart } from '../../context/CartContext';
import { formatCurrency, getImageUrl } from '../../utils/formatters';

export default function AdminProducts() {
  const { showToast } = useCart();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    title: '',
    description: '',
    occasion: 'Wedding',
    category: '',
    dailyRent: '',
    securityDeposit: '',
    city: 'Mumbai',
    isFeatured: true,
    imageUrlInput: '',
  });
  const [files, setFiles] = useState([]);

  const load = () => {
    api.get('/products/seller/mine?scope=all').then((res) => setProducts(res.data.products || []));
  };

  useEffect(() => {
    load();
    api.get('/categories').then((res) => {
      const cats = res.data.categories || [];
      setCategories(cats);
      if (cats[0]) setForm((prev) => ({ ...prev, category: cats[0]._id }));
    });
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => {
        if (k !== 'imageUrlInput' && v !== '') fd.append(k, v);
      });
      if (form.imageUrlInput) {
        fd.append('imageUrls', JSON.stringify(form.imageUrlInput.split(',').map((s) => s.trim()).filter(Boolean)));
      }
      files.forEach((f) => fd.append('images', f));
      fd.append(
        'variants',
        JSON.stringify([
          { size: 'S', color: 'Forest Green', colorHex: '#1B3B2B', totalStock: 2 },
          { size: 'M', color: 'Forest Green', colorHex: '#1B3B2B', totalStock: 3 },
        ])
      );
      await api.post('/products', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      showToast('Cloud-Wardrobe Atelier garment published');
      setShowForm(false);
      load();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to publish', 'error');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this garment?')) return;
    await api.delete(`/products/${id}`);
    showToast('Product deleted');
    load();
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 className="font-serif text-2xl font-medium text-forest">
            All Marketplace & Atelier Garments ({products.length})
          </h2>
          <button onClick={() => setShowForm(!showForm)} className="btn-primary !py-2 !px-4 !text-xs">
            <Plus className="h-3.5 w-3.5" /> Add Website-Owned Product
          </button>
        </div>

        {showForm && (
          <form onSubmit={handleCreate} className="card-editorial p-6 space-y-4">
            <h3 className="font-serif text-xl text-forest">New Cloud-Wardrobe Atelier Product</h3>
            <div className="grid gap-3 sm:grid-cols-2">
              <input
                required
                placeholder="Garment Title"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="input-editorial"
              />
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="input-editorial"
              >
                {categories.map((c) => (
                  <option key={c._id} value={c._id}>{c.name}</option>
                ))}
              </select>
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              <input
                type="number"
                required
                placeholder="Daily Rent (₹)"
                value={form.dailyRent}
                onChange={(e) => setForm({ ...form, dailyRent: e.target.value })}
                className="input-editorial"
              />
              <input
                type="number"
                required
                placeholder="Security Deposit (₹)"
                value={form.securityDeposit}
                onChange={(e) => setForm({ ...form, securityDeposit: e.target.value })}
                className="input-editorial"
              />
              <input
                placeholder="City"
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
                className="input-editorial"
              />
            </div>
            <textarea
              required
              rows={2}
              placeholder="Description"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="input-editorial"
            />
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-forest/25 bg-ivory-warm/50 p-3 text-xs text-forest">
                <Upload className="h-4 w-4" />
                <span>{files.length ? `${files.length} file(s)` : 'Upload Images'}</span>
                <input type="file" multiple accept="image/*" className="hidden" onChange={(e) => setFiles(Array.from(e.target.files || []))} />
              </label>
              <input
                placeholder="Or paste Image URL(s)"
                value={form.imageUrlInput}
                onChange={(e) => setForm({ ...form, imageUrlInput: e.target.value })}
                className="input-editorial"
              />
            </div>
            <button type="submit" className="btn-primary !py-2.5 !text-xs">
              Publish Atelier Garment
            </button>
          </form>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          {products.map((p) => (
            <div key={p._id} className="card-editorial p-4 flex gap-4 items-center">
              <img src={getImageUrl(p.images?.[0]?.url)} alt={p.title} className="h-24 w-20 rounded-xl object-cover" />
              <div className="flex-1 min-w-0">
                <span className="text-[10px] uppercase tracking-wider text-champagne-dark">
                  {p.ownerType === 'platform' ? 'Cloud-Wardrobe Atelier' : p.shop?.shopName}
                </span>
                <h3 className="font-serif text-lg text-forest truncate">{p.title}</h3>
                <p className="text-xs text-forest/70">
                  {formatCurrency(p.dailyRent)}/day • Deposit {formatCurrency(p.securityDeposit)}
                </p>
              </div>
              <button onClick={() => handleDelete(p._id)} className="text-forest/40 hover:text-rose-700">
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </AdminLayout>
  );
}
