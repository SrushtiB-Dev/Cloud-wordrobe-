import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate, useLocation } from 'react-router-dom';
import {
  ShieldCheck,
  MapPin,
  Star,
  Heart,
  ShoppingBag,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  ArrowLeft,
} from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { formatCurrency, formatDate, getImageUrl } from '../../utils/formatters';

export default function ProductDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const { addToCart, toggleWishlist, isInWishlist, showToast } = useCart();

  const [product, setProduct] = useState(null);
  const [variants, setVariants] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [activeImage, setActiveImage] = useState(0);
  const [selectedVariant, setSelectedVariant] = useState(null);
  const [quantity, setQuantity] = useState(1);

  const todayStr = new Date().toISOString().split('T')[0];
  const threeDaysLater = new Date(Date.now() + 2 * 86400000).toISOString().split('T')[0];
  const [startDate, setStartDate] = useState(todayStr);
  const [endDate, setEndDate] = useState(threeDaysLater);

  const [availability, setAvailability] = useState(null);
  const [checkingAvail, setCheckingAvail] = useState(false);
  const [adding, setAdding] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadProduct = async () => {
      setLoading(true);
      try {
        const { data } = await api.get(`/products/${id}`);
        setProduct(data.product);
        setVariants(data.variants || []);
        setReviews(data.reviews || []);
        if (data.variants?.length > 0) {
          setSelectedVariant(data.variants[0]);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    loadProduct();
  }, [id]);

  const checkDates = async (variantObj = selectedVariant, qty = quantity, s = startDate, e = endDate) => {
    if (!variantObj || !s || !e) return;
    setCheckingAvail(true);
    try {
      const { data } = await api.post('/products/check-availability', {
        variantId: variantObj._id,
        quantity: qty,
        startDate: s,
        endDate: e,
      });
      setAvailability(data.availability);
    } catch (err) {
      setAvailability({ isAvailable: false, error: err.response?.data?.message || 'Invalid dates' });
    } finally {
      setCheckingAvail(false);
    }
  };

  useEffect(() => {
    if (selectedVariant) {
      checkDates(selectedVariant, quantity, startDate, endDate);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedVariant, quantity, startDate, endDate]);

  const handleAddToCart = async () => {
    if (!user) {
      navigate('/login', {
        state: {
          from: location,
          reason: 'Sign in to reserve this garment and add it to your rental bag.',
        },
      });
      return;
    }
    if (user.role !== 'customer') {
      showToast('Please sign in with a customer account to rent', 'error');
      return;
    }
    if (!selectedVariant || !availability?.isAvailable) return;

    setAdding(true);
    try {
      await addToCart({
        productId: product._id,
        variantId: selectedVariant._id,
        quantity,
        startDate,
        endDate,
      });
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to add to bag', 'error');
    } finally {
      setAdding(false);
    }
  };

  const handleWishlistClick = async () => {
    if (!user) {
      navigate('/login', {
        state: {
          from: location,
          reason: 'Sign in to save garments to your Wishlist.',
        },
      });
      return;
    }
    await toggleWishlist(product._id);
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-2">
          <div className="aspect-[3/4] animate-pulse rounded-3xl bg-ivory-deep/60" />
          <div className="space-y-4">
            <div className="h-8 w-2/3 animate-pulse rounded bg-ivory-deep/60" />
            <div className="h-24 animate-pulse rounded-2xl bg-ivory-deep/60" />
            <div className="h-48 animate-pulse rounded-2xl bg-ivory-deep/60" />
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-20 text-center">
        <h2 className="font-serif text-3xl text-forest">Garment not found</h2>
        <Link to="/shop" className="btn-primary mt-6">
          Return to Collection
        </Link>
      </div>
    );
  }

  const rentalDays = availability?.rentalDays || 1;
  const rentalCharges = product.dailyRent * rentalDays * quantity;
  const depositTotal = product.securityDeposit * quantity;
  const wishlisted = isInWishlist(product._id);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 animate-fade-in">
      <Link
        to="/shop"
        className="mb-6 inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.18em] text-forest/65 hover:text-forest transition"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> Back to Collection
      </Link>

      <div className="grid gap-10 lg:grid-cols-[1.08fr_1fr]">
        {/* Large Editorial Image Gallery */}
        <div className="space-y-4 lg:sticky lg:top-28 lg:h-fit">
          <div className="group aspect-[3/4] overflow-hidden rounded-3xl border border-forest/10 bg-ivory-warm shadow-editorial">
            <img
              src={getImageUrl(product.images?.[activeImage]?.url)}
              alt={product.title}
              className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
          </div>
          {product.images?.length > 1 && (
            <div className="flex gap-3 overflow-x-auto pb-2">
              {product.images.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveImage(idx)}
                  className={`h-24 w-20 shrink-0 overflow-hidden rounded-xl border-2 transition ${
                    activeImage === idx
                      ? 'border-champagne shadow-sm'
                      : 'border-transparent opacity-65 hover:opacity-100'
                  }`}
                >
                  <img src={getImageUrl(img.url)} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Product Info & Booking Calculator */}
        <div className="space-y-6">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs uppercase tracking-[0.2em] text-champagne-dark">
              <span>{product.category?.name}</span>
              <span>•</span>
              <span>{product.occasion}</span>
              {product.ownerType === 'platform' && (
                <span className="inline-flex items-center gap-1 rounded-full bg-forest px-2.5 py-0.5 text-[10px] text-champagne-light">
                  <Sparkles className="h-3 w-3" /> Cloud-Wardrobe Atelier
                </span>
              )}
            </div>
            <h1 className="mt-2 font-serif text-3xl font-medium text-forest sm:text-4xl">
              {product.title}
            </h1>
            <div className="mt-2.5 flex flex-wrap items-center gap-4 text-sm text-forest/75">
              {product.shop ? (
                <Link
                  to={`/shops/${product.shop._id}`}
                  className="inline-flex items-center gap-1.5 font-medium text-forest underline decoration-champagne underline-offset-4 hover:text-champagne-dark"
                >
                  <MapPin className="h-4 w-4 text-champagne-dark" />
                  {product.shop.shopName} ({product.shop.city})
                </Link>
              ) : (
                <span>Curated by {product.brandOrDesigner}</span>
              )}
              {product.ratingCount > 0 && (
                <span className="inline-flex items-center gap-1 font-medium text-forest">
                  <Star className="h-4 w-4 fill-champagne text-champagne" />
                  {product.ratingAverage} ({product.ratingCount} reviews)
                </span>
              )}
            </div>
          </div>

          {/* Pricing Banner */}
          <div className="card-editorial grid grid-cols-2 gap-4 p-5 bg-ivory-warm/80">
            <div>
              <p className="text-[11px] uppercase tracking-wider text-forest/60">Daily Rental</p>
              <p className="mt-0.5 font-serif text-3xl font-semibold text-forest">
                {formatCurrency(product.dailyRent)}
                <span className="font-sans text-xs font-normal text-forest/60"> / day</span>
              </p>
            </div>
            <div className="border-l border-forest/10 pl-4">
              <p className="text-[11px] uppercase tracking-wider text-forest/60">Refundable Deposit</p>
              <p className="mt-0.5 font-serif text-3xl font-semibold text-forest">
                {formatCurrency(product.securityDeposit)}
                <span className="font-sans text-xs font-normal text-forest/60"> / unit</span>
              </p>
            </div>
          </div>

          <p className="text-sm leading-relaxed text-forest/80">{product.description}</p>

          {/* Variants */}
          <div>
            <label className="mb-2 block text-xs font-medium uppercase tracking-wider text-forest/70">
              Select Size & Color
            </label>
            <div className="flex flex-wrap gap-2.5">
              {variants.map((v) => {
                const selected = selectedVariant?._id === v._id;
                return (
                  <button
                    key={v._id}
                    type="button"
                    onClick={() => setSelectedVariant(v)}
                    className={`flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm transition ${
                      selected
                        ? 'border-forest bg-forest text-ivory shadow-sm'
                        : 'border-forest/15 bg-white text-forest hover:border-forest'
                    }`}
                  >
                    <span
                      className="h-3.5 w-3.5 rounded-full border border-black/15"
                      style={{ backgroundColor: v.colorHex || '#1B3B2B' }}
                    />
                    <span className="font-medium">{v.size}</span>
                    <span className="text-xs opacity-75">({v.color})</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Dates & Quantity */}
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-forest/70">
                Start Date
              </label>
              <input
                type="date"
                min={todayStr}
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="input-editorial"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-forest/70">
                End Date
              </label>
              <input
                type="date"
                min={startDate || todayStr}
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="input-editorial"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-forest/70">
                Quantity
              </label>
              <input
                type="number"
                min={1}
                max={availability?.availableStock || 5}
                value={quantity}
                onChange={(e) => setQuantity(Math.max(1, Number(e.target.value)))}
                className="input-editorial"
              />
            </div>
          </div>

          {/* Live Availability Indicator */}
          {availability && (
            <div
              className={`flex items-center gap-2.5 rounded-xl border px-4 py-3 text-sm ${
                availability.isAvailable
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                  : 'border-rose-200 bg-rose-50 text-rose-900'
              }`}
            >
              {checkingAvail ? (
                <span>Checking live date-wise inventory...</span>
              ) : availability.isAvailable ? (
                <>
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-700" />
                  <span>
                    Available for {rentalDays} day{rentalDays > 1 ? 's' : ''} ({availability.availableStock} in stock for these dates)
                  </span>
                </>
              ) : (
                <>
                  <AlertCircle className="h-4 w-4 shrink-0 text-rose-700" />
                  <span>
                    {availability.error ||
                      `Unavailable for selected dates (${availability.availableStock ?? 0} left)`}
                  </span>
                </>
              )}
            </div>
          )}

          {/* Price Breakdown Preview */}
          <div className="card-editorial p-5 space-y-2.5 text-sm">
            <div className="flex justify-between text-forest/75">
              <span>
                Rental Charges ({formatCurrency(product.dailyRent)} × {rentalDays}d × {quantity})
              </span>
              <span className="font-medium text-forest">{formatCurrency(rentalCharges)}</span>
            </div>
            <div className="flex justify-between text-forest/75">
              <span>Refundable Security Deposit</span>
              <span className="font-medium text-forest">{formatCurrency(depositTotal)}</span>
            </div>
            <div className="flex justify-between border-t border-forest/10 pt-3 text-base font-semibold text-forest">
              <span>Estimated Subtotal (excl. delivery)</span>
              <span>{formatCurrency(rentalCharges + depositTotal)}</span>
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-wrap gap-3">
            <button
              onClick={handleAddToCart}
              disabled={adding || !availability?.isAvailable}
              className="btn-primary flex-1 !py-3.5"
            >
              <ShoppingBag className="h-4 w-4" />
              {adding ? 'Adding to Bag...' : 'Reserve & Add to Bag'}
            </button>
            {(!user || user.role === 'customer') && (
              <button
                onClick={handleWishlistClick}
                className="btn-secondary !px-5"
                title={user ? 'Save to Wishlist' : 'Sign in to save to Wishlist'}
              >
                <Heart className={`h-4 w-4 ${wishlisted ? 'fill-rose-600 text-rose-600' : ''}`} />
              </button>
            )}
          </div>

          <div className="flex items-start gap-3 rounded-xl bg-ivory-warm p-4 text-xs text-forest/75">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-champagne-dark" />
            <div>
              <p className="font-medium text-forest">Security Deposit Protection & Care</p>
              <p className="mt-0.5">{product.fabricCare}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Reviews */}
      <section className="mt-16 border-t border-forest/10 pt-12">
        <h2 className="font-serif text-2xl font-medium text-forest">
          Client Reviews ({reviews.length})
        </h2>
        {reviews.length === 0 ? (
          <p className="mt-4 text-sm text-forest/60">No reviews yet for this piece.</p>
        ) : (
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {reviews.map((rev) => (
              <div key={rev._id} className="card-editorial p-5">
                <div className="flex items-center justify-between">
                  <span className="font-medium text-forest">{rev.customer?.fullName}</span>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-champagne-dark">
                    <Star className="h-3.5 w-3.5 fill-champagne text-champagne" /> {rev.rating}/5
                  </span>
                </div>
                {rev.title && <p className="mt-2 font-serif text-base text-forest">{rev.title}</p>}
                <p className="mt-1 text-sm text-forest/75">{rev.comment}</p>
                <p className="mt-3 text-[11px] text-forest/50">{formatDate(rev.createdAt)}</p>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
