import { useState } from 'react';
import { Mail, MapPin, Send } from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';

export default function Contact() {
  const { user } = useAuth();
  const { showToast } = useCart();
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user) {
      showToast('Please sign in to submit a concierge ticket', 'error');
      return;
    }
    setSubmitting(true);
    try {
      await api.post('/users/complaints', { subject, description });
      showToast('Your message has been logged with Cloud-Wardrobe Concierge');
      setSubject('');
      setDescription('');
    } catch (err) {
      showToast(err.response?.data?.message || 'Submission failed', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="grid gap-10 md:grid-cols-2">
        <div className="space-y-6">
          <p className="text-xs uppercase tracking-[0.22em] text-champagne-dark">
            Cloud-Wardrobe Concierge
          </p>
          <h1 className="font-serif text-4xl font-medium text-forest">We Are Here to Assist</h1>
          <p className="text-sm leading-relaxed text-forest/75">
            Questions about sizing, styling, boutique partnerships, or a security deposit review?
            Reach our concierge desk directly.
          </p>
          <div className="space-y-3 text-sm text-forest/80">
            <p className="flex items-center gap-2.5">
              <Mail className="h-4 w-4 text-champagne-dark" /> concierge@cloudwardrobe.luxury
            </p>
            <p className="flex items-center gap-2.5">
              <MapPin className="h-4 w-4 text-champagne-dark" /> 14 Kala Ghoda Art Precinct, Mumbai
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="card-editorial p-7 space-y-4">
          <h2 className="font-serif text-2xl text-forest">Submit an Inquiry or Ticket</h2>
          <div>
            <label className="mb-1 block text-xs font-medium uppercase tracking-wider text-forest/70">
              Subject
            </label>
            <input
              required
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="e.g. Styling inquiry or deposit dispute"
              className="input-editorial"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium uppercase tracking-wider text-forest/70">
              Message
            </label>
            <textarea
              required
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="How can our concierge assist you?"
              className="input-editorial"
            />
          </div>
          <button type="submit" disabled={submitting} className="btn-primary w-full">
            <Send className="h-4 w-4" /> {submitting ? 'Sending...' : 'Send to Concierge'}
          </button>
        </form>
      </div>
    </div>
  );
}
