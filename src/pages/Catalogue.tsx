import { useState } from 'react';
import { collections, products, shapes } from '../data/products';
import type { Fit } from '../data/products';
import { useShop } from '../context/ShopContext';
import ProductCard from '../components/ProductCard';
export default function Catalogue({ params, saved = false }: { params: URLSearchParams; saved?: boolean }) {
  const { wishlist } = useShop();
  const [query, setQuery] = useState(params.get('q') || '');
  const [shape, setShape] = useState(params.get('shape') || 'All');
  const [collection, setCollection] = useState(params.get('collection') || 'All');
  const [fit, setFit] = useState('All');
  const [price, setPrice] = useState('All');
  const [sort, setSort] = useState(params.get('sort') || 'featured');
  const [inStock, setInStock] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const filtered = products.filter(product => (!saved || wishlist.includes(product.id)) && (shape === 'All' || product.shape === shape) && (collection === 'All' || product.collection === collection) && (fit === 'All' || product.fit === fit) && (price === 'All' || product.price <= Number(price)) && (!inStock || product.stock > 0) && `${product.name} ${product.colour} ${product.shape} ${product.collection}`.toLowerCase().includes(query.toLowerCase().trim())).sort((a,b) => sort === 'low' ? a.price-b.price : sort === 'high' ? b.price-a.price : sort === 'newest' ? b.date.localeCompare(a.date) : products.indexOf(a)-products.indexOf(b));
  const clear = () => { setQuery(''); setShape('All'); setCollection('All'); setFit('All'); setPrice('All'); setInStock(false); };
  return <div className="page container"><div className="breadcrumb"><a href="#/">Home</a> / {saved ? 'Saved frames' : 'Sunglasses'}</div><div className="catalogue-heading"><div><p className="eyebrow">{saved ? 'YOUR LITTLE SHORTLIST' : 'GOOD FRAMES. GOOD DAYS.'}</p><h1>{saved ? 'Saved for a sunny day.' : collection !== 'All' ? collection : 'Find your next favourite.'}</h1><p>Illustrative frames, sample prices. Make yourself a shortlist.</p></div><span className="catalogue-spark" aria-hidden="true">✳</span></div>
    <label className="catalogue-search">Search the collection<input type="search" value={query} placeholder="Search model, shape or colour" onChange={event => setQuery(event.target.value)}/></label>
    <div className="catalogue-toolbar"><button className="button outline-button" aria-expanded={showFilters} aria-controls="catalogue-filters" onClick={() => setShowFilters(!showFilters)}>{showFilters ? 'Hide filters' : 'Filter frames'}</button><span role="status">{filtered.length} sample {filtered.length === 1 ? 'variant' : 'variants'}</span><label>Sort by <select value={sort} onChange={event => setSort(event.target.value)}><option value="featured">Featured</option><option value="newest">Newest</option><option value="low">Price: low to high</option><option value="high">Price: high to low</option></select></label></div>
    <div className={`catalogue-layout ${showFilters ? 'filters-open' : ''}`}>
      {showFilters && <aside id="catalogue-filters" className="filter-panel" aria-label="Filter frames"><div className="filter-heading"><h2>Make it yours</h2><button className="text-button" onClick={clear}>Clear all</button></div><label>Shape<select value={shape} onChange={event => setShape(event.target.value)}><option>All</option>{shapes.map(value => <option key={value}>{value}</option>)}</select></label><label>Collection<select value={collection} onChange={event => setCollection(event.target.value)}><option>All</option>{collections.map(value => <option key={value}>{value}</option>)}</select></label><label>Fit<select value={fit} onChange={event => setFit(event.target.value)}><option>All</option>{(['Narrow','Regular','Wide'] as Fit[]).map(value => <option key={value}>{value}</option>)}</select></label><label>Sample price<select value={price} onChange={event => setPrice(event.target.value)}><option value="All">Any price</option><option value="150000">Up to ₹1,500</option><option value="180000">Up to ₹1,800</option><option value="200000">Up to ₹2,000</option></select></label><label className="checkbox-label"><input type="checkbox" checked={inStock} onChange={event => setInStock(event.target.checked)}/> Sample in-stock only</label><a className="text-link" href="#/fit-guide">Need help with sizing?</a></aside>}
      <div>{filtered.length ? <div className="product-grid">{filtered.map(product => <ProductCard key={product.id} product={product}/>)}</div> : <div className="empty-state"><h2>{saved && !wishlist.length ? 'Your favourites belong here.' : 'No frames in this view.'}</h2><p>{saved && !wishlist.length ? 'Tap the heart on a frame to save it.' : 'Try another search or clear your filters.'}</p>{saved && !wishlist.length ? <a className="button primary" href="#/shop">Explore sunglasses</a> : <button className="button primary" onClick={clear}>Clear filters</button>}</div>}</div>
    </div>
  </div>;
}
