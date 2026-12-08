-- Mobilee Qatar Seed Data

INSERT INTO categories (name, slug, icon, image_url, sort_order, is_active) VALUES
  ('Mobiles', 'mobiles', '📱', 'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=240', 1, TRUE),
  ('Accessories', 'accessories', '🎧', 'https://images.unsplash.com/photo-1606220945770-b5b6c2c55bf1?w=240', 2, TRUE),
  ('Electronics', 'electronics', '💻', 'https://images.unsplash.com/photo-1585386959984-a4155224a1ad?w=240', 3, TRUE),
  ('Audio', 'audio', '♫', 'https://images.unsplash.com/photo-1583394838336-acd977736f90?w=240', 4, TRUE),
  ('Wearables', 'wearables', '⌚', 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=240', 5, TRUE),
  ('Services', 'services', '🛠️', 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=240', 6, TRUE)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO products (category_id, name, slug, subtitle, description, price, old_price, discount_percent, rating, reviews_count, image_url, stock, is_flash_deal, is_active) VALUES
  ((SELECT id FROM categories WHERE slug='mobiles'), 'Galaxy Smartphone 128GB', 'galaxy-smartphone-128gb', '6.3" Display | 5G | Dual SIM', 'Sleek 5G smartphone with crisp OLED display, 128GB storage, and all-day battery life.', 749, 999, 25, 4.8, 2416, 'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=500', 25, TRUE, TRUE),
  ((SELECT id FROM categories WHERE slug='accessories'), 'Wireless Earbuds Pro', 'wireless-earbuds-pro', 'Active Noise Cancellation | USB-C', 'Crystal-clear wireless audio with compact charging case and fast pairing.', 99, 165, 40, 4.7, 1983, 'https://images.unsplash.com/photo-1606220945770-b5b6c2c55bf1?w=500', 40, TRUE, TRUE),
  ((SELECT id FROM categories WHERE slug='wearables'), 'Smart Watch Series 8', 'smart-watch-series-8', 'AMOLED | Fitness & Heart Rate', 'Track workouts, notifications, and health metrics with a bright always-on display.', 149, 229, 35, 4.6, 1205, 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500', 30, TRUE, TRUE),
  ((SELECT id FROM categories WHERE slug='audio'), 'Wireless Headphones', 'wireless-headphones', 'Over-Ear | 40h Battery', 'Rich studio-grade sound with comfortable memory-foam ear cushions.', 199, 285, 30, 4.7, 890, 'https://images.unsplash.com/photo-1583394838336-acd977736f90?w=500', 18, TRUE, TRUE),
  ((SELECT id FROM categories WHERE slug='mobiles'), 'Premium Smartphone 256GB', 'premium-smartphone-256gb', '6.3" Display | 5G | Pro Camera System', 'Flagship performance, pro triple-camera system, and 256GB storage.', 2499, 2799, 11, 4.9, 520, 'https://images.unsplash.com/photo-1592899677977-9c10ca588bbd?w=500', 12, FALSE, TRUE),
  ((SELECT id FROM categories WHERE slug='accessories'), 'Studio Wireless Headset', 'studio-wireless-headset', 'Low-Latency Bluetooth | Mic', 'Clear voice calls and immersive audio for work and entertainment.', 329, 399, 18, 4.8, 316, 'https://images.unsplash.com/photo-1546435770-a3e426bf472b?w=500', 15, FALSE, TRUE),
  ((SELECT id FROM categories WHERE slug='electronics'), 'Portable Bluetooth Speaker', 'portable-bluetooth-speaker', '360 Sound | Water Resistant', 'Compact wireless speaker with deep bass and 12-hour playtime.', 189, 249, 25, 4.5, 205, 'https://images.unsplash.com/photo-1585386959984-a4155224a1ad?w=500', 22, TRUE, TRUE),
  ((SELECT id FROM categories WHERE slug='accessories'), 'Fast Charge Power Bank', 'fast-charge-power-bank', '20,000mAh | 22.5W USB-C PD', 'Keep your phone and earbuds charged on the go across Qatar.', 119, 185, 35, 4.7, 178, 'https://images.unsplash.com/photo-1580910051074-3eb694886505?w=500', 50, TRUE, TRUE),
  ((SELECT id FROM categories WHERE slug='services'), 'Screen Replacement Service', 'screen-replacement-service', 'Same-Day Repair | Warranty Included', 'Professional smartphone display replacement using quality parts.', 199, 250, 20, 4.9, 412, 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=500', 99, FALSE, TRUE),
  ((SELECT id FROM categories WHERE slug='services'), 'Battery Replacement Service', 'battery-replacement-service', 'Quick Service | Genuine Cells', 'Restore full battery health for major smartphone models.', 129, 160, 19, 4.8, 289, 'https://images.unsplash.com/photo-1597740985671-2a8a3b80502e?w=500', 99, FALSE, TRUE)
ON CONFLICT (slug) DO NOTHING;
