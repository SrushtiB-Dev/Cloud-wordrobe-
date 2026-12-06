import { useEffect, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { Plus, Trash2, Upload, X, ArrowLeft } from 'lucide-react';
import ShopkeeperLayout from './ShopkeeperLayout';
import api from '../../services/api';
import { useCart } from '../../context/CartContext';
import { getImageUrl } from '../../utils/formatters';

export default function EditProduct() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { showToast } = useCart();

  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const [form, setForm] = useState({
    title: '',
    description: '',
    brandOrDesigner: '',
    occasion: 'Wedding',
    category: '',
    dailyRent: '',
    securityDeposit: '',
    retailValue: '',
    fabricCare: '',
    isAvailable: true,
    imageUrlInput: '',
  });
  const [existingImages, setExistingImages] = useState([]);
  const [newFiles, setNewFiles] = useState([]);
  const [variants, setVariants] = useState([]);
  const [removedVariantIds, setRemovedVariantIds] = useState([]);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const [catRes, prodRes] = await Promise.all([
          api.get('/categories'),
          api.get(`/products/${id}`),
        ]);
        setCategories(catRes.data.categories || []);
        const p = prodRes.data.product;
        setForm({
          title: p.title || '',
          description: p.description || '',
          brandOrDesigner: p.brandOrDesigner || '',
          occasion: p.occasion || 'Wedding',
          category: p.category?._id || p.category || '',
          dailyRent: p.dailyRent ?? '',
          securityDeposit: p.securityDeposit ?? '',
          retailValue: p.retailValue ?? '',
          fabricCare: p.fabricCare || '',
          isAvailable: p.isAvailable ?? true,
          imageUrlInput: '',
        });
        setExistingImages(p.images || []);
        setVariants(
          (prodRes.data.variants || []).map((v) => ({
            _id: v._id,
            size: v.size,
            color: v.color,
            colorHex: v.colorHex || '#1B3B2B',
            totalStock: v.totalStock,
            isActive: v.isActive ?? true,
          }))
        );
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load garment details');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id]);

  const removeExistingImage = (idx) => {
    setExistingImages((prev) => prev.filter((_, i) => i !== idx));
  };

  const addVariantRow = () => {
    setVariants([...variants, { size: 'M', color: 'Champagne', colorHex: '#D4AF37', totalStock: 1 }]);
  };

  const updateVariant = (idx, field, val) => {
    const copy = [...variants];
    copy[idx][field] = val;
    setVariants(copy);
  };

  const removeVariantRow = (idx) => {
    if (variants.length <= 1) {
      showToast('At least one variant is required', 'error');
      return;
    }
    const target = variants[idx];
    if (target._id) {
      setRemovedVariantIds((prev) => [...prev, target._id]);
    }
    setVariants(variants.filter((_, i) => i !== idx));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const urlList = form.imageUrlInput
      ? form.imageUrlInput
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean)
      : [];

    if (existingImages.length === 0 && newFiles.length === 0 && urlList.length === 0) {
      setError('Please keep or upload at least one product image.');
      return;
    }

    if (Number(form.dailyRent) < 1) {
      setError('Daily rent must be at least ₹1.');
      return;
    }
    if (Number(form.securityDeposit) < 0) {
      setError('Security deposit cannot be negative.');
      return;
    }

    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.append('title', form.title);
      fd.append('description', form.description);
      fd.append('brandOrDesigner', form.brandOrDesigner);
      fd.append('occasion', form.occasion);
      fd.append('category', form.category);
      fd.append('dailyRent', form.dailyRent);
      fd.append('securityDeposit', form.securityDeposit);
      fd.append('retailValue', form.retailValue || 0);
      fd.append('fabricCare', form.fabricCare);
      fd.append('isAvailable', form.isAvailable);
      fd.append('existingImages', JSON.stringify(existingImages));
      if (urlList.length > 0) {
        fd.append('imageUrls', JSON.stringify(urlList));
      }
      newFiles.forEach((f) => fd.append('images', f));
      fd.append('variants', JSON.stringify(variants));
      if (removedVariantIds.length > 0) {
        fd.append('removedVariantIds', JSON.stringify(removedVariantIds));
      }

      await api.put(`/products/${id}`, fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      showToast('Garment updated successfully');
      navigate('/shopkeeper/products');
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to update garment';
      setError(msg);
      showToast(msg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <ShopkeeperLayout>
        <div className="h-64 animate-pulse rounded-2xl bg-ivory-deep/50" />
      </ShopkeeperLayout>
    );
  }

  return (
    <ShopkeeperLayout>
      <form onSubmit={handleSubmit} className="card-editorial p-6 sm:p-8 space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="font-serif text-2xl font-medium text-forest">Edit Garment</h2>
          <Link to="/shopkeeper/products" className="btn-secondary !py-2 !px-4 !text-xs">
            <ArrowLeft className="h-3.5 w-3.5" /> Back
          </Link>
        </div>

        {error && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
            {error}
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs uppercase tracking-wider text-forest/70">Garment Title</label>
            <input
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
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

        <div className="flex items-center gap-2">
          <input
            id="isAvailable"
            type="checkbox"
            checked={form.isAvailable}
            onChange={(e) => setForm({ ...form, isAvailable: e.target.checked })}
            className="h-4 w-4 accent-forest"
          />
          <label htmlFor="isAvailable" className="text-sm text-forest">
            Garment is available for booking
          </label>
        </div>

        {/* Existing Images + New Uploads */}
        <div className="space-y-3">
          <label className="block text-xs uppercase tracking-wider text-forest/70">
            Current Images ({existingImages.length})
          </label>
          {existingImages.length > 0 && (
            <div className="flex flex-wrap gap-3">
              {existingImages.map((img, idx) => (
                <div key={idx} className="relative h-24 w-20 overflow-hidden rounded-xl border border-forest/15">
                  <img src={getImageUrl(img.url)} alt="" className="h-full w-full object-cover" />
                  <button
                    type="button"
                    onClick={() => removeExistingImage(idx)}
                    className="absolute right-1 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-rose-700 text-white hover:bg-rose-800"
                    title="Remove image"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              ))}
            </div>
          )}

          <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-forest/25 bg-ivory-warm/50 p-4 text-sm text-forest/75">
            <Upload className="h-4 w-4 text-champagne-dark" />
            <span>{newFiles.length > 0 ? `${newFiles.length} new image(s) selected` : 'Upload additional photos'}</span>
            <input
              type="file"
              multiple
              accept="image/*"
              className="hidden"
              onChange={(e) => setNewFiles(Array.from(e.target.files || []))}
            />
          </label>

          <input
            placeholder="Additional image URLs (comma-separated)"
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
            <div key={v._id || idx} className="grid gap-3 sm:grid-cols-4 items-center">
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
                min={0}
                placeholder="Stock"
                value={v.totalStock}
                onChange={(e) => updateVariant(idx, 'totalStock', Number(e.target.value))}
                className="input-editorial !py-2"
              />
              <button
                type="button"
                onClick={() => removeVariantRow(idx)}
                className="text-xs text-rose-700 hover:underline flex items-center gap-1"
              >
                <Trash2 className="h-3.5 w-3.5" /> Remove
              </button>
            </div>
          ))}
        </div>

        <button type="submit" disabled={submitting} className="btn-primary">
          {submitting ? 'Saving Changes...' : 'Save Changes'}
        </button>
      </form>
    </ShopkeeperLayout>
  );
}
