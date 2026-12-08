'use client';

import Link from 'next/link';
import { useStore } from '@/context/StoreContext';

export default function ProductCard({ product }) {
  const { addToCart, toggleWishlist, wishlist } = useStore();
  const inWishlist = wishlist.includes(String(product.id));

  return (
    <article className="product-card">
      {product.discount_percent > 0 && (
        <span className="discount">-{product.discount_percent}%</span>
      )}
      <Link href={`/products/${product.id}`}>
        <img src={product.image_url} alt={product.name} />
      </Link>
      <div className="product-info">
        <small>{(product.category_name || 'GENERAL').toUpperCase()}</small>
        <h3>{product.name}</h3>
        <div className="rating">
          ★★★★★ <small>{product.rating} ({Number(product.reviews_count || 0).toLocaleString()})</small>
        </div>
        <strong className="price">
          QAR {Number(product.price).toLocaleString()}
          {product.old_price && (
            <del>QAR {Number(product.old_price).toLocaleString()}</del>
          )}
        </strong>
        <div className="card-actions">
          <button
            className="add-cart"
            type="button"
            onClick={() => {
              addToCart(product.id, 1);
              alert('Added to cart!');
            }}
          >
            {product.category_name === 'Services' ? '＋ Book Service' : '＋ Add to Cart'}
          </button>
          <button
            className={`wishlist-btn ${inWishlist ? 'active' : ''}`}
            type="button"
            aria-label="Toggle wishlist"
            onClick={() => toggleWishlist(product.id)}
          >
            {inWishlist ? '♥' : '♡'}
          </button>
        </div>
      </div>
    </article>
  );
}
