import { motion } from 'motion/react';
import { products, shapes } from '../data/products';
import FrameArt from '../components/FrameArt';
import ProductCard from '../components/ProductCard';
import Reveal from '../components/Reveal';
const entrance = { hidden: { opacity: 0, y: 22 }, show: { opacity: 1, y: 0 } };
export default function Home() {
  return <>
    <section className="campaign" aria-labelledby="hero-title">
      <motion.img className="campaign-photo" src="/images/campaign-summer.webp" alt="Fashion portrait in vivid pink and blue with oversized sunglasses" width="1800" height="1200" fetchPriority="high" initial={{ scale: 1.035 }} animate={{ scale: 1 }} transition={{ duration: 1.3 }}/>
      <div className="campaign-shade"/>
      <motion.div className="campaign-copy" initial="hidden" animate="show" transition={{ staggerChildren: 0.13, delayChildren: 0.1 }}>
        <motion.p variants={entrance} className="eyebrow">DAYNERA / THE COLOUR EDIT</motion.p>
        <motion.h1 variants={entrance} id="hero-title">Life looks better<br/>in a little colour.</motion.h1>
        <motion.p variants={entrance} className="campaign-description">Good days. Great frames. Your kind of view.</motion.p>
        <motion.div variants={entrance} className="campaign-actions"><a className="button light-button" href="#/shop">Find your pair</a><a className="white-link" href="#/collections">Explore the edit</a></motion.div>
      </motion.div>
      <span className="campaign-footnote">Campaign inspiration · Eyewear shown is not catalogue stock</span><span className="campaign-corner">A FRESH<br/>PERSPECTIVE.</span>
    </section>
    <section className="quick-categories container" aria-label="Explore collections">
      {[{ name: 'Everyday', subtitle: 'For wherever the day goes', colour: '#e2ebff', frame: '#26333c', shape: 'Square' as const },{ name: 'Colour Club', subtitle: 'A little louder. A lot more you.', colour: '#ffdfd5', frame: '#b34337', shape: 'Cat-eye' as const },{ name: 'Signature', subtitle: 'The finishing touch', colour: '#e7e1f7', frame: '#9b743e', shape: 'Aviator' as const }].map(item => <a className="category-card" href={`#/shop?collection=${encodeURIComponent(item.name)}`} key={item.name}><div style={{ background: item.colour }}><FrameArt colour={item.frame} shape={item.shape}/></div><h2>{item.name}</h2><p>{item.subtitle}</p></a>)}
    </section>
    <section className="section container"><Reveal className="section-heading"><div><p className="eyebrow">THE OPENING LINE-UP</p><h2>Meet your daily rotation.</h2></div><a className="text-link" href="#/shop">View all sunglasses</a></Reveal><div className="product-grid">{[products[0],products[2],products[4],products[6]].map(product => <ProductCard key={product.id} product={product}/>)}</div></section>
    <section className="colour-story"><Reveal className="colour-story-copy"><p className="eyebrow">SAME YOU. DIFFERENT MOOD.</p><h2>Turn up<br/>the everyday.</h2><p>Cherry for the bold days. Cobalt for the blue-sky ones. A fresh frame for every version of you.</p><a className="button dark-button" href="#/shop?collection=Colour%20Club">Meet Colour Club</a><span className="decorative-spark" aria-hidden="true">✳</span></Reveal><div className="colour-story-art"><div className="colour-disc"/><FrameArt colour="#a93f3b" shape="Cat-eye" label="Cherry sample frame illustration"/><span>COLOUR CLUB / ILLUSTRATIVE FRAME</span></div></section>
    <section className="section container shape-section"><Reveal className="section-heading"><div><p className="eyebrow">IT’S A PERSONAL THING</p><h2>Find your shape.</h2></div><a className="text-link" href="#/fit-guide">A little help with fit</a></Reveal><div className="shape-grid">{shapes.map((shape,index) => <a key={shape} href={`#/shop?shape=${encodeURIComponent(shape)}`}><div style={{ background: ['#ecedfb','#fff0cf','#def1e9','#ffded6'][index] }}><FrameArt shape={shape} colour={['#252746','#7c572c','#977241','#a8473b'][index]}/></div><h3>{shape}</h3></a>)}</div></section>
    <section className="material-strip container"><Reveal><p className="eyebrow">DETAILS WORTH KNOWING</p><h2>More than a good look.</h2><p>Learn about frame fit, materials and lens tints before you choose.</p><a className="text-link" href="#/buying-guide">Explore the buying guide</a></Reveal><div className="guide-tiles"><a href="#/fit-guide"><span>01 / THE FIT</span><h3>A comfortable<br/>point of view.</h3></a><a href="#/lens-guide"><span>02 / THE TINT</span><h3>See the mood<br/>shift.</h3></a><a href="#/care-guide"><span>03 / THE CARE</span><h3>Keep your pair<br/>looking its best.</h3></a></div></section>
    <section className="store-callout"><img src="/images/campaign-product.webp" alt="Sample black sunglasses on warm sunlit stone" width="1050" height="1440" loading="lazy"/><Reveal className="store-callout-copy"><p className="eyebrow">THERE’S A REAL SHOP BEHIND THE SCREEN</p><h2>Online inspiration.<br/>Meet Pure Vision.</h2><p>Get to know the shop behind Daynera. Find store details, contact information and available services in one place.</p><a className="button dark-button" href="#/stores">Plan a store visit</a><small>Location and services will appear once confirmed.</small></Reveal></section>
  </>;
}
