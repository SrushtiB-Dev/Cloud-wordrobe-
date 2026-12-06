import { useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import AdminLayout from './AdminLayout';
import api from '../../services/api';
import { useCart } from '../../context/CartContext';

export default function AdminCommission() {
  const { showToast } = useCart();
  const [defaultRatePercent, setDefaultRatePercent] = useState(15);
  const [deliveryFeeFlat, setDeliveryFeeFlat] = useState(100);
  const [categories, setCategories] = useState([]);
  const [categoryOverrides, setCategoryOverrides] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    Promise.all([api.get('/admin/commission'), api.get('/categories?includeInactive=true')])
      .then(([commRes, catRes]) => {
        setCategories(catRes.data.categories || []);
        const comm = commRes.data.commission;
        if (comm) {
          setDefaultRatePercent(comm.defaultRatePercent);
          setDeliveryFeeFlat(comm.deliveryFeeFlat);
          setCategoryOverrides(
            (comm.categoryOverrides || []).map((ov) => ({
              category: ov.category?._id || ov.category || '',
              ratePercent: ov.ratePercent ?? 15,
            }))
          );
        }
      })
      .finally(() => setLoading(false));
  }, []);

  const addOverride = () => {
    const used = new Set(categoryOverrides.map((o) => o.category));
    const available = categories.find((c) => !used.has(c._id));
    if (!available) {
      showToast('All categories already have overrides configured', 'error');
      return;
    }
    setCategoryOverrides([
      ...categoryOverrides,
      { category: available._id, ratePercent: defaultRatePercent },
    ]);
  };

  const updateOverride = (idx, field, val) => {
    const copy = [...categoryOverrides];
    copy[idx][field] = val;
    setCategoryOverrides(copy);
  };

  const removeOverride = (idx) => {
    setCategoryOverrides(categoryOverrides.filter((_, i) => i !== idx));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.put('/admin/commission', {
        defaultRatePercent,
        deliveryFeeFlat,
        categoryOverrides,
      });
      showToast('Platform commission & category overrides updated');
    } catch (err) {
      showToast(err.response?.data?.message || 'Update failed', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminLayout>
      {loading ? (
        <div className="h-64 animate-pulse rounded-2xl bg-ivory-deep/50" />
      ) : (
        <form onSubmit={handleSave} className="card-editorial max-w-2xl p-6 space-y-6">
          <h2 className="font-serif text-2xl font-medium text-forest">
            Platform Commission & Delivery Configuration
          </h2>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs uppercase tracking-wider text-forest/70">
                Default Shopkeeper Commission (%)
              </label>
              <input
                type="number"
                min={0}
                max={50}
                required
                value={defaultRatePercent}
                onChange={(e) => setDefaultRatePercent(Number(e.target.value))}
                className="input-editorial"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs uppercase tracking-wider text-forest/70">
                Flat Home Delivery Charge (₹)
              </label>
              <input
                type="number"
                min={0}
                required
                value={deliveryFeeFlat}
                onChange={(e) => setDeliveryFeeFlat(Number(e.target.value))}
                className="input-editorial"
              />
            </div>
          </div>

          <div className="border-t border-forest/10 pt-5 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-serif text-lg text-forest">Category-Specific Overrides</h3>
                <p className="text-xs text-forest/65">
                  Override the default commission rate for specific garment categories.
                </p>
              </div>
              <button
                type="button"
                onClick={addOverride}
                className="btn-secondary !py-1.5 !px-3.5 !text-xs"
              >
                <Plus className="h-3.5 w-3.5" /> Add Override
              </button>
            </div>

            {categoryOverrides.length === 0 ? (
              <p className="rounded-xl bg-ivory-warm/60 p-4 text-xs text-forest/65">
                No category overrides set. All shopkeeper rentals use the default {defaultRatePercent}% rate.
              </p>
            ) : (
              <div className="space-y-3">
                {categoryOverrides.map((ov, idx) => (
                  <div key={idx} className="grid gap-3 sm:grid-cols-[1fr_140px_auto] items-center">
                    <select
                      value={ov.category}
                      onChange={(e) => updateOverride(idx, 'category', e.target.value)}
                      className="input-editorial !py-2"
                    >
                      {categories.map((c) => (
                        <option key={c._id} value={c._id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                    <div className="relative">
                      <input
                        type="number"
                        min={0}
                        max={50}
                        required
                        value={ov.ratePercent}
                        onChange={(e) => updateOverride(idx, 'ratePercent', Number(e.target.value))}
                        className="input-editorial !py-2 !pr-7"
                      />
                      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-forest/60">
                        %
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeOverride(idx)}
                      className="inline-flex items-center gap-1 text-xs text-rose-700 hover:underline"
                    >
                      <Trash2 className="h-4 w-4" /> Remove
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <button type="submit" disabled={saving} className="btn-primary">
            {saving ? 'Saving...' : 'Save Configuration'}
          </button>
        </form>
      )}
    </AdminLayout>
  );
}
