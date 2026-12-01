export type Shape = 'Square' | 'Round' | 'Aviator';
export const products = [
  { id: 'dune-onyx', name: 'Dune', colour: 'Onyx', hex: '#202923', shape: 'Square' as Shape, fit: 'Regular', price: 149900, background: '#e8e3d7' },
  { id: 'sol-honey', name: 'Sol', colour: 'Honey', hex: '#795433', shape: 'Round' as Shape, fit: 'Narrow', price: 179900, background: '#e9dbc6' },
  { id: 'rove-olive', name: 'Rove', colour: 'Olive', hex: '#56634a', shape: 'Square' as Shape, fit: 'Wide', price: 189900, background: '#dce1d4' },
  { id: 'aero-gold', name: 'Aero', colour: 'Brushed gold', hex: '#96754c', shape: 'Aviator' as Shape, fit: 'Regular', price: 199900, background: '#e6e0d8' },
];
export type Product = typeof products[number];
export const money = (paise: number) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(paise / 100);
