import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  ShieldCheck,
  Sparkles,
  MapPin,
  CalendarCheck,
  Star,
  RotateCcw,
  Quote,
  Search,
} from 'lucide-react';
import api from '../../services/api';
import ProductCard from '../../components/ProductCard';

const HOW_IT_WORKS = [
  {
    step: '01',
    icon: Sparkles,
    title: 'Curate & Reserve',
    desc: 'Select your silhouette, size, and event dates with live date-wise availability.',
  },
  {
    step: '02',
    icon: ShieldCheck,
    title: 'Escrowed Deposit',
    desc: 'Pay daily rent plus a clearly separated, 100% refundable security deposit.',
  },
  {
    step: '03',
    icon: MapPin,
    title: 'Deliver or Collect',
    desc: 'Choose insured doorstep delivery or complimentary fitting at a nearby boutique.',
  },
  {
    step: '04',
    icon: RotateCcw,
    title: 'Return & Refund',
    desc: 'Request return after your celebration; deposits settle back upon inspection.',
  },
];

const TESTIMONIALS = [
  {
    quote:
      'Wearing an heirloom zardozi lehenga from Maison Kapoor made my sister’s sangeet unforgettable—and my security deposit was refunded promptly after return.',
    author: 'Ananya S.',
    occasion: 'Bridal Sangeet, Mumbai',
  },
  {
    quote:
      'The boutique locator helped me find a verified studio ten minutes from our venue for a same-day sherwani fitting. Effortless from start to finish.',
    author: 'Rohan V.',
    occasion: 'Reception, Jaipur',
  },
  {
    quote:
      'Impeccable dry-cleaning, transparent daily pricing, and zero guesswork on date availability. Cloud-Wardrobe feels like a private styling concierge.',
    author: 'Meera K.',
    occasion: 'Black-Tie Gala, New Delhi',
  },
];

