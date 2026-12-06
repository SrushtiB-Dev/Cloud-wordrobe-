import { Link, useNavigate } from 'react-router-dom';
import { Trash2, ShoppingBag, ArrowRight } from 'lucide-react';
import CustomerLayout from './CustomerLayout';
import { useCart } from '../../context/CartContext';
import { formatCurrency, formatDate, getImageUrl } from '../../utils/formatters';

export default function Cart() {
  const { cart, removeCartItem } = useCart();
  const navigate = useNavigate();
  const items = cart?.items || [];

  // Group items by seller (platform or shop._id)
  const grouped = items.reduce((acc, item) => {
    const prod = item.product;
    if (!prod) return acc;
    const sellerKey = prod.ownerType === 'platform' ? 'platform' : prod.shop?._id || 'shop';
    const sellerName = prod.ownerType === 'platform' ? 'Cloud-Wardrobe Atelier' : prod.shop?.shopName || 'Boutique';
    if (!acc[sellerKey]) {
      acc[sellerKey] = { sellerKey, sellerName, shop: prod.shop, items: [] };
    }
    acc[sellerKey].items.push(item);
    return acc;
  }, {});

  const calcDays = (s, e) => Math.max(1, Math.ceil((new Date(e) - new Date(s)) / 86400000));

  return (
    <CustomerLayout>
      <div className="space-y-6">
        <h2 className="font-serif text-2xl font-medium text-forest">Your Rental Bag</h2>

        {items.length === 0 ? (
          <div className="card-editorial p-12 text-center">
            <ShoppingBag className="mx-auto h-10 w-10 text-forest/35" />
            <p className="mt-3 font-serif text-xl text-forest">Your rental bag is empty</p>
            <Link to="/shop" className="btn-primary mt-5 !py-2.5 !text-xs">
              Discover Couture
            </Link>
          </div>
        ) : (
          <div className="space-y-8">
            {Object.values(grouped).map((group) => {
              let groupRent = 0;
              let groupDeposit = 0;
              group.items.forEach((it) => {
                const days = calcDays(it.startDate, it.endDate);
                groupRent += (it.product?.dailyRent || 0) * days * it.quantity;
                groupDeposit += (it.product?.securityDeposit || 0) * it.quantity;
              });

              return (
                <div key={group.sellerKey} className="card-editorial p-6 space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-forest/10 pb-3">
                    <div>
                      <p className="text-xs uppercase tracking-wider text-champagne-dark">Boutique</p>
                      <h3 className="font-serif text-xl font-medium text-forest">{group.sellerName}</h3>
                    </div>
                    <button
                      onClick={() => navigate('/customer/checkout', { state: { sellerKey: group.sellerKey } })}
                      className="btn-primary !py-2.5 !px-5 !text-xs"
                    >
                      Checkout Boutique <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <div className="divide-y divide-forest/10">
                    {group.items.map((item) => {
                      const days = calcDays(item.startDate, item.endDate);
                      const itemRent = (item.product?.dailyRent || 0) * days * item.quantity;
                      const itemDep = (item.product?.securityDeposit || 0) * item.quantity;

                      return (
                        <div key={item._id} className="flex flex-col gap-4 py-4 sm:flex-row sm:items-center">
                          <img
                            src={getImageUrl(item.product?.images?.[0]?.url)}
                            alt={item.product?.title}
                            className="h-24 w-20 rounded-xl object-cover"
                          />
                          <div className="flex-1 space-y-1">
                            <Link
                              to={`/products/${item.product?._id}`}
                              className="font-serif text-lg font-medium text-forest hover:text-champagne-dark"
                            >
                              {item.product?.title}
                            </Link>
                            <p className="text-xs text-forest/70">
                              Size: <span className="font-medium">{item.variant?.size}</span> • Color:{' '}
                              {item.variant?.color} • Qty: {item.quantity}
                            </p>
                            <p className="text-xs text-forest/70">
                              Dates: {formatDate(item.startDate)} – {formatDate(item.endDate)} ({days} day{days > 1 ? 's' : ''})
                            </p>
                          </div>
                          <div className="text-right space-y-1">
                            <p className="text-sm font-semibold text-forest">
                              Rent: {formatCurrency(itemRent)}
                            </p>
                            <p className="text-xs text-forest/65">
                              Deposit: {formatCurrency(itemDep)}
                            </p>
                            <button
                              onClick={() => removeCartItem(item._id)}
                              className="inline-flex items-center gap-1 text-xs text-rose-700 hover:underline pt-1"
                            >
                              <Trash2 className="h-3.5 w-3.5" /> Remove
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <div className="flex flex-wrap justify-between gap-4 rounded-xl bg-ivory-warm/70 p-4 text-sm">
                    <span className="text-forest/75">
                      Rental Charges: <strong className="text-forest">{formatCurrency(groupRent)}</strong> +
                      Refundable Deposit: <strong className="text-forest">{formatCurrency(groupDeposit)}</strong>
                    </span>
                    <span className="font-semibold text-forest">
                      Subtotal: {formatCurrency(groupRent + groupDeposit)}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </CustomerLayout>
  );
}
