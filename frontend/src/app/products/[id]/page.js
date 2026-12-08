'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { FALLBACK_PRODUCTS, WHATSAPP_NUMBER, fetchProductById } from '@/lib/api';
import { useStore } from '@/context/StoreContext';

export default function ProductDetailsPage() {
  const { id } = useParams();
  const { addToCart, toggleWishlist, wishlist } = useStore();
  const [product, setProduct] = useState(
    FALLBACK_PRODUCTS.find((p) => String(p.id) === String(id)) || FALLBACK_PRODUCTS[0]
  );
  const [qty, setQty] = useState(1);
  const [storage, setStorage] = useState('256GB');

  useEffect(() => {
    if (id) fetchProductById(id).then(setProduct);
  }, [id]);

  const inWishlist = wishlist.includes(String(product.id));

  return (
    <main className="page-wrap">
      <div className="breadcrumbs">
        <Link href="/">Home</Link>　›　<Link href="/products">Products &amp; Services</Link>　›　 {product.name}
      </div>

      <section className="detail-layout">
        <div className="gallery">
          <div className="thumbs">
            <img src={product.image_url} alt={product.name} />
          </div>
          <div className="main-product-image">
            <span className="discount">Bestseller</span>
            <img src={product.image_url} alt={product.name} />
          </div>
        </div>

        <div className="detail-info">
          <p className="eyebrow">{(product.category_name || 'MOBILES').toUpperCase()}</p>
          <h1>{product.name}</h1>
          <h3>{product.subtitle || 'Genuine Mobilee Qatar Item'}</h3>
          <div className="rating">
            ★★★★★ <b>{product.rating || 4.8}</b> <small>({Number(product.reviews_count || 0).toLocaleString()} Reviews)</small>
          </div>
          <div className="detail-price">
            QAR {Number(product.price).toLocaleString()}
            {product.old_price && <del>QAR {Number(product.old_price).toLocaleString()}</del>}
            {product.discount_percent > 0 && <span className="discount-inline">{product.discount_percent}% OFF</span>}
          </div>
          <p className="offer">▣ Offer available while stocks last</p>
          <h4>Option</h4>
          <div className="options">
            {['128GB', '256GB', '512GB'].map((opt) => (
              <button
                key={opt}
                type="button"
                className={`option ${storage === opt ? 'selected' : ''}`}
                onClick={() => setStorage(opt)}
              >
                {opt}
              </button>
            ))}
          </div>
          <div className="quantity-row">
            <b>Quantity</b>
            <div className="quantity">
              <button type="button" onClick={() => setQty((q) => Math.max(1, q - 1))}>−</button>
              <span>{qty}</span>
              <button type="button" onClick={() => setQty((q) => q + 1)}>＋</button>
            </div>
            <strong className="stock">✓ In Stock – Ready to Ship</strong>
          </div>
          <div className="detail-actions">
            <button
              className="btn btn-primary add-cart"
              type="button"
              onClick={() => {
                addToCart(product.id, qty);
                alert('Added to cart!');
              }}
            >
              🛒 Add to Cart
            </button>
            <button
              className={`wishlist-btn ${inWishlist ? 'active' : ''}`}
              type="button"
              aria-label="Toggle wishlist"
              onClick={() => toggleWishlist(product.id)}
            >
              {inWishlist ? '♥' : '♡'}
            </button>
            <Link className="btn btn-orange" href="/checkout">Buy Now →</Link>
          </div>
          <a
            className="whatsapp-box"
            href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(`Hi Mobilee Qatar, I want to order: ${product.name} (QAR ${product.price})`)}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            🟢 <span><b>Order on WhatsApp</b><small>Get quick support &amp; place your order</small></span> ›
          </a>
          <div className="service-box">📦 &nbsp; Cash on Delivery available <b>›</b></div>
          <div className="service-box">📍 &nbsp; Delivery across Qatar <b>›</b></div>
          <div className="service-box">↔ &nbsp; 7 Days Easy Return (T&amp;C Apply) <b>›</b></div>
        </div>
      </section>

      <section className="detail-tabs">
        <div className="tab-head"><button className="active" type="button">Description</button></div>
        <div className="tab-content">
          <h2>Product Description</h2>
          <p>{product.description || 'Quality electronics and mobile accessories delivered across Qatar.'}</p>
        </div>
      </section>
    </main>
  );
}
