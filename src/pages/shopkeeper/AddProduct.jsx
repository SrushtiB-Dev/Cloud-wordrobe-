import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Trash2, Upload, AlertTriangle } from 'lucide-react';
import ShopkeeperLayout from './ShopkeeperLayout';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';

export default function AddProduct() {
  const { shop } = useAuth();
  const { showToast } = useCart();
  const navigate = useNavigate();

  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState({
    title: '',
    description: '',
    brandOrDesigner: '',
    occasion: 'Wedding',
    category: '',
    dailyRent: '',
    securityDeposit: '',
    retailValue: '',
    fabricCare: 'Dry clean only. Handled by Boutique.',
    imageUrlInput: '',
  });
  const [files, setFiles] = useState([]);
  const [variants, setVariants] = useState([
    { size: 'M', color: 'Emerald Green', colorHex: '#1B3B2B', totalStock: 2 },
  ]);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    api.get('/categories').then((res) => {
      const cats = res.data.categories || [];
      setCategories(cats);
      if (cats[0]) setForm((prev) => ({ ...prev, category: cats[0]._id }));
    });
  }, []);

  if (shop && shop.verificationStatus !== 'approved') {
    return (
      <ShopkeeperLayout>
        <div className="card-editorial p-8 text-center space-y-3">
          <AlertTriangle className="mx-auto h-10 w-10 text-amber-600" />
          <h2 className="font-serif text-2xl text-forest">Shop Verification Required</h2>
          <p className="text-sm text-forest/70">
            Your shop status is currently <strong>{shop.verificationStatus}</strong>. You cannot
            list garments until approved by a Cloud-Wardrobe Admin.
          </p>
        </div>
      </ShopkeeperLayout>
    );
  }

  const addVariantRow = () => {
    setVariants([...variants, { size: 'L', color: 'Champagne', colorHex: '#D4AF37', totalStock: 1 }]);
  };

  const updateVariant = (idx, field, val) => {
    const copy = [...variants];
    copy[idx][field] = val;
    setVariants(copy);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => {
        if (k !== 'imageUrlInput' && v) fd.append(k, v);
      });
      if (form.imageUrlInput) {
        fd.append('imageUrls', JSON.stringify(form.imageUrlInput.split(',').map((s) => s.trim()).filter(Boolean)));
      }
      files.forEach((f) => fd.append('images', f));
      fd.append('variants', JSON.stringify(variants));

      await api.post('/products', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      showToast('Garment listed successfully!');
      navigate('/shopkeeper/products');
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to list garment', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ShopkeeperLayout>
      <form onSubmit={handleSubmit} className="card-editorial p-6 sm:p-8 space-y-6">
        <h2 className="font-serif text-2xl font-medium text-forest">List New Couture Garment</h2>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs uppercase tracking-wider text-forest/70">Garment Title</label>
            <input
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="e.g. Royal Ivory Zardozi Sherwani"
              className="input-editorial"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs uppercase tracking-wider text-forest/70">Category</label>
            <select
              required
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="input-editorial"
            >
              {categories.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs uppercase tracking-wider text-forest/70">Occasion</label>
            <select
              value={form.occasion}
              onChange={(e) => setForm({ ...form, occasion: e.target.value })}
              className="input-editorial"
            >
              {['Wedding', 'Party', 'Festival', 'Reception', 'Sangeet', 'Gala', 'Cocktail', 'Other'].map((o) => (
                <option key={o} value={o}>{o}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs uppercase tracking-wider text-forest/70">Daily Rent (₹)</label>
            <input
              type="number"
              required
              min={1}
              value={form.dailyRent}
              onChange={(e) => setForm({ ...form, dailyRent: e.target.value })}
              className="input-editorial"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs uppercase tracking-wider text-forest/70">Security Deposit (₹)</label>
            <input
              type="number"
              required
              min={0}
              value={form.securityDeposit}
              onChange={(e) => setForm({ ...form, securityDeposit: e.target.value })}
              className="input-editorial"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs uppercase tracking-wider text-forest/70">Description</label>
          <textarea
            required
            rows={3}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="input-editorial"
          />
        </div>

        {/* Images */}
        <div className="space-y-3">
          <label className="block text-xs uppercase tracking-wider text-forest/70">
            Product Images (Upload files or paste comma-separated URLs)
          </label>
          <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-forest/25 bg-ivory-warm/50 p-4 text-sm text-forest/75">
            <Upload className="h-4 w-4 text-champagne-dark" />
            <span>{files.length > 0 ? `${files.length} image(s) selected` : 'Upload product photos (max 6)'}</span>
            <input
              type="file"
              multiple
              accept="image/*"
              className="hidden"
              onChange={(e) => setFiles(Array.from(e.target.files || []))}
            />
          </label>
          <input
            placeholder="Optional image URLs (comma-separated)"
            value={form.imageUrlInput}
            onChange={(e) => setForm({ ...form, imageUrlInput: e.target.value })}
            className="input-editorial"
          />
        </div>

        {/* Variants */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <label className="text-xs uppercase tracking-wider text-forest/70">Size, Color & Stock Variants</label>
            <button type="button" onClick={addVariantRow} className="btn-secondary !py-1.5 !px-3 !text-xs">
              <Plus className="h-3.5 w-3.5" /> Add Variant
            </button>
          </div>
          {variants.map((v, idx) => (
            <div key={idx} className="grid gap-3 sm:grid-cols-4 items-center">
              <select
                value={v.size}
                onChange={(e) => updateVariant(idx, 'size', e.target.value)}
                className="input-editorial !py-2"
              >
                {['XS', 'S', 'M', 'L', 'XL', 'XXL', 'Free Size', 'Custom'].map((sz) => (
                  <option key={sz} value={sz}>{sz}</option>
                ))}
              </select>
              <input
                placeholder="Color"
                value={v.color}
                onChange={(e) => updateVariant(idx, 'color', e.target.value)}
                className="input-editorial !py-2"
              />
              <input
                type="number"
                min={1}
                placeholder="Stock"
                value={v.totalStock}
                onChange={(e) => updateVariant(idx, 'totalStock', Number(e.target.value))}
                className="input-editorial !py-2"
              />
              <button
                type="button"
                onClick={() => variants.length > 1 && setVariants(variants.filter((_, i) => i !== idx))}
                className="text-xs text-rose-700 hover:underline flex items-center gap-1"
              >
                <Trash2 className="h-3.5 w-3.5" /> Remove
              </button>
            </div>
          ))}
        </div>

        <button type="submit" disabled={submitting} className="btn-primary">
          {submitting ? 'Publishing...' : 'Publish Garment'}
        </button>
      </form>
    </ShopkeeperLayout>
  );
}
