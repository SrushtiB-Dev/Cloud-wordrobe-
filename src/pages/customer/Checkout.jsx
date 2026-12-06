import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ShieldCheck, Truck, Store, CreditCard, Lock } from 'lucide-react';
import CustomerLayout from './CustomerLayout';
import api from '../../services/api';
import { useCart } from '../../context/CartContext';
import { formatCurrency, formatDate } from '../../utils/formatters';

export default function Checkout() {
  const { state } = useLocation();
  const navigate = useNavigate();
  const { cart, refreshCart, showToast } = useCart();

  const [addresses, setAddresses] = useState([]);
  const [fulfillmentMethod, setFulfillmentMethod] = useState('home_delivery');
  const [selectedAddressId, setSelectedAddressId] = useState('');
  const [processing, setProcessing] = useState(false);
  const [simModal, setSimModal] = useState(null);

  const allItems = cart?.items || [];
  const targetSellerKey = state?.sellerKey;
  const checkoutItems = targetSellerKey
    ? allItems.filter((it) => {
        const key = it.product?.ownerType === 'platform' ? 'platform' : it.product?.shop?._id;
        return key === targetSellerKey;
      })
    : allItems;

  useEffect(() => {
    api.get('/users/addresses').then((res) => {
      const list = res.data.addresses || [];
      setAddresses(list);
      const def = list.find((a) => a.isDefault) || list[0];
      if (def) setSelectedAddressId(def._id);
    });
  }, []);

  const calcDays = (s, e) => Math.max(1, Math.ceil((new Date(e) - new Date(s)) / 86400000));
  let rentalAmount = 0;
  let securityDeposit = 0;
  checkoutItems.forEach((it) => {
    const days = calcDays(it.startDate, it.endDate);
    rentalAmount += (it.product?.dailyRent || 0) * days * it.quantity;
    securityDeposit += (it.product?.securityDeposit || 0) * it.quantity;
  });
  const deliveryCharge = fulfillmentMethod === 'home_delivery' ? 100 : 0;
  const totalPayable = rentalAmount + securityDeposit + deliveryCharge;

  const verifyWithBackend = async (rentalId, orderId, paymentId, signature) => {
    await api.post('/rentals/verify-payment', {
      rentalId,
      razorpayOrderId: orderId,
      razorpayPaymentId: paymentId,
      razorpaySignature: signature,
    });
    await refreshCart();
    showToast('Payment verified & booking submitted!');
    navigate(`/customer/rentals/${rentalId}`);
  };

  const handleCheckout = async () => {
    if (checkoutItems.length === 0) return;
    if (fulfillmentMethod === 'home_delivery' && !selectedAddressId) {
      showToast('Please select or add a delivery address in Profile', 'error');
      return;
    }

    setProcessing(true);
    try {
      const payload = {
        items: checkoutItems.map((it) => ({
          productId: it.product._id,
          variantId: it.variant._id,
          quantity: it.quantity,
          startDate: it.startDate,
          endDate: it.endDate,
        })),
        fulfillmentMethod,
        addressId: fulfillmentMethod === 'home_delivery' ? selectedAddressId : undefined,
      };

      const { data } = await api.post('/rentals/book', payload);

      if (data.isTestModeSimulation) {
        setSimModal({
          rental: data.rental,
          razorpayOrder: data.razorpayOrder,
        });
        setProcessing(false);
        return;
      }

      // Real Razorpay Checkout
      const options = {
        key: data.razorpayKeyId,
        amount: data.razorpayOrder.amount,
        currency: 'INR',
        name: 'Cloud-Wardrobe Luxury Rentals',
        description: `Order ${data.rental.orderNumber}`,
        order_id: data.razorpayOrder.id,
        handler: async (response) => {
          await verifyWithBackend(
            data.rental._id,
            response.razorpay_order_id,
            response.razorpay_payment_id,
            response.razorpay_signature
          );
        },
        theme: { color: '#1B3B2B' },
      };
      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (err) {
      showToast(err.response?.data?.message || 'Checkout failed', 'error');
    } finally {
      setProcessing(false);
    }
  };

  const handleSimulateSuccess = async () => {
    if (!simModal) return;
    setProcessing(true);
    try {
      const simPayId = `pay_sim_${Date.now()}`;
      await verifyWithBackend(
        simModal.rental._id,
        simModal.razorpayOrder.id,
        simPayId,
        'test_sim_signature'
      );
    } catch (err) {
      showToast(err.response?.data?.message || 'Verification failed', 'error');
    } finally {
      setProcessing(false);
      setSimModal(null);
    }
  };

  return (
    <CustomerLayout>
      <div className="grid gap-8 lg:grid-cols-[1.3fr_1fr]">
        <div className="space-y-6">
          <div className="card-editorial p-6 space-y-4">
            <h2 className="font-serif text-xl font-medium text-forest">1. Fulfillment Method</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setFulfillmentMethod('home_delivery')}
                className={`flex items-start gap-3 rounded-xl border p-4 text-left transition ${
                  fulfillmentMethod === 'home_delivery'
                    ? 'border-forest bg-forest/5'
                    : 'border-forest/15 bg-white'
                }`}
              >
                <Truck className="mt-0.5 h-5 w-5 text-champagne-dark" />
                <div>
                  <p className="font-medium text-forest">Home Delivery</p>
                  <p className="text-xs text-forest/65">Insured courier delivery (₹100)</p>
                </div>
              </button>
              <button
                type="button"
                onClick={() => setFulfillmentMethod('shop_pickup')}
                className={`flex items-start gap-3 rounded-xl border p-4 text-left transition ${
                  fulfillmentMethod === 'shop_pickup'
                    ? 'border-forest bg-forest/5'
                    : 'border-forest/15 bg-white'
                }`}
              >
                <Store className="mt-0.5 h-5 w-5 text-champagne-dark" />
                <div>
                  <p className="font-medium text-forest">Boutique Pickup</p>
                  <p className="text-xs text-forest/65">Collect in person (Free)</p>
                </div>
              </button>
            </div>
          </div>

          {fulfillmentMethod === 'home_delivery' && (
            <div className="card-editorial p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-serif text-xl font-medium text-forest">2. Delivery Address</h2>
                <button
                  onClick={() => navigate('/customer/profile')}
                  className="text-xs font-medium text-champagne-dark hover:underline"
                >
                  + Manage Addresses
                </button>
              </div>
              {addresses.length === 0 ? (
                <p className="text-sm text-rose-700">
                  No delivery addresses found. Please add one in your Profile first.
                </p>
              ) : (
                <div className="space-y-2.5">
                  {addresses.map((addr) => (
                    <label
                      key={addr._id}
                      className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 ${
                        selectedAddressId === addr._id
                          ? 'border-forest bg-forest/5'
                          : 'border-forest/15 bg-white'
                      }`}
                    >
                      <input
                        type="radio"
                        name="address"
                        checked={selectedAddressId === addr._id}
                        onChange={() => setSelectedAddressId(addr._id)}
                        className="mt-1 accent-forest"
                      />
                      <div className="text-sm">
                        <p className="font-medium text-forest">
                          {addr.recipientName} ({addr.label})
                        </p>
                        <p className="text-xs text-forest/70">
                          {addr.addressLine1}, {addr.city}, {addr.state} — {addr.postalCode}
                        </p>
                      </div>
                    </label>
                  ))}
                </div>
              )}
            </div>
          )}

          <div className="card-editorial p-6 space-y-3">
            <h2 className="font-serif text-xl font-medium text-forest">Review Garments</h2>
            {checkoutItems.map((it) => (
              <div key={it._id} className="flex justify-between text-sm border-b border-forest/10 pb-2">
                <div>
                  <p className="font-medium text-forest">{it.product?.title}</p>
                  <p className="text-xs text-forest/65">
                    {it.variant?.size} • {formatDate(it.startDate)} – {formatDate(it.endDate)} × {it.quantity}
                  </p>
                </div>
                <span className="font-medium text-forest">
                  {formatCurrency((it.product?.dailyRent || 0) * calcDays(it.startDate, it.endDate) * it.quantity)}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Summary */}
        <div className="card-editorial h-fit p-6 space-y-5">
          <h2 className="font-serif text-2xl font-medium text-forest">Payment Breakdown</h2>
          <div className="space-y-2.5 text-sm">
            <div className="flex justify-between text-forest/75">
              <span>Rental Charges</span>
              <span>{formatCurrency(rentalAmount)}</span>
            </div>
            <div className="flex justify-between text-forest/75">
              <span>Refundable Security Deposit</span>
              <span>{formatCurrency(securityDeposit)}</span>
            </div>
            <div className="flex justify-between text-forest/75">
              <span>Delivery Charge</span>
              <span>{formatCurrency(deliveryCharge)}</span>
            </div>
            <div className="flex justify-between border-t border-forest/10 pt-3 text-lg font-semibold text-forest">
              <span>Total Payable</span>
              <span>{formatCurrency(totalPayable)}</span>
            </div>
          </div>

          <div className="rounded-xl bg-ivory-warm p-3.5 text-xs text-forest/75 flex gap-2.5">
            <ShieldCheck className="h-4 w-4 shrink-0 text-champagne-dark mt-0.5" />
            <span>
              Your security deposit of <strong>{formatCurrency(securityDeposit)}</strong> is tracked
              separately and refunded after return inspection.
            </span>
          </div>

          <button
            onClick={handleCheckout}
            disabled={processing || checkoutItems.length === 0}
            className="btn-primary w-full"
          >
            <CreditCard className="h-4 w-4" />
            {processing ? 'Processing...' : `Pay ${formatCurrency(totalPayable)}`}
          </button>
        </div>
      </div>

      {/* Explicit Razorpay Test-Mode Simulation Modal (only when Razorpay keys are placeholders) */}
      {simModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <div className="card-editorial max-w-md w-full bg-ivory p-7 space-y-5">
            <div className="flex items-center gap-2 text-xs uppercase tracking-wider text-amber-800 bg-amber-100 px-3 py-1.5 rounded-full w-fit">
              <Lock className="h-3.5 w-3.5" /> Razorpay Test-Mode Simulation
            </div>
            <h3 className="font-serif text-2xl text-forest">Authorize Test Payment</h3>
            <p className="text-sm text-forest/75">
              Razorpay API keys are currently set to placeholder values in <code>.env</code>. Confirm
              this simulated test payment to complete the booking workflow.
            </p>
            <div className="rounded-xl bg-white p-4 text-sm space-y-1 border border-forest/10">
              <p>Order: <strong>{simModal.rental.orderNumber}</strong></p>
              <p>Rental Charges: <strong>{formatCurrency(simModal.rental.rentalAmount)}</strong></p>
              <p>Security Deposit: <strong>{formatCurrency(simModal.rental.securityDeposit)}</strong></p>
              <p>Total Payable: <strong>{formatCurrency(simModal.rental.totalPayable)}</strong></p>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => setSimModal(null)}
                className="btn-secondary flex-1"
              >
                Cancel
              </button>
              <button
                onClick={handleSimulateSuccess}
                disabled={processing}
                className="btn-primary flex-1"
              >
                {processing ? 'Confirming...' : 'Confirm Test Payment'}
              </button>
            </div>
          </div>
        </div>
      )}
    </CustomerLayout>
  );
}
