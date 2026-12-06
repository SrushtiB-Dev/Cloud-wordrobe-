import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Navigation, Upload, ArrowRight } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function Register() {
  const [searchParams] = useSearchParams();
  const initialRole = searchParams.get('role') === 'shopkeeper' ? 'shopkeeper' : 'customer';
  const [role, setRole] = useState(initialRole);
  const { registerCustomer, registerShopkeeper } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    mobile: '',
    password: '',
    shopName: '',
    description: '',
    address: '',
    city: '',
    postalCode: '',
    latitude: '19.0760',
    longitude: '72.8777',
    documentType: 'business_license',
    documentNumber: '',
  });
  const [documentFile, setDocumentFile] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const detectLocation = () => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition((pos) => {
      setForm((prev) => ({
        ...prev,
        latitude: pos.coords.latitude.toFixed(6),
        longitude: pos.coords.longitude.toFixed(6),
      }));
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (role === 'customer') {
        await registerCustomer({
          fullName: form.fullName,
          email: form.email,
          mobile: form.mobile,
          password: form.password,
        });
        navigate('/customer');
      } else {
        const fd = new FormData();
        Object.entries(form).forEach(([k, v]) => fd.append(k, v));
        if (documentFile) {
          fd.append('document', documentFile);
        }
        await registerShopkeeper(fd);
        navigate('/shopkeeper');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl px-4 py-12">
      <div className="card-editorial p-8">
        <div className="mb-6 text-center">
          <p className="text-xs uppercase tracking-[0.2em] text-champagne-dark">
            Your Style. Your Wardrobe. Your Cloud.
          </p>
          <h1 className="mt-1 font-serif text-3xl font-medium text-forest">
            Join Cloud-Wardrobe
          </h1>
        </div>

        {/* Role Switcher */}
        <div className="mb-6 grid grid-cols-2 gap-2 rounded-full bg-ivory-warm p-1.5">
          <button
            type="button"
            onClick={() => setRole('customer')}
            className={`rounded-full py-2.5 text-xs font-medium uppercase tracking-wider transition ${
              role === 'customer' ? 'bg-forest text-ivory shadow-sm' : 'text-forest/70'
            }`}
          >
            Customer
          </button>
          <button
            type="button"
            onClick={() => setRole('shopkeeper')}
            className={`rounded-full py-2.5 text-xs font-medium uppercase tracking-wider transition ${
              role === 'shopkeeper' ? 'bg-forest text-ivory shadow-sm' : 'text-forest/70'
            }`}
          >
            Boutique / Shopkeeper
          </button>
        </div>

        {error && (
          <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium uppercase tracking-wider text-forest/70">
                Full Name
              </label>
              <input
                name="fullName"
                required
                value={form.fullName}
                onChange={handleChange}
                className="input-editorial"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium uppercase tracking-wider text-forest/70">
                Mobile Number
              </label>
              <input
                name="mobile"
                required
                value={form.mobile}
                onChange={handleChange}
                placeholder="+91 98200 00000"
                className="input-editorial"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium uppercase tracking-wider text-forest/70">
                Email Address
              </label>
              <input
                type="email"
                name="email"
                required
                value={form.email}
                onChange={handleChange}
                className="input-editorial"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium uppercase tracking-wider text-forest/70">
                Password
              </label>
              <input
                type="password"
                name="password"
                required
                minLength={6}
                value={form.password}
                onChange={handleChange}
                className="input-editorial"
              />
            </div>
          </div>

          {role === 'shopkeeper' && (
            <div className="mt-4 space-y-4 border-t border-forest/10 pt-5">
              <h3 className="font-serif text-lg font-medium text-forest">
                Boutique & Verification Details
              </h3>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium uppercase tracking-wider text-forest/70">
                    Shop Name
                  </label>
                  <input
                    name="shopName"
                    required
                    value={form.shopName}
                    onChange={handleChange}
                    className="input-editorial"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium uppercase tracking-wider text-forest/70">
                    City
                  </label>
                  <input
                    name="city"
                    required
                    value={form.city}
                    onChange={handleChange}
                    className="input-editorial"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-medium uppercase tracking-wider text-forest/70">
                    Shop Address
                  </label>
                  <input
                    name="address"
                    required
                    value={form.address}
                    onChange={handleChange}
                    className="input-editorial"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium uppercase tracking-wider text-forest/70">
                    Postal Code
                  </label>
                  <input
                    name="postalCode"
                    required
                    value={form.postalCode}
                    onChange={handleChange}
                    className="input-editorial"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-3 items-end">
                <div>
                  <label className="mb-1 block text-xs font-medium uppercase tracking-wider text-forest/70">
                    Latitude
                  </label>
                  <input
                    name="latitude"
                    type="number"
                    step="any"
                    required
                    value={form.latitude}
                    onChange={handleChange}
                    className="input-editorial"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium uppercase tracking-wider text-forest/70">
                    Longitude
                  </label>
                  <input
                    name="longitude"
                    type="number"
                    step="any"
                    required
                    value={form.longitude}
                    onChange={handleChange}
                    className="input-editorial"
                  />
                </div>
                <button type="button" onClick={detectLocation} className="btn-secondary !py-3 !text-xs">
                  <Navigation className="h-3.5 w-3.5" /> Detect Location
                </button>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium uppercase tracking-wider text-forest/70">
                    Verification Document Type
                  </label>
                  <select
                    name="documentType"
                    value={form.documentType}
                    onChange={handleChange}
                    className="input-editorial"
                  >
                    <option value="business_license">Business License</option>
                    <option value="gst_certificate">GST Certificate</option>
                    <option value="identity_proof">Identity Proof</option>
                    <option value="address_proof">Address Proof</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium uppercase tracking-wider text-forest/70">
                    Document Number
                  </label>
                  <input
                    name="documentNumber"
                    value={form.documentNumber}
                    onChange={handleChange}
                    placeholder="License / GST No."
                    className="input-editorial"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium uppercase tracking-wider text-forest/70">
                  Upload Shop Document (PDF / Image)
                </label>
                <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-forest/25 bg-ivory-warm/50 p-4 text-sm text-forest/75 hover:border-forest">
                  <Upload className="h-4 w-4 text-champagne-dark" />
                  <span>{documentFile ? documentFile.name : 'Choose verification document'}</span>
                  <input
                    type="file"
                    accept=".pdf,image/*"
                    className="hidden"
                    onChange={(e) => setDocumentFile(e.target.files?.[0] || null)}
                  />
                </label>
              </div>
            </div>
          )}

          <button type="submit" disabled={loading} className="btn-primary w-full mt-2">
            {loading ? 'Creating Account...' : 'Create Account'} <ArrowRight className="h-4 w-4" />
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-forest/70">
          Already have an account?{' '}
          <Link to="/login" className="font-medium text-forest underline decoration-champagne">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
