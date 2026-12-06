import CustomerLayout from './CustomerLayout';
import ProductCard from '../../components/ProductCard';
import { useCart } from '../../context/CartContext';
import { Link } from 'react-router-dom';

export default function Wishlist() {
  const { wishlist } = useCart();
  const products = wishlist?.products || [];

  return (
    <CustomerLayout>
      <div className="space-y-6">
        <h2 className="font-serif text-2xl font-medium text-forest">
          Saved Pieces ({products.length})
        </h2>
        {products.length === 0 ? (
          <div className="card-editorial p-10 text-center">
            <p className="text-sm text-forest/65">Your wishlist is currently empty.</p>
            <Link to="/shop" className="btn-primary mt-4 !py-2 !text-xs">
              Explore Couture
            </Link>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((p) => (
              <ProductCard key={p._id} product={p} />
            ))}
          </div>
        )}
      </div>
    </CustomerLayout>
  );
}
