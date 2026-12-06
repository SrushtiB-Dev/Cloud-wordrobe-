import { useEffect, useState } from 'react';
import { MapPin, Plus, Trash2 } from 'lucide-react';
import CustomerLayout from './CustomerLayout';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';

export default function CustomerProfile() {
  const { user, refreshUser } = useAuth();
  const { showToast } = useCart();

  const [fullName, setFullName] = useState(user?.fullName || '');
  const [mobile, setMobile] = useState(user?.mobile || '');
  const [addresses, setAddresses] = useState([]);
  const [showAddrForm, setShowAddrForm] = useState(false);
  const [addrForm, setAddrForm] = useState({
    label: 'Home',
    recipientName: user?.fullName || '',
    mobile: user?.mobile || '',
    addressLine1: '',
    addressLine2: '',
    city: '',
    state: '',
    postalCode: '',
    isDefault: true,
  });

  const loadAddresses = () => {
    api.get('/users/addresses').then((res) => setAddresses(res.data.addresses || []));
  };

  useEffect(() => {
    loadAddresses();
  }, []);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    try {
      await api.put('/auth/profile', { fullName, mobile });
      await refreshUser();
      showToast('Profile updated');
    } catch (err) {
      showToast(err.response?.data?.message || 'Update failed', 'error');
    }
  };

  const handleAddAddress = async (e) => {
    e.preventDefault();
    try {
      await api.post('/users/addresses', addrForm);
      showToast('Delivery address saved');
      setShowAddrForm(false);
      setAddrForm({
        label: 'Home',
        recipientName: user?.fullName || '',
        mobile: user?.mobile || '',
        addressLine1: '',
        addressLine2: '',
        city: '',
        state: '',
        postalCode: '',
        isDefault: false,
      });
      loadAddresses();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to save address', 'error');
    }
  };

  const handleDeleteAddress = async (id) => {
    await api.delete(`/users/addresses/${id}`);
    showToast('Address removed');
    loadAddresses();
  };

  return (
    <CustomerLayout>
      <div className="space-y-8">
        <form onSubmit={handleProfileSave} className="card-editorial p-6 space-y-4">
          <h2 className="font-serif text-xl font-medium text-forest">Personal Details</h2>
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs uppercase tracking-wider text-forest/70">Full Name</label>
              <input value={fullName} onChange={(e) => setFullName(e.target.value)} className="input-editorial" />
            </div>
            <div>
              <label className="mb-1 block text-xs uppercase tracking-wider text-forest/70">Mobile</label>
              <input value={mobile} onChange={(e) => setMobile(e.target.value)} className="input-editorial" />
            </div>
            <div>
              <label className="mb-1 block text-xs uppercase tracking-wider text-forest/70">Email</label>
              <input value={user?.email || ''} disabled className="input-editorial opacity-60" />
            </div>
          </div>
          <button type="submit" className="btn-primary !py-2.5 !text-xs">
            Save Profile
          </button>
        </form>

        <div className="card-editorial p-6 space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-xl font-medium text-forest">Saved Delivery Addresses</h2>
            <button onClick={() => setShowAddrForm(!showAddrForm)} className="btn-secondary !py-2 !px-4 !text-xs">
              <Plus className="h-3.5 w-3.5" /> Add Address
            </button>
          </div>

          {showAddrForm && (
            <form onSubmit={handleAddAddress} className="rounded-xl border border-forest/15 bg-ivory-warm/50 p-5 space-y-3">
              <div className="grid gap-3 sm:grid-cols-3">
                <select
                  value={addrForm.label}
                  onChange={(e) => setAddrForm({ ...addrForm, label: e.target.value })}
                  className="input-editorial"
                >
                  <option value="Home">Home</option>
                  <option value="Work">Work</option>
                  <option value="Event Venue">Event Venue</option>
                  <option value="Other">Other</option>
                </select>
                <input
                  required
                  placeholder="Recipient Name"
                  value={addrForm.recipientName}
                  onChange={(e) => setAddrForm({ ...addrForm, recipientName: e.target.value })}
                  className="input-editorial"
                />
                <input
                  required
                  placeholder="Mobile Number"
                  value={addrForm.mobile}
                  onChange={(e) => setAddrForm({ ...addrForm, mobile: e.target.value })}
                  className="input-editorial"
                />
              </div>
              <input
                required
                placeholder="Address Line 1"
                value={addrForm.addressLine1}
                onChange={(e) => setAddrForm({ ...addrForm, addressLine1: e.target.value })}
                className="input-editorial"
              />
              <div className="grid gap-3 sm:grid-cols-3">
                <input
                  required
                  placeholder="City"
                  value={addrForm.city}
                  onChange={(e) => setAddrForm({ ...addrForm, city: e.target.value })}
                  className="input-editorial"
                />
                <input
                  required
                  placeholder="State"
                  value={addrForm.state}
                  onChange={(e) => setAddrForm({ ...addrForm, state: e.target.value })}
                  className="input-editorial"
                />
                <input
                  required
                  placeholder="Postal Code"
                  value={addrForm.postalCode}
                  onChange={(e) => setAddrForm({ ...addrForm, postalCode: e.target.value })}
                  className="input-editorial"
                />
              </div>
              <button type="submit" className="btn-primary !py-2 !text-xs">
                Save Address
              </button>
            </form>
          )}

          {addresses.length === 0 ? (
            <p className="text-sm text-forest/60">No addresses saved yet.</p>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {addresses.map((addr) => (
                <div key={addr._id} className="rounded-xl border border-forest/15 bg-white p-4 flex justify-between gap-3">
                  <div className="text-sm">
                    <span className="inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-wider text-champagne-dark">
                      <MapPin className="h-3 w-3" /> {addr.label} {addr.isDefault && '• Default'}
                    </span>
                    <p className="mt-1 font-medium text-forest">{addr.recipientName}</p>
                    <p className="text-xs text-forest/70">
                      {addr.addressLine1}, {addr.city}, {addr.state} — {addr.postalCode}
                    </p>
                    <p className="mt-1 text-xs text-forest/60">{addr.mobile}</p>
                  </div>
                  <button
                    onClick={() => handleDeleteAddress(addr._id)}
                    className="self-start text-forest/40 hover:text-rose-700"
                    title="Delete Address"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </CustomerLayout>
  );
}
