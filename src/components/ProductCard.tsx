import type { Product } from '../data/products';
import { money, products } from '../data/products';
import { useShop } from '../context/ShopContext';
import FrameArt from './FrameArt';
import Icon from './Icon';
export default function ProductCard({ product }: { product: Product }) {
  const { wishlist, toggleWish } = useShop();
  const saved = wishlist.includes(product.id);
  return <article className="product-card">
    <div className="product-image" style={{ background: product.background }}>
      <a href={`#/product/${product.id}`} aria-label={`View ${product.name} in ${product.colour}`}><FrameArt colour={product.hex} shape={product.shape} label={`${product.name} sample frame illustration`}/></a>
      <span className="product-tag">{product.stock ? product.collection : 'Sample sold out'}</span>
      <button className={`icon-button wish-button ${saved ? 'saved' : ''}`} aria-label={`${saved ? 'Remove' : 'Save'} ${product.name} ${product.colour} ${saved ? 'from' : 'to'} wishlist`} aria-pressed={saved} onClick={() => toggleWish(product.id)}><Icon name="heart"/></button>
      <span className="art-label">Illustrative frame</span>
    </div>
    <div className="product-title"><a href={`#/product/${product.id}`}><h3>{product.name}</h3></a><span>{money(product.price)}</span></div>
    <p>{product.colour} · {product.fit} fit</p>
    <div className="product-bottom"><div className="mini-swatches">{products.filter(item => item.model === product.model).map(item => <a href={`#/product/${item.id}`} key={item.id} aria-label={`View ${item.name} ${item.colour}`} title={item.colour}><span style={{ background: item.hex }}/></a>)}</div><small>Sample price</small></div>
  </article>;
}
