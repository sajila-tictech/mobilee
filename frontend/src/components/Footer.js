import Link from 'next/link';
import BrandLogo from './BrandLogo';

export default function Footer() {
  return (
    <footer className="home-footer">
      <Link className="brand footer-brand" href="/">
        <BrandLogo />
        <span><strong>Mobilee</strong><small>Shop Everything in Qatar</small></span>
      </Link>
      <div>
        <b>Shop By</b>
        <Link href="/products">All Categories</Link>
        <Link href="/products?category=Mobiles">Mobiles</Link>
        <Link href="/products?category=Accessories">Accessories</Link>
        <Link href="/products?category=Electronics">Electronics</Link>
        <Link href="/products?category=Services">Services</Link>
      </div>
      <div>
        <b>Customer Care</b>
        <Link href="/wishlist">Wishlist</Link>
        <Link href="/cart">Shopping Cart</Link>
        <Link href="/checkout">Checkout</Link>
        <Link href="/contact">Contact Us</Link>
      </div>
      <div>
        <b>About Mobilee</b>
        <Link href="/contact">Our Story</Link>
        <Link href="/contact">Terms &amp; Conditions</Link>
        <Link href="/contact">Privacy Policy</Link>
      </div>
      <div>
        <b>Download Our App</b>
        <div className="app-badges">
          <a className="store-badge" href="#"><span>▶</span><div><small>GET IT ON</small><strong>Google Play</strong></div></a>
          <a className="store-badge" href="#"><span></span><div><small>Download on the</small><strong>App Store</strong></div></a>
        </div>
      </div>
      <div>
        <b>Stay Connected</b>
        <div className="social-row">
          <a href="#" aria-label="Facebook">f</a>
          <a href="#" aria-label="Instagram">📷</a>
          <a href="#" aria-label="YouTube">▶</a>
          <a href="#" aria-label="TikTok">♪</a>
          <a href="#" aria-label="LinkedIn">in</a>
        </div>
        <small className="copyright">© 2026 Mobilee Qatar.</small>
      </div>
    </footer>
  );
}
