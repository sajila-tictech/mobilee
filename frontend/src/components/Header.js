'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import BrandLogo from './BrandLogo';
import { useStore } from '@/context/StoreContext';

export default function Header() {
  const { cartCount, wishlistCount } = useStore();
  const [query, setQuery] = useState('');
  const router = useRouter();

  const onSearch = (e) => {
    e.preventDefault();
    router.push(query.trim() ? `/products?q=${encodeURIComponent(query.trim())}` : '/products');
  };

  return (
    <>
      <div className="top-strip">
        <span>🚚 Fast Delivery Across Qatar</span><i></i>
        <span>✓ 100% Genuine Products</span><i></i>
        <span>↔ Easy Returns &amp; Exchange</span>
        <b>★ Qatar&apos;s Trusted Online Shopping Destination</b>
      </div>

      <header className="main-header home-header">
        <Link className="brand" href="/">
          <BrandLogo />
          <span><strong>Mobilee</strong><small>Shop Everything in Qatar</small></span>
        </Link>
        <div className="deliver">📍 <span><small>Deliver to</small><strong>Qatar ⌄</strong></span></div>
        <form className="search home-search" onSubmit={onSearch}>
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search for mobiles, accessories, electronics &amp; services..."
          />
          <button type="submit" aria-label="Search">🔍</button>
        </form>
        <Link className="header-link account-link" href="/contact">
          👤 <span><small>Need Help?</small><strong>Contact Us ⌄</strong></span>
        </Link>
        <Link className="header-link home-cart-link" href="/wishlist">
          <span className="cart-icon-wrap">♡<em>{wishlistCount}</em></span>
          <span>Wishlist</span>
        </Link>
        <Link className="header-link cart-link home-cart-link" href="/cart">
          <span className="cart-icon-wrap">🛒<em>{cartCount}</em></span>
          <span>Cart</span>
        </Link>
      </header>

      <nav className="nav-bar home-nav">
        <Link className="all-cats" href="/products">☰ &nbsp; All Categories ⌄</Link>
        <Link href="/products?category=Mobiles">📱 &nbsp;Mobiles</Link>
        <Link href="/products?category=Accessories">🎧 &nbsp;Accessories</Link>
        <Link href="/products?category=Electronics">💻 &nbsp;Electronics</Link>
        <Link href="/products?category=Audio">♫ &nbsp;Audio</Link>
        <Link href="/products?category=Wearables">⌚ &nbsp;Wearables</Link>
        <Link href="/products?category=Services">🛠️ &nbsp;Services</Link>
      </nav>
    </>
  );
}
