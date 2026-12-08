'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { API_BASE, FALLBACK_PRODUCTS, WHATSAPP_NUMBER, fetchProducts } from '@/lib/api';
import { useStore } from '@/context/StoreContext';

export default function CheckoutPage() {
  const { cart, clearCart } = useStore();
  const [products, setProducts] = useState(FALLBACK_PRODUCTS);
  const [deliveryFee, setDeliveryFee] = useState(null);
  const [payment, setPayment] = useState('Cash on Delivery');
  const [confirmed, setConfirmed] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    name: '',
    phone: '',
    email: '',
    area: 'Doha',
    address: '',
    notes: ''
  });

  useEffect(() => {
    fetchProducts().then(setProducts);
  }, []);

  const catalog = Object.fromEntries(products.map((p) => [String(p.id), p]));
  const ids = Object.keys(cart).filter((id) => catalog[id] && cart[id] > 0);
  const subtotal = ids.reduce((sum, id) => sum + Number(catalog[id].price) * cart[id], 0);
  const standardFee = subtotal >= 200 ? 0 : 15;
  const activeFee = deliveryFee === null ? standardFee : deliveryFee;
  const total = subtotal + activeFee;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    const deliveryLabel = activeFee === 25 ? 'Express Same-Day (Doha)' : 'Standard Delivery (1–2 Days)';
    const items = ids.map((id) => ({
      product_id: Number(id),
      name: catalog[id].name,
      qty: cart[id],
      price: Number(catalog[id].price)
    }));

    let orderNo = `MQ-${Math.floor(100000 + Math.random() * 900000)}`;
    try {
      const res = await fetch(`${API_BASE}/orders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customer_name: form.name,
          phone: form.phone,
          email: form.email,
          area: form.area,
          address: form.address,
          notes: form.notes,
          delivery_method: deliveryLabel,
          delivery_fee: activeFee,
          payment_method: payment,
          items,
          subtotal,
          total
        })
      });
      if (res.ok) {
        const saved = await res.json();
        if (saved.order_number) orderNo = saved.order_number;
      }
    } catch {
      // Fallback gracefully to WhatsApp even if backend is offline
    }

    const itemLines = items.map((it) => `- ${it.qty}x ${it.name} (QAR ${(it.price * it.qty).toLocaleString()})`).join('\n');
    const waText = [
      '*New Order - Mobilee Qatar*',
      `Order No: ${orderNo}`,
      '',
      '*Customer Details:*',
      `Name: ${form.name}`,
      `Phone: ${form.phone}`,
      `Email: ${form.email}`,
      `Area: ${form.area}, Qatar`,
      `Address: ${form.address}`,
      form.notes ? `Notes: ${form.notes}` : null,
      '',
      '*Order Items:*',
      itemLines,
      '',
      `Delivery: ${deliveryLabel} (${activeFee === 0 ? 'Free' : `QAR ${activeFee}`})`,
      `Payment: ${payment}`,
      `*Total: QAR ${total.toLocaleString()}*`
    ].filter(Boolean).join('\n');

    const waUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(waText)}`;
    window.open(waUrl, '_blank', 'noopener');
    clearCart();
    setConfirmed({ orderNo, name: form.name, area: form.area, payment, total, waUrl });
    setSubmitting(false);
  };

  return (
    <main className="page-wrap">
      <div className="breadcrumbs">
        <Link href="/">Home</Link>　›　<Link href="/cart">Shopping Cart</Link>　›　 Checkout
      </div>
      <div className="listing-title">
        <div>
          <p className="eyebrow">FAST &amp; SECURE CHECKOUT</p>
          <h1>Complete Your Order</h1>
          <p>Enter your Qatar delivery details and send your order to WhatsApp</p>
        </div>
      </div>

      {confirmed ? (
        <div className="checkout-card order-confirm">
          <div className="confirm-badge">✓</div>
          <h2>Order Confirmed!</h2>
          <p>Thank you, <b>{confirmed.name}</b>. Your order <b>{confirmed.orderNo}</b> has been saved.</p>
          <div className="confirm-meta">
            <div><small>Delivery Area</small><b>{confirmed.area}, Qatar</b></div>
            <div><small>Payment Method</small><b>{confirmed.payment}</b></div>
            <div><small>Total</small><b>QAR {confirmed.total.toLocaleString()}</b></div>
          </div>
          <div className="confirm-actions">
            <a className="btn btn-whatsapp" href={confirmed.waUrl} target="_blank" rel="noopener noreferrer">🟢 Send Order on WhatsApp</a>
            <Link className="btn btn-primary" href="/products">Continue Shopping</Link>
            <Link className="btn btn-yellow" href="/">Back to Home</Link>
          </div>
        </div>
      ) : !ids.length ? (
        <div className="empty-cart">
          <h2>Your cart is empty</h2>
          <p>Add some products to your cart before checking out.</p>
          <Link className="btn btn-primary" href="/products">Start Shopping</Link>
        </div>
      ) : (
        <div className="checkout-layout">
          <form className="checkout-card checkout-form" onSubmit={handleSubmit}>
            <h2>1. Delivery Details</h2>
            <div className="form-row">
              <label>Full Name<input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Ahmed Al-Mansoor" /></label>
              <label>Phone Number<input type="tel" required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+974 5000 0000" /></label>
            </div>
            <div className="form-row">
              <label>Email Address<input type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="you@example.com" /></label>
              <label>City / Area in Qatar
                <select value={form.area} onChange={(e) => setForm({ ...form, area: e.target.value })}>
                  {['Doha', 'Lusail', 'Al Wakrah', 'Al Rayyan', 'Al Khor', 'Umm Salal', 'Mesaieed'].map((a) => (
                    <option key={a} value={a}>{a}</option>
                  ))}
                </select>
              </label>
            </div>
            <label>Street, Zone &amp; Building / Villa<input required value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} placeholder="Zone, Street No., Building / Villa No." /></label>
            <label>Delivery Notes (Optional)<textarea rows={2} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="Landmark or preferred delivery time" /></label>
            <hr />
            <h2>2. Delivery Method</h2>
            <div className="radio-cards">
              <label className="radio-card">
                <input type="radio" name="delivery" checked={activeFee === standardFee} onChange={() => setDeliveryFee(standardFee)} />
                <span><b>Standard Delivery (1–2 Days)</b><small>{standardFee === 0 ? 'Free on orders QAR 200+' : 'QAR 15 across Qatar'}</small></span>
              </label>
              <label className="radio-card">
                <input type="radio" name="delivery" checked={activeFee === 25} onChange={() => setDeliveryFee(25)} />
                <span><b>Express Same-Day (Doha)</b><small>QAR 25 · Delivered today</small></span>
              </label>
            </div>
            <hr />
            <h2>3. Payment Method</h2>
            <div className="radio-cards">
              {['Cash on Delivery', 'Card on Delivery', 'Online Card (Demo)'].map((pm) => (
                <label className="radio-card" key={pm}>
                  <input type="radio" name="payment" checked={payment === pm} onChange={() => setPayment(pm)} />
                  <span><b>{pm}</b></span>
                </label>
              ))}
            </div>
            <button type="submit" disabled={submitting} className="btn btn-primary" style={{ width: '100%', marginTop: '8px' }}>
              {submitting ? 'Placing Order...' : 'Place Order & Send via WhatsApp →'}
            </button>
          </form>

          <aside className="checkout-card cart-summary">
            <h3>Order Summary</h3>
            <div className="order-items">
              {ids.map((id) => {
                const p = catalog[id];
                return (
                  <div className="order-item" key={id}>
                    <img src={p.image_url} alt={p.name} />
                    <div><b>{p.name}</b><small>Qty: {cart[id]} × QAR {Number(p.price).toLocaleString()}</small></div>
                    <strong>QAR {(Number(p.price) * cart[id]).toLocaleString()}</strong>
                  </div>
                );
              })}
            </div>
            <hr />
            <p>Subtotal <b style={{ float: 'right' }}>QAR {subtotal.toLocaleString()}</b></p>
            <p>Delivery <b style={{ float: 'right' }}>{activeFee === 0 ? 'Free' : `QAR ${activeFee}`}</b></p>
            <hr />
            <p>Total</p>
            <div className="total">QAR {total.toLocaleString()}</div>
            <p style={{ marginTop: '12px' }}><Link href="/cart" className="text-link">← Back to Cart</Link></p>
          </aside>
        </div>
      )}
    </main>
  );
}
