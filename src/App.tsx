import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import type { ReactNode } from 'react';
import { brand } from './config/brand';
import { money, products } from './data/products';
import type { Product, Shape } from './data/products';
import FrameArt from './components/FrameArt';
import Dialog from './components/Dialog';

const reveal = { hidden: { opacity: 0, y: 22 }, visible: { opacity: 1, y: 0 } };
function Reveal({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <motion.div className={className} variants={reveal} initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.12 }} transition={{ duration: 0.65 }}>{children}</motion.div>;
}
export default function App() {
  const [filter, setFilter] = useState<Shape | 'All'>('All');
  const [selected, setSelected] = useState<Product | null>(null);
  const [dialog, setDialog] = useState<'fit' | 'policy' | 'menu' | null>(null);
  const [tint, setTint] = useState('Natural');
  const visible = products.filter(product => filter === 'All' || product.shape === filter);
  const browse = (shape: Shape | 'All') => { setFilter(shape); document.getElementById('shop')?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' }); };
  return <>
    <div className="notice">Design preview · Sample products and prices</div>
    <header className="header"><div className="header-inner">
      <button className="mobile-menu text-button" onClick={() => setDialog('menu')}>Menu</button>
      <a href="#home" className="brand" aria-label={`${brand.name} home`}>{brand.name.toUpperCase()}<span>{brand.attribution}</span></a>
      <nav aria-label="Main navigation"><a href="#shop">Shop</a><a href="#lens-guide">Lens guide</a><a href="#visit">Visit Pure Vision</a></nav>
      <button className="text-button fit-link" onClick={() => setDialog('fit')}>Find your fit</button>
    </div></header>
    <main id="home">
      <section className="hero container" aria-labelledby="hero-title">
        <div className="hero-art"><motion.div className="sun" initial={{ scale: 0.85, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 1.2 }}/><motion.div className="hero-frame" initial={{ opacity: 0, y: 35, rotate: -5 }} animate={{ opacity: 1, y: 0, rotate: 0 }} transition={{ duration: 1.1, delay: 0.15 }}><FrameArt label="Illustrative onyx sunglasses; sample design"/></motion.div><span className="art-caption">A study in shade · Illustrative artwork</span><span className="vertical-label">DAYNERA / EVERYDAY LIGHT</span></div>
        <motion.div className="hero-copy" initial="hidden" animate="visible" transition={{ staggerChildren: 0.14 }}>
          <motion.p variants={reveal} className="eyebrow">A new point of view</motion.p>
          <motion.h1 variants={reveal} id="hero-title">Made for your<br/>everyday <em>light.</em></motion.h1>
          <motion.p variants={reveal} className="intro">Easy shapes. Considered details. Find the frames that feel like you.</motion.p>
          <motion.div variants={reveal} className="hero-actions"><a className="button primary" href="#shop">Explore sunglasses</a><button className="underlined" onClick={() => setDialog('fit')}>Find your fit</button></motion.div>
          <motion.p variants={reveal} className="hero-note">DAYNERA · {brand.attribution.toUpperCase()}</motion.p>
        </motion.div>
      </section>
      <section className="collections container" aria-label="Explore frame shapes">
        {(['Square', 'Round', 'Aviator'] as Shape[]).map((shape, index) => <Reveal key={shape}><button className={`collection collection-${index}`} onClick={() => browse(shape)}><div className="collection-art"><FrameArt shape={shape} colour={['#202923','#795433','#96754c'][index]}/></div><span><strong>{shape === 'Square' ? 'Everyday angles' : shape === 'Round' ? 'Softer lines' : 'Open horizons'}</strong><small>{shape} frames</small></span></button></Reveal>)}
      </section>
      <section id="shop" className="section container" aria-labelledby="shop-title">
        <Reveal className="section-heading"><div><p className="eyebrow">The opening edit</p><h2 id="shop-title">Your next everyday pair.</h2></div><p>Four frames. Fresh possibilities.<br/>One fresh perspective.</p></Reveal>
        <div className="filters" role="group" aria-label="Filter frames by shape">{(['All', 'Square', 'Round', 'Aviator'] as const).map(shape => <button key={shape} aria-pressed={filter === shape} onClick={() => setFilter(shape)}>{shape === 'All' ? 'All frames' : shape}</button>)}</div>
        <p className="sr-only" role="status">{visible.length} sample frames shown</p>
        <motion.div layout className="product-grid"><AnimatePresence mode="popLayout">{visible.map(product => <motion.article layout key={product.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8 }} transition={{ duration: 0.25 }} className="product-card"><button className="product-image" style={{ background: product.background }} onClick={() => setSelected(product)} aria-label={`View ${product.name} in ${product.colour}`}><FrameArt colour={product.hex} shape={product.shape} label={`${product.name} sample frame illustration`}/><span className="view-label">View frame</span></button><div className="product-title"><h3><button className="text-button" onClick={() => setSelected(product)}>{product.name}</button></h3><span>{money(product.price)}</span></div><p>{product.colour} · {product.fit} fit</p><span className="sample-label">Sample price</span></motion.article>)}</AnimatePresence></motion.div>
      </section>
      <section id="lens-guide" className="lens-section" aria-labelledby="lens-title"><div className="container lens-layout"><Reveal><p className="eyebrow">See the mood shift</p><h2 id="lens-title">Same view.<br/>A different feeling.</h2><p>Explore how a tint can change the appearance of a scene.</p><div className="tint-buttons" role="group" aria-label="Illustrative lens tint">{['Natural','Smoke','Amber'].map(value => <button aria-pressed={tint === value} key={value} onClick={() => setTint(value)}>{value}</button>)}</div><p className="disclaimer">Simulated tint preview. Actual lens appearance may vary. This does not demonstrate UV protection or polarization.</p></Reveal><div className={`landscape tint-${tint.toLowerCase()}`} role="img" aria-label={`Illustrative coastal landscape with ${tint.toLowerCase()} tint`}><div className="landscape-sun"/><div className="sea"/><div className="hill hill-back"/><div className="hill hill-front"/><span>{tint} · simulated view</span></div></div></section>
      <section className="section container fit-section"><Reveal><p className="eyebrow">Good style starts with a good fit</p><h2>Find your kind of frame.</h2><p>Width, bridge and temple length all play a part. Get to know the measurements before choosing your pair.</p><button className="button primary" onClick={() => setDialog('fit')}>Explore the fit guide</button></Reveal><Reveal className="fit-art"><FrameArt label="Front view frame measurement illustration"/><div className="measurement"><span>Frame width</span></div></Reveal></section>
      <section id="visit" className="support-section"><Reveal className="container"><p className="eyebrow">Online discovery. A familiar face.</p><h2>{brand.name}, {brand.attribution.toLowerCase()}.</h2><p>A proposed online collection supported by the Pure Vision shop.</p><p className="support-note">Shop address, contact details, try-on and pickup services awaiting confirmation.</p></Reveal></section>
    </main>
    <footer className="container"><a href="#home" className="brand">{brand.name.toUpperCase()}<span>{brand.attribution}</span></a><div><a href="#shop">Explore frames</a><button className="text-button" onClick={() => setDialog('policy')}>Delivery & returns</button><button className="text-button" onClick={() => setDialog('policy')}>Privacy</button></div><p>Design preview. No orders or payments.</p></footer>
    {selected && <Dialog title={`${selected.name} · ${selected.colour}`} close={() => setSelected(null)}><div className="detail-art" style={{ background: selected.background }}><FrameArt colour={selected.hex} shape={selected.shape}/></div><p>{selected.shape} frame · {selected.fit} fit (sample)</p><p className="detail-price">{money(selected.price)} <small>Sample price</small></p><p>Illustrative product only. Stock, measurements, lens specifications and included items awaiting shop confirmation.</p><button className="button primary" onClick={() => setSelected(null)}>Continue exploring</button></Dialog>}
    {dialog === 'fit' && <Dialog title="A little guide to a better fit" close={() => setDialog(null)}><p>Compare a comfortable pair you own with the measurements of a new frame.</p><dl><dt>Frame width</dt><dd>The total width across the front. Narrow, regular and wide are relative fit descriptions; exact measurements matter.</dd><dt>Lens width</dt><dd>The horizontal width of one lens.</dd><dt>Bridge</dt><dd>The space between the lenses that sits across your nose.</dd><dt>Temple length</dt><dd>The length of the arms that rest over your ears.</dd></dl><p>Exact product measurements and in-shop fitting availability are awaiting confirmation.</p></Dialog>}
    {dialog === 'policy' && <Dialog title="Policy details pending" close={() => setDialog(null)}><p>Policy details awaiting shop confirmation. This preview does not accept orders, payments or personal information.</p></Dialog>}
    {dialog === 'menu' && <Dialog title="Explore Daynera" close={() => setDialog(null)}><nav className="mobile-nav" aria-label="Mobile navigation">{[['Shop','#shop'],['Lens guide','#lens-guide'],['Visit Pure Vision','#visit']].map(([label,link]) => <a href={link} key={link} onClick={() => setDialog(null)}>{label}</a>)}</nav></Dialog>}
  </>;
}