export default function Home() {
  const navigate = useNavigate();
  const [heroSearch, setHeroSearch] = useState('');
  const [featured, setFeatured] = useState([]);
  const [categories, setCategories] = useState([]);
  const [boutiques, setBoutiques] = useState([]);
  const [loading, setLoading] = useState(true);

  const handleHeroSearch = (e) => {
    e.preventDefault();
    const q = heroSearch.trim();
    navigate(q ? `/shop?search=${encodeURIComponent(q)}` : '/shop');
  };

  useEffect(() => {
    const loadHome = async () => {
      try {
        const [prodRes, catRes, shopRes] = await Promise.all([
          api.get('/products?featured=true&limit=4'),
          api.get('/categories'),
          api.get('/shops/nearby'),
        ]);
        let prods = prodRes.data.products || [];
        if (prods.length === 0) {
          const fallbackRes = await api.get('/products?limit=4');
          prods = fallbackRes.data.products || [];
        }
        setFeatured(prods);
        setCategories(catRes.data.categories || []);
        setBoutiques((shopRes.data.shops || []).slice(0, 3));
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    loadHome();
  }, []);

  return (
    <div className="animate-fade-in">
      {/* Full-Width Luxury Editorial Hero */}
      <section className="relative overflow-hidden bg-forest text-ivory">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-25 mix-blend-luminosity"
          style={{
            backgroundImage:
              "url('https://images.unsplash.com/photo-1558769132-cb1aea458c5e?auto=format&fit=crop&w=1800&q=80')",
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-forest-dark via-forest/95 to-forest/75" />

        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-[1.15fr_1fr] lg:px-8 lg:py-24">
          <div className="space-y-7 animate-fade-up">
            <div className="inline-flex items-center gap-2 rounded-full border border-champagne/40 bg-forest-dark/70 px-4 py-1.5 text-[11px] uppercase tracking-[0.22em] text-champagne-light backdrop-blur-sm">
              <Sparkles className="h-3.5 w-3.5 text-champagne" />
              <span>Your Style. Your Wardrobe. Your Cloud.</span>
            </div>

            <h1 className="font-serif text-4xl leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl">
              Wear Extraordinary{' '}
              <span className="italic font-normal text-champagne-light">Couture</span>, For Every
              Celebration.
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-ivory/80 sm:text-lg">
              Reserve museum-worthy bridal lehengas, tailored sherwanis, and evening gowns from
              Cloud-Wardrobe Atelier and verified local boutiques—with live date availability and 100%
              refundable security deposits.
            </p>

            <form onSubmit={handleHeroSearch} className="max-w-lg">
              <div className="flex items-center rounded-full border border-ivory/25 bg-white/10 p-1.5 backdrop-blur-md">
                <Search className="ml-3.5 h-4 w-4 shrink-0 text-champagne-light" />
                <input
                  type="text"
                  value={heroSearch}
                  onChange={(e) => setHeroSearch(e.target.value)}
                  placeholder="Search lehengas, sherwanis, gowns, or city..."
                  className="w-full bg-transparent px-3 py-2 text-sm text-ivory placeholder:text-ivory/60 focus:outline-none"
                />
                <button type="submit" className="btn-gold !py-2 !px-5 !text-xs shrink-0">
                  Search
                </button>
              </div>
            </form>

            <div className="flex flex-wrap gap-4 pt-1">
              <Link to="/shop" className="btn-gold">
                Explore Collection <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/shop?occasion=Wedding"
                className="inline-flex items-center gap-2 rounded-full border border-ivory/35 bg-white/5 px-6 py-3 text-sm font-medium text-ivory backdrop-blur-sm transition hover:border-champagne hover:text-champagne-light"
              >
                Rent Now
              </Link>
              <Link
                to="/nearby-shops"
                className="inline-flex items-center gap-2 rounded-full border border-ivory/25 px-5 py-3 text-sm font-medium text-ivory/90 transition hover:border-champagne hover:text-champagne-light"
              >
                <MapPin className="h-4 w-4" /> Nearby Shops
              </Link>
            </div>

            <div className="grid grid-cols-3 gap-6 border-t border-ivory/15 pt-6 max-w-lg">
              <div>
                <p className="font-serif text-2xl font-medium text-champagne-light">100%</p>
                <p className="text-[11px] uppercase tracking-wider text-ivory/65">
                  Verified Boutiques
                </p>
              </div>
              <div>
                <p className="font-serif text-2xl font-medium text-champagne-light">Escrowed</p>
                <p className="text-[11px] uppercase tracking-wider text-ivory/65">
                  Security Deposits
                </p>
              </div>
              <div>
                <p className="font-serif text-2xl font-medium text-champagne-light">Live</p>
                <p className="text-[11px] uppercase tracking-wider text-ivory/65">
                  Date Locking
                </p>
              </div>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-md lg:max-w-none">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-4 pt-10">
                <div className="overflow-hidden rounded-3xl border border-champagne/25 shadow-editorial">
                  <img
                    src="https://m.media-amazon.com/images/I/81l2Cg-dNfL._SY879_.jpg"
                    alt="Editorial Bridal Couture"
                    className="aspect-[3/4] w-full object-cover transition-transform duration-700 hover:scale-105"
                  />
                </div>
              </div>
              <div className="space-y-4">
                <div className="overflow-hidden rounded-3xl border border-champagne/25 shadow-editorial">
                  <img
                    src="https://images.unsplash.com/photo-1566174053879-31528523f8ae?auto=format&fit=crop&w=800&q=80"
                    alt="Evening Silk Gown"
                    className="aspect-[3/4] w-full object-cover transition-transform duration-700 hover:scale-105"
                  />
                </div>
                <div className="rounded-2xl border border-champagne/30 bg-forest-dark/90 p-4 backdrop-blur-md">
                  <p className="text-[10px] uppercase tracking-[0.22em] text-champagne-light">
                    White-Glove Promise
                  </p>
                  <p className="mt-1 font-serif text-sm text-ivory">
                    Dry-cleaned & steamed prior to every handover.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Value Pillars */}
      <section className="border-b border-forest/10 bg-ivory-warm/80">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:grid-cols-3 sm:px-6 lg:px-8">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-forest text-champagne shadow-sm">
              <CalendarCheck className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-serif text-lg font-medium text-forest">Zero Double Bookings</h3>
              <p className="mt-1 text-sm text-forest/70">
                Atomic date-overlap checks lock your exact size and color for your event dates.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-forest text-champagne shadow-sm">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-serif text-lg font-medium text-forest">
                Gateway-Verified Refunds
              </h3>
              <p className="mt-1 text-sm text-forest/70">
                Security deposits are held separately and confirmed via payment gateway settlement.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-forest text-champagne shadow-sm">
              <MapPin className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-serif text-lg font-medium text-forest">
                Delivery or Boutique Pickup
              </h3>
              <p className="mt-1 text-sm text-forest/70">
                Locate verified local boutiques nearby for in-person collection or insured courier.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Categories */}
      {categories.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="eyebrow">Curated Edits</p>
              <h2 className="mt-1 font-serif text-3xl font-medium text-forest sm:text-4xl">
                Dressed for Every Occasion
              </h2>
            </div>
            <Link
              to="/categories"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-forest hover:text-champagne-dark transition"
            >
              View All Categories <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
            {categories.slice(0, 5).map((cat) => (
              <Link
                key={cat._id}
                to={`/shop?category=${cat._id}`}
                className="group relative aspect-[3/4] overflow-hidden rounded-2xl border border-forest/10 bg-forest shadow-card"
              >
                <img
                  src={
                    cat.image ||
                    'https://images.unsplash.com/photo-1558769132-cb1aea458c5e?auto=format&fit=crop&w=600&q=80'
                  }
                  alt={cat.name}
                  className="h-full w-full object-cover opacity-85 transition-transform duration-700 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-forest-dark/95 via-forest-dark/25 to-transparent" />
                <div className="absolute bottom-5 left-5 right-5 text-ivory">
                  <span className="text-[10px] uppercase tracking-[0.22em] text-champagne-light">
                    {cat.occasionTag}
                  </span>
                  <h3 className="mt-1 font-serif text-xl font-medium">{cat.name}</h3>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Trending Rental Collections */}
      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="eyebrow">Editorial Highlights</p>
            <h2 className="mt-1 font-serif text-3xl font-medium text-forest sm:text-4xl">
              Trending Rental Silhouettes
            </h2>
          </div>
          <Link
            to="/shop"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-forest hover:text-champagne-dark transition"
          >
            Browse Full Collection <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {loading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="aspect-[3/4] animate-pulse rounded-2xl bg-ivory-deep/60" />
            ))}
          </div>
        ) : featured.length > 0 ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {featured.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        ) : (
          <div className="card-editorial p-12 text-center">
            <p className="font-serif text-xl text-forest">Collection is being curated.</p>
            <Link to="/shop" className="btn-primary mt-4">
              View All Garments
            </Link>
          </div>
        )}
      </section>

      {/* Featured Boutiques */}
      {boutiques.length > 0 && (
        <section className="border-y border-forest/10 bg-ivory-warm/70 py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="eyebrow">Verified Houses</p>
                <h2 className="mt-1 font-serif text-3xl font-medium text-forest sm:text-4xl">
                  Featured Partner Boutiques
                </h2>
              </div>
              <Link
                to="/nearby-shops"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-forest hover:text-champagne-dark transition"
              >
                Locate Near You <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="grid gap-6 md:grid-cols-3">
              {boutiques.map((shop) => (
                <Link
                  key={shop._id}
                  to={`/shops/${shop._id}`}
                  className="card-editorial group overflow-hidden flex flex-col hover:-translate-y-1 hover:shadow-editorial transition-all duration-300"
                >
                  <div className="relative h-48 bg-forest overflow-hidden">
                    <img
                      src={
                        shop.bannerImage ||
                        'https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?auto=format&fit=crop&w=900&q=80'
                      }
                      alt={shop.shopName}
                      className="h-full w-full object-cover opacity-90 transition-transform duration-700 group-hover:scale-105"
                    />
                    <span className="absolute left-3 top-3 rounded-full bg-ivory/95 px-3 py-1 text-[10px] font-medium uppercase tracking-wider text-forest">
                      {shop.city}
                    </span>
                  </div>
                  <div className="p-6 flex-1 flex flex-col">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-serif text-xl font-medium text-forest group-hover:text-champagne-dark transition">
                        {shop.shopName}
                      </h3>
                      {shop.ratingCount > 0 && (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-forest">
                          <Star className="h-3.5 w-3.5 fill-champagne text-champagne" />
                          {shop.ratingAverage}
                        </span>
                      )}
                    </div>
                    <p className="mt-2 text-sm text-forest/70 line-clamp-2">{shop.description}</p>
                    <span className="mt-auto pt-4 inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-champagne-dark">
                      Explore Boutique <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* How Cloud-Wardrobe Works */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mb-12 text-center">
          <p className="eyebrow">Seamless Experience</p>
          <h2 className="mt-1 font-serif text-3xl font-medium text-forest sm:text-4xl">
            How Cloud-Wardrobe Works
          </h2>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {HOW_IT_WORKS.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.step} className="card-editorial p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="font-serif text-3xl font-medium text-champagne">{item.step}</span>
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-ivory-warm text-forest">
                    <Icon className="h-4 w-4" />
                  </span>
                </div>
                <h3 className="font-serif text-xl font-medium text-forest">{item.title}</h3>
                <p className="text-sm leading-relaxed text-forest/70">{item.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Client Testimonials */}
      <section className="bg-forest text-ivory py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10 text-center">
            <p className="text-[11px] uppercase tracking-[0.26em] text-champagne-light">
              Client Chronicles
            </p>
            <h2 className="mt-1 font-serif text-3xl font-medium sm:text-4xl">
              Worn & Loved Across Celebrations
            </h2>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {TESTIMONIALS.map((t) => (
              <div
                key={t.author}
                className="rounded-2xl border border-ivory/15 bg-forest-dark/60 p-7 space-y-4"
              >
                <Quote className="h-5 w-5 text-champagne" />
                <p className="text-sm leading-relaxed text-ivory/85 italic">“{t.quote}”</p>
                <div className="border-t border-ivory/10 pt-3">
                  <p className="font-serif text-base text-champagne-light">{t.author}</p>
                  <p className="text-xs text-ivory/60">{t.occasion}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Partner Banner */}
      <section className="bg-ivory-warm border-t border-forest/10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-8 px-4 py-16 sm:px-6 lg:flex-row lg:px-8">
          <div className="max-w-xl space-y-3">
            <p className="eyebrow">For Independent Boutiques</p>
            <h2 className="font-serif text-3xl font-medium text-forest">
              List Your Boutique on Cloud-Wardrobe
            </h2>
            <p className="text-sm leading-relaxed text-forest/75">
              Join our verified network of couture houses and local rental studios. Manage your
              inventory, bookings, inspections, and transparent earnings from a dedicated dashboard.
            </p>
          </div>
          <Link to="/register?role=shopkeeper" className="btn-primary shrink-0">
            Apply as a Shopkeeper <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}
