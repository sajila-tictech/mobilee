'use client';

import Link from 'next/link';
import { useStore } from '@/context/StoreContext';

export default function DealCard({ product }) {
  const { addToCart, toggleWishlist, wishlist } = useStore();
  const inWishlist = wishlist.includes(String(product.id));

  return (
    <article className="deal-card">
      {product.discount_percent > 0 && (
        <span className="deal-badge">-{product.discount_percent}%</span>
      )}
      <Link className="deal-img" href={`/products/${product.id}`}>
        <img src={product.image_url} alt={product.name} />
      </Link>
      <div className="deal-body">
        <h3>{product.name}</h3>
        <div className="deal-rating">
          ★ <b>{product.rating}</b> <small>({Number(product.reviews_count || 0).toLocaleString()})</small>
        </div>
        <div className="deal-foot">
          <div className="deal-price">
            <strong>QAR {Number(product.price).toLocaleString()}</strong>
            {product.old_price && <del>QAR {Number(product.old_price).toLocaleString()}</del>}
          </div>
          <div className="deal-actions">
            <button
              className={`wishlist-btn ${inWishlist ? 'active' : ''}`}
              type="button"
              aria-label="Toggle wishlist"
              onClick={() => toggleWishlist(product.id)}
            >
              {inWishlist ? '♥' : '♡'}
            </button>
            <button
              className="add-cart icon-cart-btn"
              type="button"
              aria-label={`Add ${product.name} to cart`}
              onClick={() => {
                addToCart(product.id, 1);
                alert('Added to cart!');
              }}
            >
              🛒
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
