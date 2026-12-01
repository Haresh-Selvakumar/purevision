import { products } from '../data/products.ts';
export type CartItem = { id: string; quantity: number };
export function normaliseCart(value: unknown): CartItem[] {
  if (!Array.isArray(value)) return [];
  const merged = new Map<string, number>();
  for (const item of value) {
    if (!item || typeof item !== 'object' || typeof item.id !== 'string' || !Number.isSafeInteger(item.quantity) || item.quantity <= 0) continue;
    const product = products.find(product => product.id === item.id);
    if (!product || product.stock < 1) continue;
    merged.set(item.id, Math.min(product.stock, (merged.get(item.id) || 0) + item.quantity));
  }
  return [...merged].map(([id, quantity]) => ({ id, quantity }));
}
export const subtotal = (items: CartItem[]) => normaliseCart(items).reduce((sum, item) => sum + products.find(product => product.id === item.id)!.price * item.quantity, 0);
export function updateQuantity(items: CartItem[], id: string, quantity: number): CartItem[] {
  const remaining = items.filter(item => item.id !== id);
  return normaliseCart(quantity > 0 ? [...remaining, { id, quantity }] : remaining);
}
