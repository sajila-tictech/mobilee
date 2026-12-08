import Link from 'next/link';
import DealCard from '@/components/DealCard';
import { fetchCategories, fetchProducts } from '@/lib/api';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const [categories, flashDeals] = await Promise.all([
    fetchCategories(),
    fetchProducts({ flash: '1' })
  ]);

  return (
    <main className="home-main">
      <section className="home-hero">
        <img className="home-hero-bg" src="/images/hero-banner.jpg" alt="Mobilee Qatar Shopping" />
        <div className="home-hero-overlay"></div>
        <div className="home-hero-copy">
          <p className="hero-kicker">Mobilee Qatar</p>
          <h1>Everything You Need<br /><span>in One Place</span></h1>
          <p className="hero-sub">
            Mobiles, Accessories, Electronics &amp;<br />
            Repair Services – Delivered Across Qatar
          </p>
          <Link className="btn btn-yellow pill-btn" href="/products">Shop Now &nbsp;→</Link>
        </div>
        <div className="hero-burst">
          <small>UP TO</small>
          <strong>70%</strong>
          <span>OFF</span>
        </div>
        <div className="hero-dots" aria-hidden="true">
          <i className="active"></i><i></i><i></i><i></i>
        </div>
      </section>

      <section className="home-cats">
        {categories.map((cat) => (
          <Link
            key={cat.id}
            className="home-cat-card"
            href={`/products?category=${encodeURIComponent(cat.name)}`}
          >
            <div className="cat-thumb">
              {cat.image_url ? (
                <img src={cat.image_url} alt={cat.name} />
              ) : (
                <span>{cat.icon || '📱'}</span>
              )}
            </div>
            <b>{cat.name}</b>
          </Link>
        ))}
      </section>

      <section className="home-deals">
        <div className="flash-card">
          <div className="flash-head"><span>⚡</span><h2>Flash<br />Deals</h2></div>
          <p>Limited Time Offers<br />Grab Before It&apos;s Gone!</p>
          <div className="flash-timer">
            <div><b>12</b><small>Hrs</small></div><span>:</span>
            <div><b>34</b><small>Min</small></div><span>:</span>
            <div><b>56</b><small>Sec</small></div>
          </div>
        </div>
        <div className="flash-grid">
          {flashDeals.slice(0, 6).map((product) => (
            <DealCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      <section className="home-promos">
        <Link className="hpromo hpromo-purple" href="/products?category=Mobiles">
          <div className="hpromo-copy">
            <b>Mobiles &amp; 5G</b>
            <small>Latest Smartphones<br />&amp; Flagship Devices</small>
            <span className="hpromo-btn">Shop Now →</span>
          </div>
          <img src="https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=300" alt="Mobiles" />
        </Link>
        <Link className="hpromo hpromo-peach" href="/products?category=Accessories">
          <div className="hpromo-copy">
            <b>Mobile<br />Accessories</b>
            <small>Earbuds, Chargers<br />&amp; Power Banks</small>
            <span className="hpromo-btn">Shop Now →</span>
          </div>
          <img src="https://images.unsplash.com/photo-1606220945770-b5b6c2c55bf1?w=300" alt="Accessories" />
        </Link>
        <Link className="hpromo hpromo-lime" href="/products?category=Electronics">
          <div className="hpromo-copy">
            <b>Electronics</b>
            <small>Speakers, Audio &amp;<br />Smart Watches</small>
            <span className="hpromo-btn">Shop Now →</span>
          </div>
          <img src="https://images.unsplash.com/photo-1546435770-a3e426bf472b?w=300" alt="Electronics" />
        </Link>
        <Link className="hpromo hpromo-green" href="/products?category=Services">
          <div className="hpromo-copy">
            <b>Repair &amp;<br />Services</b>
            <small>Screen, Battery &amp;<br />Software Support</small>
            <span className="hpromo-btn">Book Now →</span>
          </div>
          <img src="https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=300" alt="Services" />
        </Link>
      </section>

      <section className="home-benefits">
        <div className="hbenefit"><span>🚚</span><div><b>Fast &amp; Reliable</b><small>Delivery Across Qatar</small></div></div>
        <div className="hbenefit"><span>🛡️</span><div><b>100%</b><small>Genuine Products</small></div></div>
        <div className="hbenefit"><span>⇄</span><div><b>Easy</b><small>Returns &amp; Exchange</small></div></div>
        <div className="hbenefit"><span>🎧</span><div><b>Dedicated</b><small>Customer Support</small></div></div>
        <div className="hbenefit"><span>💳</span><div><b>Multiple</b><small>Secure Payment Options</small></div></div>
      </section>
    </main>
  );
}
