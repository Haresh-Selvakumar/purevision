import { createContext, useContext, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { products } from '../data/products';
import { normaliseCart, subtotal, updateQuantity } from '../lib/cart';
import type { CartItem } from '../lib/cart';
const CART_KEY = 'daynera-bag-v1';
const WISH_KEY = 'daynera-wishlist-v1';
const read = (key: string): unknown => { try { return JSON.parse(localStorage.getItem(key) || 'null'); } catch { return null; } };
function useShopState() {
  const [cart, setCart] = useState<CartItem[]>(() => normaliseCart(read(CART_KEY)));
  const [wishlist, setWishlist] = useState<string[]>(() => {
    const value = read(WISH_KEY);
    return Array.isArray(value) ? [...new Set(value.filter(id => typeof id === 'string' && products.some(product => product.id === id)))] : [];
  });
  const [bagOpen, setBagOpen] = useState(false);
  const [message, setMessage] = useState('');
  useEffect(() => { try { localStorage.setItem(CART_KEY, JSON.stringify(cart)); } catch { /* Continue in memory when storage is blocked. */ } }, [cart]);
  useEffect(() => { try { localStorage.setItem(WISH_KEY, JSON.stringify(wishlist)); } catch { /* Continue in memory. */ } }, [wishlist]);
  useEffect(() => { if (!message) return; const timer = setTimeout(() => setMessage(''), 3500); return () => clearTimeout(timer); }, [message]);
  const changeQuantity = (id: string, quantity: number) => setCart(current => updateQuantity(current, id, quantity));
  const add = (id: string) => {
    const product = products.find(product => product.id === id);
    if (!product || product.stock < 1) return;
    setCart(current => updateQuantity(current, id, (current.find(item => item.id === id)?.quantity || 0) + 1));
    setBagOpen(true);
  };
  const toggleWish = (id: string) => {
    if (!products.some(product => product.id === id)) return;
    setWishlist(current => current.includes(id) ? current.filter(item => item !== id) : [...current, id]);
  };
  return { cart, wishlist, toggleWish, changeQuantity, add, bagOpen, setBagOpen, message, setMessage,
    total: subtotal(cart), count: cart.reduce((sum, item) => sum + item.quantity, 0), clear: () => setCart([]) };
}
type Shop = ReturnType<typeof useShopState>;
const ShopContext = createContext<Shop | null>(null);
export function ShopProvider({ children }: { children: ReactNode }) { const value = useShopState(); return <ShopContext.Provider value={value}>{children}</ShopContext.Provider>; }
export function useShop() { const value = useContext(ShopContext); if (!value) throw Error('ShopProvider required'); return value; }
