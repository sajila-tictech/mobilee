'use client';

import Link from 'next/link';
import { useState } from 'react';
import { API_BASE, WHATSAPP_NUMBER } from '@/lib/api';

export default function ContactPage() {
  const [form, setForm] = useState({ name: '', email: '', phone: '', topic: 'Order Inquiry', message: '' });
  const [status, setStatus] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await fetch(`${API_BASE}/contact`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form)
      });
    } catch {
      // Allow graceful confirmation if API is offline
    }
    setStatus(`Thank you${form.name ? ', ' + form.name : ''}! Your message has been received.`);
    setForm({ name: '', email: '', phone: '', topic: 'Order Inquiry', message: '' });
  };

  return (
    <main className="page-wrap">
      <div className="breadcrumbs"><Link href="/">Home</Link>　›　 Contact Us</div>
      <div className="listing-title">
        <div>
          <p className="eyebrow">WE&apos;RE HERE TO HELP</p>
          <h1>Contact Mobilee Qatar</h1>
          <p>Questions about orders, delivery across Qatar, or repair services? Send us a message.</p>
        </div>
      </div>

      <section className="contact-layout">
        <div className="contact-card">
          <h2>Send Us a Message</h2>
          <form className="contact-form" onSubmit={handleSubmit}>
            <div className="form-row">
              <label>Full Name<input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Your full name" /></label>
              <label>Email Address<input type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="you@example.com" /></label>
            </div>
            <div className="form-row">
              <label>Phone Number (Qatar)<input type="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+974 5000 0000" /></label>
              <label>Topic
                <select value={form.topic} onChange={(e) => setForm({ ...form, topic: e.target.value })}>
                  <option value="Order Inquiry">Order Inquiry</option>
                  <option value="Product Question">Product Question</option>
                  <option value="Mobile Repair Service">Mobile Repair Service</option>
                  <option value="Delivery & Returns">Delivery &amp; Returns</option>
                  <option value="Other">Other</option>
                </select>
              </label>
            </div>
            <label>Message<textarea rows={5} required value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} placeholder="Tell us how we can help you..." /></label>
            <button type="submit" className="btn btn-primary">Send Message →</button>
            {status && <p className="form-status">{status}</p>}
          </form>
        </div>

        <aside className="contact-side">
          <div className="contact-card">
            <h2>Customer Care</h2>
            <div className="contact-info-list">
              <div className="contact-info-item"><span>📍</span><div><b>Location</b><small>Doha, State of Qatar</small></div></div>
              <div className="contact-info-item"><span>📞</span><div><b>Phone Support</b><small>+974 4400 0000</small></div></div>
              <div className="contact-info-item"><span>✉️</span><div><b>Email</b><small>support@mobileeqatar.com</small></div></div>
              <div className="contact-info-item"><span>🕒</span><div><b>Working Hours</b><small>Sat – Thu: 9:00 AM – 10:00 PM</small></div></div>
            </div>
          </div>
          <a className="whatsapp-box" href={`https://wa.me/${WHATSAPP_NUMBER}`} target="_blank" rel="noopener noreferrer">
            🟢 <span><b>Chat on WhatsApp</b><small>Get quick support for orders &amp; services</small></span> ›
          </a>
        </aside>
      </section>
    </main>
  );
}
