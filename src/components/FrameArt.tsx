import { useId } from 'react';
import type { Shape } from '../data/products';

export default function FrameArt({ colour = '#202923', shape = 'Square', label = 'Illustrative sunglasses' }: { colour?: string; shape?: Shape; label?: string }) {
  const gradient = useId();
  const rounded = shape === 'Round' ? 65 : shape === 'Aviator' ? 48 : shape === 'Cat-eye' ? 35 : 23;
  return <svg viewBox="0 0 520 280" role="img" aria-label={label}>
    <defs><linearGradient id={gradient} x1="0" y1="0" x2="0.8" y2="1"><stop stopColor="#8e9c87"/><stop offset="1" stopColor="#27362d"/></linearGradient></defs>
    <g transform="rotate(-9 260 140)">
      <path d="M65 99 22 54q-9-11 6-13l167 18M455 99l43-45q9-11-6-13L325 59" fill="none" stroke={colour} strokeWidth={shape === 'Aviator' ? 6 : 13} strokeLinecap="round"/>
      <path d="M222 118q38-28 76 0" fill="none" stroke={colour} strokeWidth={shape === 'Aviator' ? 6 : 13}/>
      <rect x="61" y="88" width="165" height="124" rx={rounded} fill={`url(#${gradient})`} stroke={colour} strokeWidth={shape === 'Aviator' ? 5 : 15}/>
      <rect x="294" y="88" width="165" height="124" rx={rounded} fill={`url(#${gradient})`} stroke={colour} strokeWidth={shape === 'Aviator' ? 5 : 15}/>
      <path d="m82 112 115-8M315 112l115-8" stroke="#f6f3ec" opacity=".24" strokeWidth="4" strokeLinecap="round"/>
      <path d="M53 109h15m384 0h15" stroke="#b38b5a" strokeWidth="5"/>
    </g>
  </svg>;
}
