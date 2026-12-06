import { ShieldCheck, Sparkles, Recycle } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function About() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:px-8 space-y-14">
      <div className="text-center space-y-4">
        <p className="text-xs uppercase tracking-[0.25em] text-champagne-dark">
          Your Style. Your Wardrobe. Your Cloud.
        </p>
        <h1 className="font-serif text-4xl font-medium text-forest sm:text-5xl">
          Circular Luxury, Crafted for Unforgettable Moments.
        </h1>
        <p className="mx-auto max-w-2xl text-base leading-relaxed text-forest/75">
          Cloud-Wardrobe bridges heritage craftsmanship and modern sustainability—allowing clients to wear
          museum-worthy couture from our flagship Atelier and verified local boutiques without
          compromise.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <div className="card-editorial p-7 space-y-3">
          <Sparkles className="h-6 w-6 text-champagne-dark" />
          <h3 className="font-serif text-xl text-forest">Curated Provenance</h3>
          <p className="text-sm text-forest/70">
            Every boutique partner is vetted and verified by our Admin team before a single garment
            is listed.
          </p>
        </div>
        <div className="card-editorial p-7 space-y-3">
          <ShieldCheck className="h-6 w-6 text-champagne-dark" />
          <h3 className="font-serif text-xl text-forest">Transparent Deposits</h3>
          <p className="text-sm text-forest/70">
            Security deposits are tracked separately from rental fees, inspected fairly, and
            confirmed via payment gateway settlement.
          </p>
        </div>
        <div className="card-editorial p-7 space-y-3">
          <Recycle className="h-6 w-6 text-champagne-dark" />
          <h3 className="font-serif text-xl text-forest">Conscious Wardrobe</h3>
          <p className="text-sm text-forest/70">
            Extending the lifecycle of handcrafted textiles reduces waste while supporting local
            independent ateliers.
          </p>
        </div>
      </div>

      <div className="text-center">
        <Link to="/shop" className="btn-primary">
          Explore the Collection
        </Link>
      </div>
    </div>
  );
}
