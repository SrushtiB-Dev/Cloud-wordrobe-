import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Heart, Star, MapPin, Sparkles } from 'lucide-react';
import { formatCurrency, getImageUrl } from '../utils/formatters';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export default function ProductCard({ product }) {
  const { user } = useAuth();
  const { toggleWishlist, isInWishlist } = useCart();
  const navigate = useNavigate();
  const location = useLocation();
  const wishlisted = isInWishlist(product._id);

  const primaryImg = getImageUrl(product.images?.[0]?.url);
  const secondaryImg = product.images?.[1]?.url ? getImageUrl(product.images[1].url) : null;
  const availableSizes = Array.from(new Set((product.variants || []).map((v) => v.size))).slice(0, 4);

  const handleWishlist = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      navigate('/login', {
        state: {
          from: { pathname: `/products/${product._id}`, search: location.search },
          reason: 'Sign in to save garments to your Wishlist.',
        },
      });
      return;
    }
    await toggleWishlist(product._id);
  };

  return (
    <Link
      to={`/products/${product._id}`}
      className="group block overflow-hidden rounded-2xl border border-forest/10 bg-white/90 transition-all duration-500 hover:-translate-y-1.5 hover:border-champagne/50 hover:shadow-editorial"
    >
      <div className="relative aspect-[3/4] overflow-hidden bg-ivory-warm">
        <img
          src={primaryImg}
          alt={product.title}
          className={`h-full w-full object-cover transition-all duration-700 ${
            secondaryImg ? 'group-hover:opacity-0 group-hover:scale-105' : 'group-hover:scale-105'
          }`}
          loading="lazy"
        />
        {secondaryImg && (
          <img
            src={secondaryImg}
            alt={`${product.title} alternate view`}
            className="absolute inset-0 h-full w-full object-cover opacity-0 transition-all duration-700 group-hover:opacity-100 group-hover:scale-105"
            loading="lazy"
          />
        )}

        <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-forest-dark/40 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          <span className="rounded-full bg-ivory/95 px-3 py-1 text-[10px] font-medium uppercase tracking-[0.16em] text-forest shadow-sm backdrop-blur-sm">
            {product.occasion}
          </span>
          {product.ownerType === 'platform' && (
            <span className="inline-flex items-center gap-1 rounded-full bg-forest/95 px-3 py-1 text-[10px] font-medium uppercase tracking-[0.14em] text-champagne-light shadow-sm backdrop-blur-sm">
              <Sparkles className="h-2.5 w-2.5" /> Atelier
            </span>
          )}
        </div>

        {(!user || user.role === 'customer') && (
          <button
            onClick={handleWishlist}
            className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-ivory/95 text-forest shadow-sm backdrop-blur-sm transition duration-200 hover:scale-110"
            aria-label="Toggle Wishlist"
            title={user ? 'Save to Wishlist' : 'Sign in to save to Wishlist'}
          >
            <Heart className={`h-4 w-4 transition ${wishlisted ? 'fill-rose-600 text-rose-600' : ''}`} />
          </button>
        )}

        {availableSizes.length > 0 && (
          <div className="absolute bottom-3 left-3 flex flex-wrap gap-1 opacity-0 transition-all duration-300 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0">
            {availableSizes.map((sz) => (
              <span
                key={sz}
                className="rounded-md bg-ivory/95 px-2 py-0.5 text-[10px] font-semibold text-forest backdrop-blur-sm"
              >
                {sz}
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="p-4 sm:p-5">
        <div className="mb-1 flex items-center justify-between text-[11px] uppercase tracking-[0.14em] text-forest/60">
          <span className="truncate">{product.shop?.shopName || product.brandOrDesigner}</span>
          {product.ratingCount > 0 && (
            <span className="inline-flex items-center gap-1 font-semibold text-forest">
              <Star className="h-3 w-3 fill-champagne text-champagne" />
              {product.ratingAverage}
            </span>
          )}
        </div>

        <h3 className="font-serif text-lg font-medium text-forest line-clamp-1 transition-colors group-hover:text-champagne-dark">
          {product.title}
        </h3>

        <div className="mt-3.5 flex items-center justify-between border-t border-forest/10 pt-3">
          <div>
            <span className="text-base font-semibold text-forest">
              {formatCurrency(product.dailyRent)}
            </span>
            <span className="text-xs text-forest/55"> / day</span>
          </div>
          <span className="rounded-full bg-ivory-warm px-2.5 py-0.5 text-[11px] font-medium text-forest/75">
            Deposit {formatCurrency(product.securityDeposit)}
          </span>
        </div>

        {product.city && (
          <div className="mt-2.5 flex items-center gap-1 text-[11px] text-forest/55">
            <MapPin className="h-3 w-3 text-champagne-dark" />
            <span>{product.city}</span>
          </div>
        )}
      </div>
    </Link>
  );
}
