'use client';

import Link from 'next/link';
import { Suspense, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import ProductCard from '@/components/ProductCard';
import Pagination from '@/components/Pagination';
import { FALLBACK_CATEGORIES, FALLBACK_PRODUCTS, fetchCategories, fetchProducts } from '@/lib/api';
import { paginateItems } from '@/lib/pagination';

function ProductsContent() {
  const searchParams = useSearchParams();
  const initialCat = searchParams.get('category') || 'All';
  const query = (searchParams.get('q') || '').toLowerCase();

  const [categories, setCategories] = useState(FALLBACK_CATEGORIES);
  const [products, setProducts] = useState(FALLBACK_PRODUCTS);
  const [category, setCategory] = useState(initialCat);
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [sort, setSort] = useState('featured');
  const [page, setPage] = useState(1);

  useEffect(() => {
    setCategory(initialCat);
    setPage(1);
  }, [initialCat]);

  useEffect(() => {
    fetchCategories().then(setCategories);
    fetchProducts().then(setProducts);
  }, []);

  const filtered = useMemo(() => {
    const list = products.filter((p) => {
      if (category !== 'All' && (p.category_name || '').toLowerCase() !== category.toLowerCase()) {
        return false;
      }
      if (query && !p.name.toLowerCase().includes(query)) return false;
      if (minPrice !== '' && Number(p.price) < Number(minPrice)) return false;
      if (maxPrice !== '' && Number(p.price) > Number(maxPrice)) return false;
      return true;
    });

    if (sort === 'low') return [...list].sort((a, b) => Number(a.price) - Number(b.price));
    if (sort === 'high') return [...list].sort((a, b) => Number(b.price) - Number(a.price));
    return list;
  }, [products, category, query, minPrice, maxPrice, sort]);

  const { data: pagedProducts, pagination } = useMemo(
    () => paginateItems(filtered, page, 6),
    [filtered, page]
  );

  return (
    <main className="page-wrap">
      <div className="breadcrumbs"><Link href="/">Home</Link>　›　 Shop Products &amp; Services</div>
      <div className="listing-title">
        <div>
          <p className="eyebrow">FIND YOUR NEXT FAVOURITE</p>
          <h1>Mobiles, Accessories, Electronics &amp; Services</h1>
          <p>Explore genuine products and repair services across Qatar</p>
        </div>
        <select value={sort} onChange={(e) => setSort(e.target.value)}>
          <option value="featured">Sort: Featured</option>
          <option value="low">Price: Low to High</option>
          <option value="high">Price: High to Low</option>
        </select>
      </div>

      <div className="listing-layout">
        <aside className="filters">
          <h3>Categories</h3>
          <label>
            <input type="radio" name="category" checked={category === 'All'} onChange={() => setCategory('All')} /> All Products
          </label>
          {categories.map((c) => (
            <label key={c.id}>
              <input
                type="radio"
                name="category"
                checked={category.toLowerCase() === c.name.toLowerCase()}
                onChange={() => setCategory(c.name)}
              />{' '}
              {c.name}
            </label>
          ))}
          <hr />
          <h3>Price Range</h3>
          <label>
            Minimum price
            <input type="number" value={minPrice} onChange={(e) => setMinPrice(e.target.value)} placeholder="0" />
          </label>
          <label>
            Maximum price
            <input type="number" value={maxPrice} onChange={(e) => setMaxPrice(e.target.value)} placeholder="5000" />
          </label>
        </aside>

        <section className="listing-results">
          <div className="results-top">
            <span>Showing {filtered.length} items</span>
            <span>Qatar Riyal (QAR)</span>
          </div>
          <div className="product-grid">
            {pagedProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
          <Pagination pagination={pagination} onPageChange={setPage} />
        </section>
      </div>
    </main>
  );
}

export default function ProductsPage() {
  return (
    <Suspense fallback={<main className="page-wrap"><p>Loading products...</p></main>}>
      <ProductsContent />
    </Suspense>
  );
}
