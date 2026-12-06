import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import api from '../../services/api';

export default function Categories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/categories')
      .then((res) => setCategories(res.data.categories || []))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-10 border-b border-forest/10 pb-6">
        <p className="text-xs uppercase tracking-[0.22em] text-champagne-dark">Collections</p>
        <h1 className="mt-1 font-serif text-4xl font-medium text-forest">Curated Categories</h1>
        <p className="mt-2 max-w-2xl text-sm text-forest/70">
          Explore garments organized by silhouette and celebration—from hand-embroidered bridal
          lehengas to black-tie evening wear.
        </p>
      </div>

      {loading ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-72 animate-pulse rounded-2xl bg-ivory-deep/60" />
          ))}
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((cat) => (
            <Link
              key={cat._id}
              to={`/shop?category=${cat._id}`}
              className="group relative overflow-hidden rounded-2xl border border-forest/10 bg-forest shadow-card"
            >
              <div className="aspect-[4/3] overflow-hidden">
                <img
                  src={
                    cat.image ||
                    'https://images.unsplash.com/photo-1558769132-cb1aea458c5e?auto=format&fit=crop&w=800&q=80'
                  }
                  alt={cat.name}
                  className="h-full w-full object-cover opacity-85 transition-transform duration-700 group-hover:scale-105"
                />
              </div>
              <div className="p-6 text-ivory">
                <span className="text-[10px] uppercase tracking-[0.22em] text-champagne-light">
                  {cat.occasionTag}
                </span>
                <h2 className="mt-1 font-serif text-2xl font-medium">{cat.name}</h2>
                <p className="mt-2 text-sm text-ivory/75 line-clamp-2">{cat.description}</p>
                <span className="mt-4 inline-flex items-center gap-1.5 text-xs uppercase tracking-wider text-champagne-light">
                  Explore Edit <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
