import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Navigation, Search, Star, ExternalLink, Store } from 'lucide-react';
import api from '../../services/api';

export default function NearbyShops() {
  const [shops, setShops] = useState([]);
  const [loading, setLoading] = useState(true);
  const [coords, setCoords] = useState(null);
  const [geoStatus, setGeoStatus] = useState('idle');
  const [city, setCity] = useState('');
  const [postalCode, setPostalCode] = useState('');

  const fetchShops = async (params = {}) => {
    setLoading(true);
    try {
      const qs = new URLSearchParams();
      if (params.lat && params.lng) {
        qs.set('lat', params.lat);
        qs.set('lng', params.lng);
        qs.set('maxDistanceKm', '100');
      }
      if (params.city) qs.set('city', params.city);
      if (params.postalCode) qs.set('postalCode', params.postalCode);
      const { data } = await api.get(`/shops/nearby?${qs.toString()}`);
      setShops(data.shops || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchShops({});
  }, []);

  const requestLocation = () => {
    if (!navigator.geolocation) {
      setGeoStatus('Geolocation is not supported by your browser.');
      return;
    }
    setGeoStatus('locating');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const nextCoords = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        setCoords(nextCoords);
        setGeoStatus('located');
        fetchShops({ ...nextCoords, city, postalCode });
      },
      () => {
        setGeoStatus('Permission denied. You can still search by city or postal code.');
      }
    );
  };

  const handleSearch = (e) => {
    e.preventDefault();
    fetchShops({ ...(coords || {}), city, postalCode });
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-col justify-between gap-6 border-b border-forest/10 pb-8 lg:flex-row lg:items-end">
        <div>
          <p className="text-xs uppercase tracking-[0.22em] text-champagne-dark">
            Geospatial Boutique Locator
          </p>
          <h1 className="mt-1 font-serif text-4xl font-medium text-forest">
            Nearby Verified Boutiques
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-forest/70">
            Discover approved local rental houses near your location for convenient pickup or
            rapid delivery. Private customer addresses are never shared publicly.
          </p>
        </div>

        <button onClick={requestLocation} className="btn-primary shrink-0">
          <Navigation className="h-4 w-4" />
          {geoStatus === 'locating' ? 'Locating...' : 'Use My Current Location'}
        </button>
      </div>

      {geoStatus && geoStatus !== 'idle' && geoStatus !== 'locating' && (
        <div
          className={`mb-6 rounded-xl px-4 py-3 text-sm ${
            geoStatus === 'located'
              ? 'bg-emerald-50 text-emerald-900 border border-emerald-200'
              : 'bg-amber-50 text-amber-900 border border-amber-200'
          }`}
        >
          {geoStatus === 'located'
            ? `Showing approved boutiques sorted by distance from your location (${coords.lat.toFixed(3)}, ${coords.lng.toFixed(3)}).`
            : geoStatus}
        </div>
      )}

      {/* Search by City / Postal Code */}
      <form onSubmit={handleSearch} className="card-editorial mb-8 grid gap-4 p-5 sm:grid-cols-3">
        <input
          type="text"
          placeholder="Search by City (e.g. Mumbai, Jaipur)"
          value={city}
          onChange={(e) => setCity(e.target.value)}
          className="input-editorial"
        />
        <input
          type="text"
          placeholder="Search by Postal Code (e.g. 400001)"
          value={postalCode}
          onChange={(e) => setPostalCode(e.target.value)}
          className="input-editorial"
        />
        <button type="submit" className="btn-secondary">
          <Search className="h-4 w-4" /> Search Boutiques
        </button>
      </form>

      {loading ? (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-72 animate-pulse rounded-2xl bg-ivory-deep/60" />
          ))}
        </div>
      ) : shops.length === 0 ? (
        <div className="card-editorial p-12 text-center">
          <Store className="mx-auto h-10 w-10 text-forest/40" />
          <h3 className="mt-3 font-serif text-2xl text-forest">No approved boutiques found</h3>
          <p className="mt-1 text-sm text-forest/65">Try clearing your city or postal code filter.</p>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {shops.map((shop) => {
            const lng = shop.location?.coordinates?.[0];
            const lat = shop.location?.coordinates?.[1];
            const osmUrl =
              lat && lng
                ? `https://www.openstreetmap.org/?mlat=${lat}&mlon=${lng}#map=15/${lat}/${lng}`
                : null;

            return (
              <div key={shop._id} className="card-editorial overflow-hidden flex flex-col">
                <div className="relative h-44 bg-forest">
                  <img
                    src={
                      shop.bannerImage ||
                      'https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?auto=format&fit=crop&w=900&q=80'
                    }
                    alt={shop.shopName}
                    className="h-full w-full object-cover opacity-85"
                  />
                  {shop.distanceKm !== undefined && (
                    <span className="absolute right-3 top-3 rounded-full bg-forest/90 px-3 py-1 text-xs font-medium text-champagne-light">
                      {shop.distanceKm} km away
                    </span>
                  )}
                </div>

                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-start justify-between gap-2">
                    <h2 className="font-serif text-xl font-medium text-forest">{shop.shopName}</h2>
                    {shop.ratingCount > 0 && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-ivory-warm px-2.5 py-0.5 text-xs font-semibold text-forest">
                        <Star className="h-3 w-3 fill-champagne text-champagne" />
                        {shop.ratingAverage}
                      </span>
                    )}
                  </div>

                  <p className="mt-2 text-sm text-forest/70 line-clamp-2">{shop.description}</p>

                  <div className="mt-4 flex items-start gap-2 text-xs text-forest/65">
                    <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-champagne-dark" />
                    <span>
                      {shop.address}, {shop.city} — {shop.postalCode}
                    </span>
                  </div>

                  <div className="mt-auto flex items-center gap-2 pt-5">
                    <Link to={`/shops/${shop._id}`} className="btn-primary flex-1 !py-2.5 !text-xs">
                      View Boutique
                    </Link>
                    {osmUrl && (
                      <a
                        href={osmUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="btn-secondary !py-2.5 !px-3.5 !text-xs"
                        title="Open on OpenStreetMap"
                      >
                        <ExternalLink className="h-3.5 w-3.5" /> Map
                      </a>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
