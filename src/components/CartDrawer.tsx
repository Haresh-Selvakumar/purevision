import { useShop } from '../context/ShopContext';
import { money, products } from '../data/products';
import Dialog from './Dialog';
import FrameArt from './FrameArt';
export default function CartDrawer() {
  const { cart, count, total, changeQuantity, setBagOpen } = useShop();
  return <Dialog title={`Your bag (${count})`} close={() => setBagOpen(false)} className="drawer">
    <p className="muted">Your sample selection. No purchase is made.</p>
    {cart.length === 0 ? <div className="empty-state"><h3>A little room for your next favourite.</h3><a className="button primary" href="#/shop" onClick={() => setBagOpen(false)}>Explore sunglasses</a></div> : <>
      <div className="cart-items">{cart.map(item => { const product = products.find(product => product.id === item.id)!; return <article className="cart-item" key={item.id}><a href={`#/product/${item.id}`} onClick={() => setBagOpen(false)} className="cart-art" style={{ background: product.background }}><FrameArt colour={product.hex} shape={product.shape} label={`${product.name} ${product.colour}`}/></a><div><a href={`#/product/${item.id}`} onClick={() => setBagOpen(false)}><h3>{product.name}</h3></a><p>{product.colour} · {money(product.price)}</p><div className="quantity"><button aria-label={`Decrease ${product.name} ${product.colour} quantity`} onClick={() => changeQuantity(item.id, item.quantity - 1)}>−</button><output aria-label={`${product.name} ${product.colour} quantity`}>{item.quantity}</output><button aria-label={`Increase ${product.name} ${product.colour} quantity`} disabled={item.quantity >= product.stock} onClick={() => changeQuantity(item.id, item.quantity + 1)}>+</button></div><button className="text-button" onClick={() => changeQuantity(item.id, 0)}>Remove {product.name} {product.colour}</button></div></article>; })}</div>
      <div className="cart-total"><span>Demo subtotal</span><strong>{money(total)}</strong></div><p className="muted">Shipping, taxes and shop policies await confirmation.</p><a href="#/checkout" onClick={() => setBagOpen(false)} className="button primary full-width">Continue to demo checkout</a>
    </>}
  </Dialog>;
}
