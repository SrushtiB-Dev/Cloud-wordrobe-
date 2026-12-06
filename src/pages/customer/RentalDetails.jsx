import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { RotateCcw, Star, ShieldCheck, XCircle } from 'lucide-react';
import CustomerLayout from './CustomerLayout';
import api from '../../services/api';
import { useCart } from '../../context/CartContext';
import {
  formatCurrency,
  formatDate,
  statusBadgeClass,
  statusLabel,
  getImageUrl,
} from '../../utils/formatters';

export default function RentalDetails() {
  const { id } = useParams();
  const { showToast } = useCart();
  const [rental, setRental] = useState(null);
  const [items, setItems] = useState([]);
  const [payment, setPayment] = useState(null);
  const [returnNote, setReturnNote] = useState('');
  const [cancelReason, setCancelReason] = useState('');
  const [cancelling, setCancelling] = useState(false);
  const [reviewForm, setReviewForm] = useState({ rating: 5, title: '', comment: '', targetType: 'product', productId: '' });
  const [loading, setLoading] = useState(true);

  const loadRental = () => {
    api
      .get(`/rentals/${id}`)
      .then((res) => {
        setRental(res.data.rental);
        setItems(res.data.items || []);
        setPayment(res.data.payment);
        if (res.data.items?.[0]) {
          setReviewForm((prev) => ({ ...prev, productId: res.data.items[0].product }));
        }
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadRental();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const handleRequestReturn = async () => {
    try {
      await api.post('/returns', { rentalId: rental._id, customerNote: returnNote });
      showToast('Return request submitted');
      loadRental();
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not request return', 'error');
    }
  };

  const handleCancelRental = async () => {
    if (!window.confirm('Cancel this rental order? If paid, a full refund will be queued for gateway processing.')) {
      return;
    }
    setCancelling(true);
    try {
      const { data } = await api.post(`/rentals/${rental._id}/cancel`, { reason: cancelReason });
      showToast(data.message || 'Rental cancelled');
      loadRental();
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not cancel rental', 'error');
    } finally {
      setCancelling(false);
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/reviews', {
        rentalId: rental._id,
        targetType: reviewForm.targetType,
        productId: reviewForm.targetType === 'product' ? reviewForm.productId : null,
        shopId: reviewForm.targetType === 'shop' ? rental.shop?._id : null,
        rating: reviewForm.rating,
        title: reviewForm.title,
        comment: reviewForm.comment,
      });
      showToast('Thank you for your review!');
      setReviewForm((prev) => ({ ...prev, title: '', comment: '' }));
    } catch (err) {
      showToast(err.response?.data?.message || 'Review submission failed', 'error');
    }
  };

  if (loading || !rental) {
    return (
      <CustomerLayout>
        <div className="h-48 animate-pulse rounded-2xl bg-ivory-deep/50" />
      </CustomerLayout>
    );
  }

  const canCancel = ['pending_payment', 'awaiting_approval', 'confirmed'].includes(rental.status);
  const canRequestReturn = ['active', 'dispatched', 'ready_for_pickup'].includes(rental.status);
  const canReview = ['active', 'return_requested', 'returned_inspecting', 'completed'].includes(rental.status);

  return (
    <CustomerLayout>
      <div className="space-y-6">
        <div className="card-editorial p-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-wider text-champagne-dark">Order Details</p>
            <h2 className="font-serif text-2xl font-medium text-forest">{rental.orderNumber}</h2>
            <p className="text-xs text-forest/65 mt-1">
              {formatDate(rental.startDate)} – {formatDate(rental.endDate)} ({rental.rentalDays} days) •{' '}
              {statusLabel(rental.fulfillmentMethod)}
            </p>
          </div>
          <span className={`rounded-full border px-4 py-1.5 text-xs font-medium ${statusBadgeClass(rental.status)}`}>
            {statusLabel(rental.status)}
          </span>
        </div>

        {/* Items */}
        <div className="card-editorial p-6 space-y-4">
          <h3 className="font-serif text-xl text-forest">Rented Garments</h3>
          <div className="divide-y divide-forest/10">
            {items.map((item) => (
              <div key={item._id} className="flex items-center gap-4 py-3">
                <img src={getImageUrl(item.image)} alt={item.title} className="h-20 w-16 rounded-lg object-cover" />
                <div className="flex-1">
                  <p className="font-medium text-forest">{item.title}</p>
                  <p className="text-xs text-forest/65">
                    Size: {item.size} • Color: {item.color} • Qty: {item.quantity}
                  </p>
                </div>
                <div className="text-right text-sm">
                  <p className="font-semibold text-forest">{formatCurrency(item.itemRentalTotal)}</p>
                  <p className="text-xs text-forest/60">Deposit: {formatCurrency(item.itemDepositTotal)}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Payment Breakdown */}
        <div className="grid gap-6 md:grid-cols-2">
          <div className="card-editorial p-6 space-y-3 text-sm">
            <h3 className="font-serif text-xl text-forest flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-champagne-dark" /> Financial Summary
            </h3>
            <div className="flex justify-between text-forest/75">
              <span>Rental Charges</span>
              <span>{formatCurrency(rental.rentalAmount)}</span>
            </div>
            <div className="flex justify-between text-forest/75">
              <span>Refundable Security Deposit</span>
              <span>{formatCurrency(rental.securityDeposit)}</span>
            </div>
            <div className="flex justify-between text-forest/75">
              <span>Delivery Charge</span>
              <span>{formatCurrency(rental.deliveryCharge)}</span>
            </div>
            <div className="flex justify-between border-t border-forest/10 pt-2 font-semibold text-forest">
              <span>Total Paid</span>
              <span>{formatCurrency(rental.totalPayable)}</span>
            </div>
            {payment?.razorpayPaymentId && (
              <p className="text-[11px] text-forest/55 pt-1">
                Gateway Ref: {payment.razorpayPaymentId} ({payment.status})
              </p>
            )}
          </div>

          {/* Return & Cancellation Action */}
          <div className="card-editorial p-6 space-y-4">
            <h3 className="font-serif text-xl text-forest">Order Actions & Timeline</h3>
            {canCancel && (
              <div className="rounded-xl border border-rose-200 bg-rose-50/70 p-4 space-y-3">
                <p className="text-xs text-rose-900">
                  Need to cancel? Orders can be cancelled before dispatch or boutique pickup.
                </p>
                <input
                  placeholder="Optional cancellation reason..."
                  value={cancelReason}
                  onChange={(e) => setCancelReason(e.target.value)}
                  className="input-editorial !py-2"
                />
                <button
                  onClick={handleCancelRental}
                  disabled={cancelling}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-rose-300 bg-white px-4 py-2 text-xs font-medium text-rose-800 transition hover:bg-rose-100 disabled:opacity-50"
                >
                  <XCircle className="h-4 w-4" />
                  {cancelling ? 'Cancelling...' : 'Cancel Rental Order'}
                </button>
              </div>
            )}
            {canRequestReturn ? (
              <div className="space-y-3">
                <p className="text-xs text-forest/70">
                  Ready to return your garment? Submit a return request to schedule inspection and
                  deposit refund.
                </p>
                <input
                  placeholder="Optional return pickup note..."
                  value={returnNote}
                  onChange={(e) => setReturnNote(e.target.value)}
                  className="input-editorial"
                />
                <button onClick={handleRequestReturn} className="btn-primary w-full !py-2.5 !text-xs">
                  <RotateCcw className="h-4 w-4" /> Request Clothing Return
                </button>
              </div>
            ) : (
              <div className="space-y-2 max-h-44 overflow-y-auto pr-1">
                {rental.statusHistory?.map((h, idx) => (
                  <div key={idx} className="text-xs border-l-2 border-champagne pl-3 py-1">
                    <p className="font-medium text-forest">{statusLabel(h.status)}</p>
                    <p className="text-forest/65">{h.note}</p>
                    <p className="text-[10px] text-forest/45">{formatDate(h.changedAt)}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Review Section */}
        {canReview && (
          <form onSubmit={handleReviewSubmit} className="card-editorial p-6 space-y-4">
            <h3 className="font-serif text-xl text-forest flex items-center gap-2">
              <Star className="h-5 w-5 text-champagne-dark" /> Rate Garment or Boutique
            </h3>
            <div className="grid gap-3 sm:grid-cols-3">
              <select
                value={reviewForm.targetType}
                onChange={(e) => setReviewForm({ ...reviewForm, targetType: e.target.value })}
                className="input-editorial"
              >
                <option value="product">Rate Garment</option>
                {rental.shop && <option value="shop">Rate Boutique ({rental.shop.shopName})</option>}
              </select>
              <select
                value={reviewForm.rating}
                onChange={(e) => setReviewForm({ ...reviewForm, rating: Number(e.target.value) })}
                className="input-editorial"
              >
                {[5, 4, 3, 2, 1].map((n) => (
                  <option key={n} value={n}>
                    {n} Stars
                  </option>
                ))}
              </select>
              <input
                placeholder="Review headline"
                value={reviewForm.title}
                onChange={(e) => setReviewForm({ ...reviewForm, title: e.target.value })}
                className="input-editorial"
              />
            </div>
            <textarea
              required
              rows={3}
              placeholder="Share your experience with fit, quality, and service..."
              value={reviewForm.comment}
              onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
              className="input-editorial"
            />
            <button type="submit" className="btn-secondary !py-2 !text-xs">
              Submit Review
            </button>
          </form>
        )}
      </div>
    </CustomerLayout>
  );
}
