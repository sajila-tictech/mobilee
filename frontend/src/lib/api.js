export const API_BASE =
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/public';

export const WHATSAPP_NUMBER =
  process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '919995715997';

export const FALLBACK_CATEGORIES = [
  { id: 1, name: 'Mobiles', slug: 'mobiles', icon: '📱', image_url: 'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=240' },
  { id: 2, name: 'Accessories', slug: 'accessories', icon: '🎧', image_url: 'https://images.unsplash.com/photo-1606220945770-b5b6c2c55bf1?w=240' },
  { id: 3, name: 'Electronics', slug: 'electronics', icon: '💻', image_url: 'https://images.unsplash.com/photo-1585386959984-a4155224a1ad?w=240' },
  { id: 4, name: 'Audio', slug: 'audio', icon: '♫', image_url: 'https://images.unsplash.com/photo-1583394838336-acd977736f90?w=240' },
  { id: 5, name: 'Wearables', slug: 'wearables', icon: '⌚', image_url: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=240' },
  { id: 6, name: 'Services', slug: 'services', icon: '🛠️', image_url: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=240' }
];

export const FALLBACK_PRODUCTS = [
  { id: 1, category_id: 1, category_name: 'Mobiles', name: 'Galaxy Smartphone 128GB', subtitle: '6.3" Display | 5G | Dual SIM', description: 'Sleek 5G smartphone with crisp OLED display and all-day battery life.', price: 749, old_price: 999, discount_percent: 25, rating: 4.8, reviews_count: 2416, image_url: 'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=500', stock: 25, is_flash_deal: true },
  { id: 2, category_id: 2, category_name: 'Accessories', name: 'Wireless Earbuds Pro', subtitle: 'Active Noise Cancellation | USB-C', description: 'Crystal-clear wireless audio with compact charging case.', price: 99, old_price: 165, discount_percent: 40, rating: 4.7, reviews_count: 1983, image_url: 'https://images.unsplash.com/photo-1606220945770-b5b6c2c55bf1?w=500', stock: 40, is_flash_deal: true },
  { id: 3, category_id: 5, category_name: 'Wearables', name: 'Smart Watch Series 8', subtitle: 'AMOLED | Fitness & Heart Rate', description: 'Track workouts, notifications, and health metrics.', price: 149, old_price: 229, discount_percent: 35, rating: 4.6, reviews_count: 1205, image_url: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500', stock: 30, is_flash_deal: true },
  { id: 4, category_id: 4, category_name: 'Audio', name: 'Wireless Headphones', subtitle: 'Over-Ear | 40h Battery', description: 'Rich studio-grade sound with comfortable ear cushions.', price: 199, old_price: 285, discount_percent: 30, rating: 4.7, reviews_count: 890, image_url: 'https://images.unsplash.com/photo-1583394838336-acd977736f90?w=500', stock: 18, is_flash_deal: true },
  { id: 5, category_id: 1, category_name: 'Mobiles', name: 'Premium Smartphone 256GB', subtitle: '6.3" Display | 5G | Pro Camera System', description: 'Flagship performance, pro triple-camera system, and 256GB storage.', price: 2499, old_price: 2799, discount_percent: 11, rating: 4.9, reviews_count: 520, image_url: 'https://images.unsplash.com/photo-1592899677977-9c10ca588bbd?w=500', stock: 12, is_flash_deal: false },
  { id: 6, category_id: 2, category_name: 'Accessories', name: 'Studio Wireless Headset', subtitle: 'Low-Latency Bluetooth | Mic', description: 'Clear voice calls and immersive audio.', price: 329, old_price: 399, discount_percent: 18, rating: 4.8, reviews_count: 316, image_url: 'https://images.unsplash.com/photo-1546435770-a3e426bf472b?w=500', stock: 15, is_flash_deal: false },
  { id: 7, category_id: 3, category_name: 'Electronics', name: 'Portable Bluetooth Speaker', subtitle: '360 Sound | Water Resistant', description: 'Compact wireless speaker with deep bass and 12-hour playtime.', price: 189, old_price: 249, discount_percent: 25, rating: 4.5, reviews_count: 205, image_url: 'https://images.unsplash.com/photo-1585386959984-a4155224a1ad?w=500', stock: 22, is_flash_deal: true },
  { id: 8, category_id: 2, category_name: 'Accessories', name: 'Fast Charge Power Bank', subtitle: '20,000mAh | 22.5W USB-C PD', description: 'Keep your phone and earbuds charged on the go across Qatar.', price: 119, old_price: 185, discount_percent: 35, rating: 4.7, reviews_count: 178, image_url: 'https://images.unsplash.com/photo-1580910051074-3eb694886505?w=500', stock: 50, is_flash_deal: true },
  { id: 9, category_id: 6, category_name: 'Services', name: 'Screen Replacement Service', subtitle: 'Same-Day Repair | Warranty Included', description: 'Professional smartphone display replacement using quality parts.', price: 199, old_price: 250, discount_percent: 20, rating: 4.9, reviews_count: 412, image_url: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=500', stock: 99, is_flash_deal: false },
  { id: 10, category_id: 6, category_name: 'Services', name: 'Battery Replacement Service', subtitle: 'Quick Service | Genuine Cells', description: 'Restore full battery health for major smartphone models.', price: 129, old_price: 160, discount_percent: 19, rating: 4.8, reviews_count: 289, image_url: 'https://images.unsplash.com/photo-1597740985671-2a8a3b80502e?w=500', stock: 99, is_flash_deal: false }
];

export async function fetchCategories() {
  try {
    const res = await fetch(`${API_BASE}/categories`, { cache: 'no-store' });
    if (!res.ok) throw new Error('API error');
    return await res.json();
  } catch {
    return FALLBACK_CATEGORIES;
  }
}

export async function fetchProducts(params = {}) {
  try {
    const qs = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== '' && v !== 'All') qs.set(k, String(v));
    });
    const res = await fetch(`${API_BASE}/products?${qs.toString()}`, { cache: 'no-store' });
    if (!res.ok) throw new Error('API error');
    return await res.json();
  } catch {
    return FALLBACK_PRODUCTS.filter((p) => {
      if (params.category && params.category !== 'All' && p.category_name.toLowerCase() !== String(params.category).toLowerCase()) return false;
      if (params.q && !p.name.toLowerCase().includes(String(params.q).toLowerCase())) return false;
      if (params.flash === '1' && !p.is_flash_deal) return false;
      return true;
    });
  }
}

export async function fetchProductById(id) {
  try {
    const res = await fetch(`${API_BASE}/products/${id}`, { cache: 'no-store' });
    if (!res.ok) throw new Error('API error');
    return await res.json();
  } catch {
    return FALLBACK_PRODUCTS.find((p) => String(p.id) === String(id)) || FALLBACK_PRODUCTS[0];
  }
}
