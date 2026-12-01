export type Shape = 'Square' | 'Round' | 'Aviator' | 'Cat-eye';
export type Fit = 'Narrow' | 'Regular' | 'Wide';
export type Collection = 'Everyday' | 'Colour Club' | 'Signature';
export type Product = {
  id: string; model: string; name: string; colour: string; hex: string;
  shape: Shape; fit: Fit; price: number; background: string;
  collection: Collection; stock: number; date: string;
};
export const products: Product[] = [
  { id: 'dune-onyx', model: 'dune', name: 'Dune', colour: 'Onyx', hex: '#202923', shape: 'Square', fit: 'Regular', price: 149900, background: '#eaeaf3', collection: 'Everyday', stock: 5, date: '2026-11-01' },
  { id: 'dune-cobalt', model: 'dune', name: 'Dune', colour: 'Cobalt', hex: '#2948ac', shape: 'Square', fit: 'Regular', price: 159900, background: '#e2edff', collection: 'Colour Club', stock: 3, date: '2026-11-14' },
  { id: 'sol-honey', model: 'sol', name: 'Sol', colour: 'Honey', hex: '#996333', shape: 'Round', fit: 'Narrow', price: 179900, background: '#ffead0', collection: 'Everyday', stock: 4, date: '2026-11-03' },
  { id: 'sol-berry', model: 'sol', name: 'Sol', colour: 'Berry', hex: '#8f3159', shape: 'Round', fit: 'Narrow', price: 179900, background: '#f5dfed', collection: 'Colour Club', stock: 0, date: '2026-11-18' },
  { id: 'rove-olive', model: 'rove', name: 'Rove', colour: 'Olive', hex: '#56634a', shape: 'Square', fit: 'Wide', price: 189900, background: '#e6edcf', collection: 'Everyday', stock: 6, date: '2026-11-05' },
  { id: 'aero-gold', model: 'aero', name: 'Aero', colour: 'Brushed gold', hex: '#96754c', shape: 'Aviator', fit: 'Regular', price: 199900, background: '#f9e6ce', collection: 'Signature', stock: 2, date: '2026-11-09' },
  { id: 'muse-cherry', model: 'muse', name: 'Muse', colour: 'Cherry', hex: '#ab3d31', shape: 'Cat-eye', fit: 'Regular', price: 219900, background: '#ffddd4', collection: 'Colour Club', stock: 4, date: '2026-11-20' },
  { id: 'muse-ink', model: 'muse', name: 'Muse', colour: 'Ink', hex: '#24263f', shape: 'Cat-eye', fit: 'Regular', price: 229900, background: '#e7e4fc', collection: 'Signature', stock: 3, date: '2026-11-22' },
];
export const shapes: Shape[] = ['Square', 'Round', 'Aviator', 'Cat-eye'];
export const collections: Collection[] = ['Everyday', 'Colour Club', 'Signature'];
export const money = (paise: number) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(paise / 100);
