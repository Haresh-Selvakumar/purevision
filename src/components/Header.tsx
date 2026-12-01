import { useEffect, useState } from 'react';
import { brand } from '../config/brand';
import { collections, products, shapes } from '../data/products';
import { useShop } from '../context/ShopContext';
import Dialog from './Dialog';
import Icon from './Icon';
export default function Header({ route }: { route: string }) {
  const [mega, setMega] = useState(false);
  const [overlay, setOverlay] = useState<'menu' | 'search' | null>(null);
  const [query, setQuery] = useState('');
  const { count, wishlist, setBagOpen } = useShop();
  useEffect(() => { setMega(false); setOverlay(null); }, [route]);
  const close = () => { setMega(false); setOverlay(null); };
  const results = products.filter(product => `${product.name} ${product.colour} ${product.shape} ${product.collection}`.toLowerCase().includes(query.trim().toLowerCase()));
  return <>
    <a className="skip-link" href="#main-content" onClick={event => { event.preventDefault(); const main = document.getElementById('main-content'); main?.focus(); main?.scrollIntoView(); }}>Skip to content</a>
    <div className="announcement"><span>DAYNERA BY PURE VISION</span><span>Design preview · Sample products & prices</span><a href="#/stores">Meet us in store</a></div>
    <header className="header" onKeyDown={event => { if (event.key === 'Escape') setMega(false); }}>
      <div className="header-inner">
        <button className="icon-button mobile-menu" aria-label="Open navigation menu" onClick={() => setOverlay('menu')}><Icon name="menu"/></button>
        <nav className="desktop-nav" aria-label="Main navigation"><button aria-expanded={mega} aria-controls="shop-menu" onClick={() => setMega(!mega)}>Shop <span className="chevron"/></button><a href="#/collections">Collections</a><a href="#/story">Our story</a><a href="#/stores">Stores</a></nav>
        <a href="#/" className="brand" aria-label={`${brand.name} home`}>{brand.name.toUpperCase()}<span>{brand.attribution}</span></a>
        <div className="header-actions"><button className="icon-button" aria-label="Search frames" onClick={() => { setMega(false); setOverlay('search'); }}><Icon name="search"/></button><a className="icon-button account-link" href="#/account" aria-label="Account"><Icon name="user"/></a><a className="icon-button" href="#/wishlist" aria-label={`Wishlist, ${wishlist.length} saved frames`}><Icon name="heart"/>{wishlist.length > 0 && <span className="badge">{wishlist.length}</span>}</a><button className="icon-button" aria-label={`Open bag, ${count} items`} onClick={() => { close(); setBagOpen(true); }}><Icon name="bag"/>{count > 0 && <span className="badge">{count}</span>}</button></div>
      </div>
      {mega && <div id="shop-menu" className="mega-menu"><div><p className="eyebrow">Start here</p><a href="#/shop" onClick={close}>All sunglasses</a><a href="#/shop?sort=newest" onClick={close}>New in</a><a href="#/wishlist" onClick={close}>Your saved frames</a><a href="#/fit-guide" onClick={close}>Find your fit</a></div><div><p className="eyebrow">Find your shape</p>{shapes.map(shape => <a key={shape} onClick={close} href={`#/shop?shape=${encodeURIComponent(shape)}`}>{shape}</a>)}</div><div><p className="eyebrow">The collections</p>{collections.map(collection => <a key={collection} onClick={close} href={`#/shop?collection=${encodeURIComponent(collection)}`}>{collection}</a>)}<a href="#/lens-guide" onClick={close}>Explore lens tints</a></div><a href="#/shop?collection=Colour%20Club" onClick={close} className="menu-feature"><span>Colour outside<br/>the lines.</span><small>Discover Colour Club</small></a><button className="icon-button mega-close" aria-label="Close shop menu" onClick={close}><Icon name="close"/></button></div>}
    </header>
    {overlay === 'search' && <Dialog title="Find your next pair" close={close}><label className="field">Search frames<input autoFocus value={query} onChange={event => setQuery(event.target.value)} placeholder="Try square, cobalt or Dune" type="search"/></label><p className="muted" role="status">{results.length} sample variants</p><div className="search-results">{results.map(product => <a key={product.id} href={`#/product/${product.id}`} onClick={close}><span>{product.name} · {product.colour}</span><small>{product.shape}</small></a>)}</div>{results.length === 0 && <p>No matching frames. Try a different shape or colour.</p>}<a className="button primary" href={`#/shop?q=${encodeURIComponent(query)}`} onClick={close}>View all results</a></Dialog>}
    {overlay === 'menu' && <Dialog title="Explore Daynera" close={close}><nav className="mobile-nav" aria-label="Mobile navigation"><a href="#/shop" onClick={close}>All sunglasses</a><a href="#/shop?sort=newest" onClick={close}>New in</a><a href="#/collections" onClick={close}>Collections</a><details><summary>Shop by shape</summary>{shapes.map(shape => <a key={shape} href={`#/shop?shape=${encodeURIComponent(shape)}`} onClick={close}>{shape}</a>)}</details><a href="#/fit-guide" onClick={close}>Fit guide</a><a href="#/lens-guide" onClick={close}>Lens guide</a><a href="#/stores" onClick={close}>Visit Pure Vision</a><a href="#/story" onClick={close}>Our story</a><a href="#/help" onClick={close}>Help & FAQs</a><a href="#/track-order" onClick={close}>Track an order</a><a href="#/account" onClick={close}>Account</a></nav></Dialog>}
  </>;
}
