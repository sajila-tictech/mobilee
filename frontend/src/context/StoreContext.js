'use client';

import { createContext, useContext, useEffect, useState } from 'react';

const StoreContext = createContext(null);

export function StoreProvider({ children }) {
  const [cart, setCart] = useState({});
  const [wishlist, setWishlist] = useState([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      setCart(JSON.parse(localStorage.getItem('mobileeCart') || '{}'));
      setWishlist(JSON.parse(localStorage.getItem('mobileeWishlist') || '[]'));
    } catch {
      // ignore invalid storage
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (ready) localStorage.setItem('mobileeCart', JSON.stringify(cart));
  }, [cart, ready]);

  useEffect(() => {
    if (ready) localStorage.setItem('mobileeWishlist', JSON.stringify(wishlist));
  }, [wishlist, ready]);

  const addToCart = (id, qty = 1) => {
    const key = String(id);
    setCart((prev) => ({ ...prev, [key]: (prev[key] || 0) + qty }));
  };

  const changeCart = (id, delta) => {
    const key = String(id);
    setCart((prev) => {
      const next = { ...prev };
      const qty = (next[key] || 0) + delta;
      if (qty <= 0) delete next[key];
      else next[key] = qty;
      return next;
    });
  };

  const clearCart = () => setCart({});

  const toggleWishlist = (id) => {
    const key = String(id);
    setWishlist((prev) =>
      prev.includes(key) ? prev.filter((item) => item !== key) : [...prev, key]
    );
  };

  const cartCount = Object.values(cart).reduce((sum, n) => sum + Number(n || 0), 0);
  const wishlistCount = wishlist.length;

  return (
    <StoreContext.Provider
      value={{
        cart,
        wishlist,
        cartCount,
        wishlistCount,
        addToCart,
        changeCart,
        clearCart,
        toggleWishlist
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  return useContext(StoreContext);
}
