import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, X, ChevronLeft, ChevronRight } from 'lucide-react';
import api from '../../services/api';
import ProductCard from '../../components/ProductCard';

export default function Shop() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [page, setPage] = useState(Number(searchParams.get('page')) || 1);

  const [filters, setFilters] = useState({
    search: searchParams.get('search') || '',
    category: searchParams.get('category') || '',
    occasion: searchParams.get('occasion') || '',
    size: searchParams.get('size') || '',
    color: searchParams.get('color') || '',
    city: searchParams.get('city') || '',
    minPrice: searchParams.get('minPrice') || '',
    maxPrice: searchParams.get('maxPrice') || '',
    sort: searchParams.get('sort') || 'newest',
  });

  useEffect(() => {
    api.get('/categories').then((res) => setCategories(res.data.categories || [])).catch(() => {});
  }, []);

  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        Object.entries(filters).forEach(([k, v]) => {
          if (v) params.set(k, v);
        });
        params.set('page', String(page));
        const { data } = await api.get(`/products?${params.toString()}`);
        setProducts(data.products || []);
        setPagination(data.pagination || { page: 1, pages: 1, total: 0 });
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, [filters, page]);

  const updateFilter = (key, value) => {
    setPage(1);
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const clearFilters = () => {
    setPage(1);
    setFilters({
      search: '',
      category: '',
      occasion: '',
      size: '',
      color: '',
      city: '',
      minPrice: '',
      maxPrice: '',
      sort: 'newest',
    });
    setSearchParams({});
  };

  const activeFilterEntries = Object.entries(filters).filter(
    ([k, v]) => v && k !== 'sort'
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 animate-fade-in">
      {/* Editorial Header */}
      <div className="mb-8 flex flex-col justify-between gap-4 border-b border-forest/10 pb-6 md:flex-row md:items-end">
        <div>
          <p className="eyebrow">The Wardrobe</p>
          <h1 className="mt-1 font-serif text-4xl font-medium text-forest">Curated Collection</h1>
          <p className="mt-1 text-sm text-forest/65">
            {pagination.total} ensemble{pagination.total === 1 ? '' : 's'} available for rent
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative w-full sm:w-72">
            <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-forest/45" />
            <input
              type="text"
              placeholder="Search lehenga, sherwani, designer..."
              value={filters.search}
              onChange={(e) => updateFilter('search', e.target.value)}
              className="input-editorial !pl-10"
            />
          </div>
          <select
            value={filters.sort}
            onChange={(e) => updateFilter('sort', e.target.value)}
            className="input-editorial !w-auto"
          >
            <option value="newest">Newest Arrivals</option>
            <option value="price_asc">Rent: Low to High</option>
            <option value="price_desc">Rent: High to Low</option>
            <option value="rating">Highest Rated</option>
          </select>
        </div>
      </div>

      {/* Category Quick-Pills */}
      {categories.length > 0 && (
        <div className="mb-6 flex gap-2 overflow-x-auto pb-2">
          <button
            type="button"
            onClick={() => updateFilter('category', '')}
            className={`shrink-0 rounded-full px-4 py-2 text-xs font-medium tracking-wide transition ${
              !filters.category
                ? 'bg-forest text-ivory shadow-sm'
                : 'border border-forest/15 bg-white text-forest/80 hover:border-forest'
            }`}
          >
            All Categories
          </button>
          {categories.map((c) => (
            <button
              key={c._id}
              type="button"
              onClick={() => updateFilter('category', filters.category === c._id ? '' : c._id)}
              className={`shrink-0 rounded-full px-4 py-2 text-xs font-medium tracking-wide transition ${
                filters.category === c._id
                  ? 'bg-forest text-ivory shadow-sm'
                  : 'border border-forest/15 bg-white text-forest/80 hover:border-forest'
              }`}
            >
              {c.name}
            </button>
          ))}
        </div>
      )}

      {/* Active Filter Chips */}
      {activeFilterEntries.length > 0 && (
        <div className="mb-6 flex flex-wrap items-center gap-2">
          <span className="text-xs text-forest/60">Active filters:</span>
          {activeFilterEntries.map(([k, v]) => {
            const label =
              k === 'category' ? categories.find((c) => c._id === v)?.name || 'Category' : v;
            return (
              <button
                key={k}
                onClick={() => updateFilter(k, '')}
                className="inline-flex items-center gap-1.5 rounded-full bg-ivory-warm border border-forest/15 px-3 py-1 text-xs text-forest hover:border-forest"
              >
                <span className="capitalize text-forest/60">{k}:</span> {label}
                <X className="h-3 w-3" />
              </button>
            );
          })}
          <button onClick={clearFilters} className="text-xs font-medium text-champagne-dark hover:underline ml-1">
            Clear all
          </button>
        </div>
      )}

      <div className="grid gap-8 lg:grid-cols-[260px_1fr]">
        {/* Filter Sidebar */}
        <aside className="card-editorial h-fit p-5 space-y-5 lg:sticky lg:top-28">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-2 font-serif text-base font-medium text-forest">
              <SlidersHorizontal className="h-4 w-4 text-champagne-dark" /> Refine
            </span>
            <button
              onClick={clearFilters}
              className="inline-flex items-center gap-1 text-xs text-forest/60 hover:text-forest"
            >
              <X className="h-3 w-3" /> Reset
            </button>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-forest/70">
              Occasion
            </label>
            <select
              value={filters.occasion}
              onChange={(e) => updateFilter('occasion', e.target.value)}
              className="input-editorial !py-2"
            >
              <option value="">All Occasions</option>
              {['Wedding', 'Party', 'Festival', 'Reception', 'Sangeet', 'Gala', 'Cocktail'].map((occ) => (
                <option key={occ} value={occ}>
                  {occ}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-forest/70">
              Size
            </label>
            <div className="flex flex-wrap gap-1.5">
              {['XS', 'S', 'M', 'L', 'XL', 'Free Size'].map((sz) => (
                <button
                  key={sz}
                  type="button"
                  onClick={() => updateFilter('size', filters.size === sz ? '' : sz)}
                  className={`rounded-lg border px-2.5 py-1 text-xs transition ${
                    filters.size === sz
                      ? 'border-forest bg-forest text-ivory'
                      : 'border-forest/15 bg-white text-forest hover:border-forest'
                  }`}
                >
                  {sz}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-forest/70">
              Color
            </label>
            <input
              type="text"
              placeholder="e.g. Emerald, Champagne"
              value={filters.color}
              onChange={(e) => updateFilter('color', e.target.value)}
              className="input-editorial !py-2"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-forest/70">
              City / Location
            </label>
            <input
              type="text"
              placeholder="e.g. Mumbai, Jaipur"
              value={filters.city}
              onChange={(e) => updateFilter('city', e.target.value)}
              className="input-editorial !py-2"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-forest/70">
              Daily Rent (₹)
            </label>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="number"
                placeholder="Min"
                value={filters.minPrice}
                onChange={(e) => updateFilter('minPrice', e.target.value)}
                className="input-editorial !py-2"
              />
              <input
                type="number"
                placeholder="Max"
                value={filters.maxPrice}
                onChange={(e) => updateFilter('maxPrice', e.target.value)}
                className="input-editorial !py-2"
              />
            </div>
          </div>
        </aside>

        {/* Product Grid */}
        <div className="space-y-8">
          {loading ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <div key={n} className="space-y-3">
                  <div className="aspect-[3/4] animate-pulse rounded-2xl bg-ivory-deep/60" />
                  <div className="h-4 w-2/3 animate-pulse rounded bg-ivory-deep/60" />
                  <div className="h-3 w-1/2 animate-pulse rounded bg-ivory-deep/60" />
                </div>
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="card-editorial p-14 text-center">
              <h3 className="font-serif text-2xl text-forest">No ensembles match your filters</h3>
              <p className="mt-2 text-sm text-forest/65">
                Try clearing some filters or searching another city.
              </p>
              <button onClick={clearFilters} className="btn-primary mt-6">
                Reset All Filters
              </button>
            </div>
          ) : (
            <>
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {products.map((product) => (
                  <ProductCard key={product._id} product={product} />
                ))}
              </div>

              {pagination.pages > 1 && (
                <div className="flex items-center justify-center gap-3 pt-4">
                  <button
                    disabled={page <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    className="btn-secondary !py-2 !px-4 !text-xs disabled:opacity-40"
                  >
                    <ChevronLeft className="h-4 w-4" /> Prev
                  </button>
                  <span className="text-xs text-forest/70">
                    Page {pagination.page} of {pagination.pages}
                  </span>
                  <button
                    disabled={page >= pagination.pages}
                    onClick={() => setPage((p) => Math.min(pagination.pages, p + 1))}
                    className="btn-secondary !py-2 !px-4 !text-xs disabled:opacity-40"
                  >
                    Next <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
