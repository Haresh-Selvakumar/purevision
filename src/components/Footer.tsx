import { brand } from '../config/brand';
const groups = [
  { title: 'Find your pair', links: [['All sunglasses','/shop'],['New in','/shop?sort=newest'],['Collections','/collections'],['Saved frames','/wishlist']] },
  { title: 'A little guidance', links: [['Find your shape','/shop'],['Frame size guide','/fit-guide'],['Lens & tint guide','/lens-guide'],['Buying guide','/buying-guide'],['Frame care','/care-guide']] },
  { title: 'Here to help', links: [['Visit Pure Vision','/stores'],['Contact & support','/contact'],['FAQs','/help'],['Track an order','/track-order'],['Delivery & returns','/delivery']] },
  { title: 'Daynera', links: [['Our story','/story'],['Privacy','/privacy'],['Terms & conditions','/terms'],['Accessibility','/accessibility']] },
];
export default function Footer() {
  return <footer className="footer"><div className="footer-top"><div className="footer-intro"><a href="#/" className="brand">{brand.name.toUpperCase()}<span>{brand.attribution}</span></a><p>A brighter way<br/>to see the everyday.</p><span className="footer-spark" aria-hidden="true">✳</span></div>{groups.map(group => <div key={group.title}><h3>{group.title}</h3>{group.links.map(([label, path]) => <a href={`#${path}`} key={path}>{label}</a>)}</div>)}</div><div className="footer-bottom"><span>© {new Date().getFullYear()} {brand.name} · Working brand name</span><span>Design preview. No live orders or payments.</span></div></footer>;
}
