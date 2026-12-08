'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { FALLBACK_PRODUCTS, fetchProducts } from '@/lib/api';
import { useStore } from '@/context/StoreContext';

export default function CartPage() {
  const { cart, changeCart } = useStore();
  const [products, setProducts] = useState(FALLBACK_PRODUCTS);

  useEffect(() => {
    fetchProducts().then(setProducts);
  }, []);

  const catalog = Object.fromEntries(products.map((p) => [String(p.id), p]));
  const ids = Object.keys(cart).filter((id) => catalog[id] && cart[id] > 0);
  const total = ids.reduce((sum, id) => sum + Number(catalog[id].price) * cart[id], 0);

  return (
    <main className="page-wrap">
      <div className="breadcrumbs"><Link href="/">Home</Link>　›　 Shopping Cart</div>
      <h1>Your Shopping Cart</h1>

      {!ids.length ? (
        <div className="empty-cart">
          <h2>Your cart is empty</h2>
          <p>Looks like you have not added anything yet.</p>
          <Link className="btn btn-primary" href="/products">Start Shopping</Link>
        </div>
      ) : (
        <div className="cart-content">
          <div className="cart-list">
            {ids.map((id) => {
              const p = catalog[id];
              const subtotal = Number(p.price) * cart[id];
              return (
                <div className="cart-row" key={id}>
                  <img src={p.image_url} alt={p.name} />
                  <div>
                    <h3>{p.name}</h3>
                    <p>QAR {Number(p.price).toLocaleString()} × {cart[id]}</p>
                    <button type="button" onClick={() => changeCart(id, -1)}>Remove one</button>
                  </div>
                  <b>QAR {subtotal.toLocaleString()}</b>
                </div>
              );
            })}
            <p><Link href="/products">← Continue shopping</Link></p>
          </div>
          <aside className="cart-summary">
            <h3>Order Summary</h3>
            <p>Subtotal <b style={{ float: 'right' }}>QAR {total.toLocaleString()}</b></p>
            <p>Delivery <b style={{ float: 'right' }}>Calculated at checkout</b></p>
            <hr />
            <p>Total</p>
            <div className="total">QAR {total.toLocaleString()}</div>
            <Link className="btn btn-primary" style={{ width: '100%', marginTop: '15px' }} href="/checkout">
              Proceed to Checkout
            </Link>
          </aside>
        </div>
      )}
    </main>
  );
}
