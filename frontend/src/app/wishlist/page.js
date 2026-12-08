'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import ProductCard from '@/components/ProductCard';
import { FALLBACK_PRODUCTS, fetchProducts } from '@/lib/api';
import { useStore } from '@/context/StoreContext';

export default function WishlistPage() {
  const { wishlist } = useStore();
  const [products, setProducts] = useState(FALLBACK_PRODUCTS);

  useEffect(() => {
    fetchProducts().then(setProducts);
  }, []);

  const savedProducts = products.filter((p) => wishlist.includes(String(p.id)));

  return (
    <main className="page-wrap">
      <div className="breadcrumbs"><Link href="/">Home</Link>　›　 Wishlist</div>
      <h1>Your Wishlist</h1>
      {!savedProducts.length ? (
        <div className="empty-cart">
          <h2>Your wishlist is empty</h2>
          <p>Tap the ♡ icon on any product to save it here.</p>
          <Link className="btn btn-primary" href="/products">Explore Products</Link>
        </div>
      ) : (
        <div className="product-grid" style={{ margin: 0 }}>
          {savedProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </main>
  );
}
