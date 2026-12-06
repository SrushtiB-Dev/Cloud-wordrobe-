import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { MapPin, Star, ExternalLink, ShieldCheck } from 'lucide-react';
import api from '../../services/api';
import ProductCard from '../../components/ProductCard';
import { formatDate } from '../../utils/formatters';

export default function ShopDetails() {
  const { id } = useParams();
  const [shop, setShop] = useState(null);
  const [products, setProducts] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get(`/shops/public/${id}`)
      .then((res) => {
        setShop(res.data.shop);
        setProducts(res.data.products || []);
        setReviews(res.data.reviews || []);
      })
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-forest border-t-transparent" />
      </div>
    );
  }

  if (!shop) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-20 text-center">
        <h2 className="font-serif text-3xl text-forest">Boutique not found</h2>
      </div>
    );
  }

  const lng = shop.location?.coordinates?.[0];
  const lat = shop.location?.coordinates?.[1];
  const osmEmbedUrl =
    lat && lng
      ? `https://www.openstreetmap.org/export/embed.html?bbox=${lng - 0.015}%2C${lat - 0.015}%2C${lng + 0.015}%2C${lat + 0.015}&layer=mapnik&marker=${lat}%2C${lng}`
      : null;

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      {/* Banner */}
      <div className="card-editorial overflow-hidden mb-10">
        <div className="grid lg:grid-cols-[1.3fr_1fr]">
          <div className="p-8 sm:p-10 space-y-4">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-800 border border-emerald-200">
              <ShieldCheck className="h-3.5 w-3.5" /> Cloud-Wardrobe Verified Boutique
            </div>
            <h1 className="font-serif text-3xl font-medium text-forest sm:text-4xl">
              {shop.shopName}
            </h1>
            <p className="text-sm leading-relaxed text-forest/75">{shop.description}</p>
            <div className="flex flex-wrap items-center gap-4 pt-2 text-sm text-forest/75">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-4 w-4 text-champagne-dark" />
                {shop.address}, {shop.city} — {shop.postalCode}
              </span>
              {shop.ratingCount > 0 && (
                <span className="inline-flex items-center gap-1 font-medium text-forest">
                  <Star className="h-4 w-4 fill-champagne text-champagne" />
                  {shop.ratingAverage} ({shop.ratingCount} reviews)
                </span>
              )}
            </div>
            {lat && lng && (
              <a
                href={`https://www.openstreetmap.org/?mlat=${lat}&mlon=${lng}#map=16/${lat}/${lng}`}
                target="_blank"
                rel="noreferrer"
                className="btn-secondary !py-2 !px-4 !text-xs mt-2"
              >
                <ExternalLink className="h-3.5 w-3.5" /> Open Directions on OpenStreetMap
              </a>
            )}
          </div>

          <div className="min-h-[260px] bg-ivory-warm">
            {osmEmbedUrl ? (
              <iframe
                title="Boutique Location Map"
                src={osmEmbedUrl}
                className="h-full w-full min-h-[260px] border-0"
              />
            ) : (
              <img
                src={shop.bannerImage}
                alt={shop.shopName}
                className="h-full w-full object-cover"
              />
            )}
          </div>
        </div>
      </div>

      {/* Products */}
      <h2 className="mb-6 font-serif text-2xl font-medium text-forest">
        Collection by {shop.shopName} ({products.length})
      </h2>
      {products.length === 0 ? (
        <p className="text-sm text-forest/65">No garments listed yet.</p>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {products.map((p) => (
            <ProductCard key={p._id} product={p} />
          ))}
        </div>
      )}

      {/* Shop Reviews */}
      {reviews.length > 0 && (
        <section className="mt-14 border-t border-forest/10 pt-10">
          <h3 className="font-serif text-2xl font-medium text-forest mb-5">Boutique Reviews</h3>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {reviews.map((rev) => (
              <div key={rev._id} className="card-editorial p-5">
                <div className="flex justify-between">
                  <span className="font-medium text-forest">{rev.customer?.fullName}</span>
                  <span className="text-xs font-semibold text-champagne-dark">★ {rev.rating}/5</span>
                </div>
                <p className="mt-2 text-sm text-forest/75">{rev.comment}</p>
                <p className="mt-2 text-[11px] text-forest/50">{formatDate(rev.createdAt)}</p>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
