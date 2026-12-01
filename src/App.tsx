import { useEffect, useState } from 'react';
import { ShopProvider, useShop } from './context/ShopContext';
import Header from './components/Header';
import Footer from './components/Footer';
import CartDrawer from './components/CartDrawer';
import Home from './pages/Home';
import Catalogue from './pages/Catalogue';
import ProductPage from './pages/Product';
import Stores from './pages/Stores';
import { FitGuide, LensGuide, BuyingGuide, CareGuide } from './pages/Guides';
import { Collections, Story, Help, Information } from './pages/Info';
import Checkout from './pages/Checkout';
function readRoute() { const hash = window.location.hash.slice(1); return hash.startsWith('/') ? hash : '/'; }
function Site() {
  const [route, setRoute] = useState(readRoute);
  const { bagOpen, count, message } = useShop();
  useEffect(() => { const change = () => setRoute(readRoute()); window.addEventListener('hashchange', change); return () => window.removeEventListener('hashchange', change); }, []);
  const url = new URL(route, window.location.origin);
  const path = url.pathname;
  useEffect(() => {
    const title = path === '/' ? 'A brighter everyday' : path.startsWith('/product/') ? 'Explore the frame' : path.slice(1).replaceAll('-', ' ');
    document.title = `Daynera · ${title}`;
    window.scrollTo({ top: 0, behavior: 'instant' });
    document.getElementById('main-content')?.focus({ preventScroll: true });
  }, [route, path]);
  const content = path === '/' ? <Home/> : path === '/shop' ? <Catalogue key={route} params={url.searchParams}/> : path === '/wishlist' ? <Catalogue key={route} params={url.searchParams} saved/> : path.startsWith('/product/') ? <ProductPage key={path} id={path.slice(9)}/> : path === '/stores' || path === '/visit' ? <Stores/> : path === '/collections' ? <Collections/> : path === '/story' ? <Story/> : path === '/help' ? <Help/> : path === '/fit-guide' ? <FitGuide/> : path === '/lens-guide' ? <LensGuide/> : path === '/buying-guide' ? <BuyingGuide/> : path === '/care-guide' ? <CareGuide/> : path === '/checkout' ? <Checkout/> : <Information kind={path.slice(1)}/>;
  return <><Header route={route}/><main id="main-content" tabIndex={-1}>{content}</main><Footer/>{bagOpen && <CartDrawer/>}<span className="sr-only" role="status">Bag contains {count} {count === 1 ? 'item' : 'items'}</span>{message && <div className="toast" role="status">{message}</div>}</>;
}
export default function App() { return <ShopProvider><Site/></ShopProvider>; }
