import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../services/api';
import { useAuth } from './AuthContext';

const CartContext = createContext(null);

export const CartProvider = ({ children }) => {
  const { user } = useAuth();
  const [cart, setCart] = useState({ items: [] });
  const [wishlist, setWishlist] = useState({ products: [] });
  const [toast, setToast] = useState(null);

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type, id: Date.now() });
    setTimeout(() => {
      setToast((prev) => (prev && Date.now() - prev.id >= 3200 ? null : prev));
    }, 3500);
  }, []);

  const fetchCartAndWishlist = useCallback(async () => {
    if (!user) {
      setCart({ items: [] });
      setWishlist({ products: [] });
      return;
    }
    try {
      const [cartRes, wishRes] = await Promise.all([api.get('/cart'), api.get('/wishlist')]);
      setCart(cartRes.data.cart || { items: [] });
      setWishlist(wishRes.data.wishlist || { products: [] });
    } catch {
      // ignore on unauth
    }
  }, [user]);

  useEffect(() => {
    fetchCartAndWishlist();
  }, [fetchCartAndWishlist]);

  const addToCart = async (payload) => {
    const { data } = await api.post('/cart', payload);
    setCart(data.cart);
    showToast('Added to your rental bag');
    return data;
  };

  const removeCartItem = async (itemId) => {
    const { data } = await api.delete(`/cart/${itemId}`);
    setCart(data.cart);
    showToast('Removed from bag');
  };

  const toggleWishlist = async (productId) => {
    const { data } = await api.post('/wishlist/toggle', { productId });
    setWishlist(data.wishlist);
    showToast(data.message);
    return data;
  };

  const isInWishlist = (productId) => {
    return wishlist?.products?.some((p) => (p._id || p) === productId);
  };

  return (
    <CartContext.Provider
      value={{
        cart,
        wishlist,
        toast,
        showToast,
        addToCart,
        removeCartItem,
        toggleWishlist,
        isInWishlist,
        refreshCart: fetchCartAndWishlist,
      }}
    >
      {children}
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 animate-fade-in">
          <div
            className={`rounded-full px-5 py-3 text-sm font-medium shadow-editorial border ${
              toast.type === 'error'
                ? 'bg-rose-900 text-ivory border-rose-700'
                : 'bg-forest text-ivory border-champagne/40'
            }`}
          >
            {toast.message}
          </div>
        </div>
      )}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);
