import { useEffect, useState } from 'react';
import { Trash2 } from 'lucide-react';
import AdminLayout from './AdminLayout';
import api from '../../services/api';
import { useCart } from '../../context/CartContext';

export default function AdminCategories() {
  const { showToast } = useCart();
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState({ name: '', occasionTag: 'Wedding', description: '', image: '' });

  const load = () => {
    api.get('/categories?includeInactive=true').then((res) => setCategories(res.data.categories || []));
  };

  useEffect(() => {
    load();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await api.post('/categories', form);
      showToast('Category created');
      setForm({ name: '', occasionTag: 'Wedding', description: '', image: '' });
      load();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to create category', 'error');
    }
  };

  const handleDelete = async (id) => {
    await api.delete(`/categories/${id}`);
    showToast('Category deleted');
    load();
  };

  return (
    <AdminLayout>
      <div className="space-y-8">
        <form onSubmit={handleCreate} className="card-editorial p-6 space-y-4">
          <h2 className="font-serif text-xl text-forest">Add Category</h2>
          <div className="grid gap-3 sm:grid-cols-3">
            <input
              required
              placeholder="Category Name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="input-editorial"
            />
            <input
              placeholder="Occasion Tag (e.g. Wedding)"
              value={form.occasionTag}
              onChange={(e) => setForm({ ...form, occasionTag: e.target.value })}
              className="input-editorial"
            />
            <input
              placeholder="Cover Image URL"
              value={form.image}
              onChange={(e) => setForm({ ...form, image: e.target.value })}
              className="input-editorial"
            />
          </div>
          <input
            placeholder="Description"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="input-editorial"
          />
          <button type="submit" className="btn-primary !py-2.5 !text-xs">
            Create Category
          </button>
        </form>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((cat) => (
            <div key={cat._id} className="card-editorial p-5 flex justify-between items-start">
              <div>
                <p className="text-[11px] uppercase tracking-wider text-champagne-dark">{cat.occasionTag}</p>
                <h3 className="font-serif text-lg text-forest">{cat.name}</h3>
                <p className="mt-1 text-xs text-forest/65">{cat.description}</p>
              </div>
              <button onClick={() => handleDelete(cat._id)} className="text-forest/40 hover:text-rose-700">
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </AdminLayout>
  );
}
