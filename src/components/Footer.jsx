import { Link } from 'react-router-dom';
import { Sparkles, ShieldCheck, MapPin, Mail } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-forest text-ivory/90">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-12 md:grid-cols-4">
          <div className="space-y-4">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-champagne text-forest-dark">
                <Sparkles className="h-4 w-4" />
              </span>
              <div>
                <span className="font-serif text-xl tracking-[0.14em] text-ivory">
                  Cloud-Wardrobe
                </span>
                <p className="text-[10px] tracking-wider text-champagne-light">
                  Your Style. Your Wardrobe. Your Cloud.
                </p>
              </div>
            </div>
            <p className="text-sm leading-relaxed text-ivory/70">
              An editorial multi-vendor fashion rental house connecting discerning clients with
              curated couture ateliers and verified local boutiques.
            </p>
            <div className="flex items-center gap-2 text-xs text-champagne-light">
              <ShieldCheck className="h-4 w-4" />
              <span>100% Refundable Security Deposit Protection</span>
            </div>
          </div>

          <div>
            <h4 className="mb-4 font-serif text-sm uppercase tracking-[0.2em] text-champagne-light">
              Discover
            </h4>
            <ul className="space-y-2.5 text-sm text-ivory/75">
              <li><Link to="/shop" className="hover:text-champagne-light transition">All Couture</Link></li>
              <li><Link to="/categories" className="hover:text-champagne-light transition">Occasion Categories</Link></li>
              <li><Link to="/nearby-shops" className="hover:text-champagne-light transition">Nearby Boutiques</Link></li>
              <li><Link to="/about" className="hover:text-champagne-light transition">Our Editorial Story</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="mb-4 font-serif text-sm uppercase tracking-[0.2em] text-champagne-light">
              Partner With Us
            </h4>
            <ul className="space-y-2.5 text-sm text-ivory/75">
              <li><Link to="/register?role=shopkeeper" className="hover:text-champagne-light transition">Register Your Boutique</Link></li>
              <li><Link to="/login" className="hover:text-champagne-light transition">Shopkeeper Portal</Link></li>
              <li><Link to="/contact" className="hover:text-champagne-light transition">Concierge & Support</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="mb-4 font-serif text-sm uppercase tracking-[0.2em] text-champagne-light">
              Concierge Desk
            </h4>
            <ul className="space-y-3 text-sm text-ivory/75">
              <li className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-4 w-4 text-champagne" />
                <span>Kala Ghoda Art Precinct, Fort, Mumbai 400001</span>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-champagne" />
                <span>concierge@cloudwardrobe.luxury</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-ivory/15 pt-8 text-xs text-ivory/60 sm:flex-row">
          <p>© {new Date().getFullYear()} Cloud-Wardrobe Luxury Fashion Rentals. All rights reserved.</p>
          <p>Protected by Razorpay Escrowed Deposit Verification</p>
        </div>
      </div>
    </footer>
  );
}
