import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Lock, Mail, ArrowRight } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = await login(email, password);
      const from = location.state?.from;
      const fromTarget = from?.pathname ? `${from.pathname}${from.search || ''}` : null;
      if (fromTarget) {
        navigate(fromTarget, { replace: true });
      } else if (data.user.role === 'admin') {
        navigate('/admin');
      } else if (data.user.role === 'shopkeeper') {
        navigate('/shopkeeper');
      } else {
        navigate('/customer');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Sign in failed');
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = (demoEmail) => {
    setEmail(demoEmail);
    setPassword('Password123!');
  };

  return (
    <div className="mx-auto flex min-h-[75vh] max-w-md flex-col justify-center px-4 py-12">
      <div className="card-editorial p-8">
        <div className="mb-6 text-center">
          <p className="text-xs uppercase tracking-[0.2em] text-champagne-dark">
            Your Style. Your Wardrobe. Your Cloud.
          </p>
          <h1 className="mt-1 font-serif text-3xl font-medium text-forest">
            Sign In to Cloud-Wardrobe
          </h1>
        </div>

        {location.state?.reason && !error && (
          <div className="mb-4 rounded-xl border border-champagne/40 bg-ivory-warm px-4 py-3 text-xs text-forest">
            {location.state.reason}
          </div>
        )}

        {error && (
          <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-forest/70">
              Email Address
            </label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-forest/40" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="input-editorial !pl-10"
              />
            </div>
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label className="block text-xs font-medium uppercase tracking-wider text-forest/70">
                Password
              </label>
              <Link
                to="/forgot-password"
                className="text-xs font-medium text-champagne-dark hover:underline"
              >
                Forgot password?
              </Link>
            </div>
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-forest/40" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="input-editorial !pl-10"
              />
            </div>
          </div>

          <button type="submit" disabled={loading} className="btn-primary w-full">
            {loading ? 'Signing In...' : 'Sign In'} <ArrowRight className="h-4 w-4" />
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-forest/70">
          New to Cloud-Wardrobe?{' '}
          <Link to="/register" className="font-medium text-forest underline decoration-champagne">
            Create an account
          </Link>
        </p>

        {/* Clearly labeled development demo credentials */}
        <div className="mt-6 rounded-xl border border-forest/10 bg-ivory-warm p-3.5 text-xs text-forest/75">
          <p className="font-semibold uppercase tracking-wider text-forest/60">
            Demo Accounts (Dev Seed)
          </p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => fillDemo('customer@attire.luxury')}
              className="rounded-lg border border-forest/15 bg-white px-2.5 py-1 hover:border-forest"
            >
              Customer
            </button>
            <button
              type="button"
              onClick={() => fillDemo('atelier.mumbai@attire.luxury')}
              className="rounded-lg border border-forest/15 bg-white px-2.5 py-1 hover:border-forest"
            >
              Shopkeeper
            </button>
            <button
              type="button"
              onClick={() => fillDemo('admin@attire.luxury')}
              className="rounded-lg border border-forest/15 bg-white px-2.5 py-1 hover:border-forest"
            >
              Admin
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
