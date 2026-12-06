import { useEffect, useState } from 'react';
import { Upload, Navigation } from 'lucide-react';
import ShopkeeperLayout from './ShopkeeperLayout';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { statusBadgeClass, statusLabel } from '../../utils/formatters';

export default function ShopProfile() {
  const { refreshUser } = useAuth();
  const { showToast } = useCart();
  const [shop, setShop] = useState(null);
  const [documents, setDocuments] = useState([]);
  const [form, setForm] = useState({
    shopName: '',
    description: '',
    address: '',
    city: '',
    postalCode: '',
    latitude: '',
    longitude: '',
  });
  const [docFile, setDocFile] = useState(null);
  const [docType, setDocType] = useState('business_license');
  const [docNumber, setDocNumber] = useState('');

  const loadShop = () => {
    api.get('/shops/me').then((res) => {
      const s = res.data.shop;
      setShop(s);
      setDocuments(res.data.documents || []);
      setForm({
        shopName: s.shopName || '',
        description: s.description || '',
        address: s.address || '',
        city: s.city || '',
        postalCode: s.postalCode || '',
        latitude: s.location?.coordinates?.[1] || '',
        longitude: s.location?.coordinates?.[0] || '',
      });
    });
  };

  useEffect(() => {
    loadShop();
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      await api.put('/shops/me', form);
      await refreshUser();
      showToast('Shop profile updated');
      loadShop();
    } catch (err) {
      showToast(err.response?.data?.message || 'Update failed', 'error');
    }
  };

  const handleDocUpload = async (e) => {
    e.preventDefault();
    if (!docFile) return;
    const fd = new FormData();
    fd.append('document', docFile);
    fd.append('documentType', docType);
    fd.append('documentNumber', docNumber);
    try {
      await api.post('/shops/me/documents', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      showToast('Document uploaded for Admin verification');
      setDocFile(null);
      setDocNumber('');
      loadShop();
    } catch (err) {
      showToast(err.response?.data?.message || 'Upload failed', 'error');
    }
  };

  return (
    <ShopkeeperLayout>
      <div className="space-y-8">
        {shop && (
          <div className="card-editorial p-5 flex items-center justify-between">
            <div>
              <p className="text-xs uppercase tracking-wider text-forest/60">Admin Verification Status</p>
              <p className="font-serif text-xl text-forest">{shop.shopName}</p>
            </div>
            <span className={`rounded-full border px-4 py-1 text-xs font-medium ${statusBadgeClass(shop.verificationStatus)}`}>
              {statusLabel(shop.verificationStatus)}
            </span>
          </div>
        )}

        <form onSubmit={handleSave} className="card-editorial p-6 space-y-4">
          <h2 className="font-serif text-xl text-forest">Boutique Details</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <input
              required
              placeholder="Shop Name"
              value={form.shopName}
              onChange={(e) => setForm({ ...form, shopName: e.target.value })}
              className="input-editorial"
            />
            <input
              required
              placeholder="City"
              value={form.city}
              onChange={(e) => setForm({ ...form, city: e.target.value })}
              className="input-editorial"
            />
          </div>
          <textarea
            rows={3}
            placeholder="Boutique description..."
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="input-editorial"
          />
          <div className="grid gap-4 sm:grid-cols-3">
            <input
              required
              placeholder="Address"
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              className="input-editorial sm:col-span-2"
            />
            <input
              required
              placeholder="Postal Code"
              value={form.postalCode}
              onChange={(e) => setForm({ ...form, postalCode: e.target.value })}
              className="input-editorial"
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <input
              placeholder="Latitude"
              value={form.latitude}
              onChange={(e) => setForm({ ...form, latitude: e.target.value })}
              className="input-editorial"
            />
            <input
              placeholder="Longitude"
              value={form.longitude}
              onChange={(e) => setForm({ ...form, longitude: e.target.value })}
              className="input-editorial"
            />
            <button
              type="button"
              onClick={() =>
                navigator.geolocation?.getCurrentPosition((p) =>
                  setForm((prev) => ({
                    ...prev,
                    latitude: p.coords.latitude.toFixed(6),
                    longitude: p.coords.longitude.toFixed(6),
                  }))
                )
              }
              className="btn-secondary !py-2 !text-xs"
            >
              <Navigation className="h-3.5 w-3.5" /> Update GPS
            </button>
          </div>
          <button type="submit" className="btn-primary !py-2.5 !text-xs">
            Save Boutique Profile
          </button>
        </form>

        <form onSubmit={handleDocUpload} className="card-editorial p-6 space-y-4">
          <h2 className="font-serif text-xl text-forest">Verification Documents</h2>
          <div className="grid gap-3 sm:grid-cols-3">
            <select
              value={docType}
              onChange={(e) => setDocType(e.target.value)}
              className="input-editorial"
            >
              <option value="business_license">Business License</option>
              <option value="gst_certificate">GST Certificate</option>
              <option value="identity_proof">Identity Proof</option>
              <option value="address_proof">Address Proof</option>
            </select>
            <input
              placeholder="Document Number"
              value={docNumber}
              onChange={(e) => setDocNumber(e.target.value)}
              className="input-editorial"
            />
            <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-forest/25 bg-ivory-warm/50 px-4 py-2.5 text-xs text-forest">
              <Upload className="h-4 w-4" />
              <span className="truncate">{docFile ? docFile.name : 'Select File'}</span>
              <input
                type="file"
                accept=".pdf,image/*"
                className="hidden"
                onChange={(e) => setDocFile(e.target.files?.[0] || null)}
              />
            </label>
          </div>
          <button type="submit" disabled={!docFile} className="btn-secondary !py-2 !text-xs">
            Upload Document
          </button>

          {documents.length > 0 && (
            <div className="pt-3 space-y-2">
              {documents.map((d) => (
                <div key={d._id} className="flex items-center justify-between rounded-lg border border-forest/10 bg-white px-4 py-2.5 text-xs">
                  <span>
                    {statusLabel(d.documentType)} {d.documentNumber && `(${d.documentNumber})`}
                  </span>
                  <span className={`rounded-full border px-2.5 py-0.5 ${statusBadgeClass(d.status)}`}>
                    {statusLabel(d.status)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </form>
      </div>
    </ShopkeeperLayout>
  );
}
