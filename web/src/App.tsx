import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowDown, Menu, Palette, ShoppingBag } from 'lucide-react';
import { UniformStage } from './components/UniformStage';
import { CustomizerDrawer } from './components/CustomizerDrawer';
import { QuoteCalculator } from './components/QuoteCalculator';
import { InquiryModal } from './components/InquiryModal';
import { categories, pieceLabels, type UniformCategory } from './data/uniforms';
import { useLenis } from './hooks/useLenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

export default function App() {
  useLenis(true);
  const [category, setCategory] = useState<UniformCategory>('School Boy');
  const [color, setColor] = useState('#14213D');
  const [logoUrl, setLogoUrl] = useState('');
  const [customizer, setCustomizer] = useState(false);
  const [inquiry, setInquiry] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const update = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(max > 0 ? Math.min(100, Math.max(0, window.scrollY / max * 100)) : 0);
    };
    const trigger = ScrollTrigger.create({ start: 0, end: 'max', onUpdate: update });

    update();
    return () => trigger.kill();
  }, []);

  return (
    <div className="app-shell">
      <div className="scroll-progress" aria-hidden="true"><span style={{ transform: `scaleX(${progress / 100})` }}/></div>
      <div className="chapter-rail" aria-label="Scroll progress"><span>{Math.round(progress).toString().padStart(2, '0')}%</span><div><i className={progress < 25 ? 'active' : ''}>Assembled</i><i className={progress >= 25 && progress < 65 ? 'active' : ''}>Breakdown</i><i className={progress >= 65 ? 'active' : ''}>Grand finale</i></div></div>
      <header className="site-header">
        <a className="brand" href="#top" aria-label="Uniform World home"><span>UNIFORM</span><i>WORLD</i></a>
        <nav><a href="#system">The system</a><a href="#customise">Customise</a><a href="#quote">Bulk enquiry</a></nav>
        <button className="header-action" onClick={() => setCustomizer(true)}><Palette size={16}/><span>Custom studio</span></button>
        <button className="mobile-menu" aria-label="Menu"><Menu size={20}/></button>
      </header>

      <main id="top">
        <section className="hero-section">
          <div className="hero-copy"><p className="eyebrow">INSTITUTIONAL UNIFORM · NEPAL</p><h1>One school.<br/><em>Every detail.</em></h1><p className="hero-lede">Complete uniform systems, tailored to the identity, routine and ambition of your institution.</p><div className="hero-actions"><button className="primary-button" onClick={() => setInquiry(true)}>Start an enquiry <ArrowDown size={16}/></button><button className="secondary-button" onClick={() => setCustomizer(true)}>Open custom studio</button></div></div>
          <div className="hero-visual" id="system"><div className="category-switcher"><AnimatePresence mode="wait">
{categories.map((item) => <motion.button layout key={item} onClick={() => setCategory(item)} className={category === item ? 'active' : ''}>{item}<motion.span layoutId="category-dot" className="category-dot"/></motion.button>)}</AnimatePresence></div><AnimatePresence mode="wait"><motion.div key={category} className="stage-category-transition" initial={{ opacity: 0, scale: 0.94, filter: 'blur(14px)', y: 24 }} animate={{ opacity: 1, scale: 1, filter: 'blur(0px)', y: 0 }} exit={{ opacity: 0, scale: 1.06, filter: 'blur(12px)', y: -18 }} transition={{ duration: 0.72, ease: [0.22, 1, 0.36, 1] }}><UniformStage mode="2.5d" activeCategory={category} pieces={pieceLabels[category]} color={color} logoUrl={logoUrl}/></motion.div></AnimatePresence></div>
        </section>

        <section className="intro-band"><p>Designed as a system, not a set.</p><div><span>Fabric performance</span><span>Identity precision</span><span>Made for repeat wear</span></div></section>

        <section className="category-story"><div><p className="eyebrow">01 / THE UNIFORM SYSTEM</p><h2>{category === 'School Boy' || category === 'School Girl' ? 'From assembly hall to final bell.' : category === 'Sports Tracksuit' ? 'Built to move. Made to belong.' : 'Care-ready from first shift to last.'}</h2></div><p>Each layer is selected for its role—durability, comfort, movement and clear institutional identity—then resolved through approved fabric, fit and finish.</p></section>

        <QuoteCalculator onOpen={() => setInquiry(true)}/>

        <section className="closing-section"><div><p className="eyebrow">READY FOR YOUR BRIEF</p><h2>Make the uniform<br/><em> unmistakably yours.</em></h2></div><button onClick={() => setInquiry(true)}>Request bulk pricing <ShoppingBag size={18}/></button></section>
      </main>

      <CustomizerDrawer open={customizer} onClose={() => setCustomizer(false)} color={color} onColor={setColor} onLogo={setLogoUrl}/>
      <InquiryModal open={inquiry} onClose={() => setInquiry(false)}/>
    </div>
  );
}

