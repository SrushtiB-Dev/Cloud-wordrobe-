import { useEffect, useState } from 'react';
import { Star } from 'lucide-react';
import ShopkeeperLayout from './ShopkeeperLayout';
import api from '../../services/api';
import { formatDate } from '../../utils/formatters';

export default function ShopReviews() {
  const [reviews, setReviews] = useState([]);

  useEffect(() => {
    api.get('/reviews/seller').then((res) => setReviews(res.data.reviews || [])).catch(() => {});
  }, []);

  return (
    <ShopkeeperLayout>
      <div className="space-y-6">
        <h2 className="font-serif text-2xl font-medium text-forest">Customer Reviews</h2>
        {reviews.length === 0 ? (
          <div className="card-editorial p-10 text-center text-sm text-forest/65">
            No reviews received yet.
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {reviews.map((rev) => (
              <div key={rev._id} className="card-editorial p-5 space-y-2">
                <div className="flex justify-between">
                  <span className="font-medium text-forest">{rev.customer?.fullName}</span>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-champagne-dark">
                    <Star className="h-3.5 w-3.5 fill-champagne text-champagne" /> {rev.rating}/5
                  </span>
                </div>
                {rev.product && (
                  <p className="text-xs text-champagne-dark">Garment: {rev.product.title}</p>
                )}
                <p className="text-sm text-forest/75">{rev.comment}</p>
                <p className="text-[11px] text-forest/50">{formatDate(rev.createdAt)}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </ShopkeeperLayout>
  );
}
