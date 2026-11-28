import { useEffect, useMemo, useState } from 'react';
import { animate, motion, useMotionValue, useSpring } from 'framer-motion';
import { ArrowRight, Minus, Plus, Ruler } from 'lucide-react';

export function QuoteCalculator({ onOpen }: { onOpen: () => void }) {
  const [quantity, setQuantity] = useState(250);
  const [embroidery, setEmbroidery] = useState(true);
  const [grade, setGrade] = useState<'Essential' | 'Premium' | 'Signature'>('Premium');
  const prices = { Essential: 2450, Premium: 2980, Signature: 3650 };
  const tiers = quantity >= 500 ? 0.88 : quantity >= 300 ? 0.92 : quantity >= 150 ? 0.96 : 1;
  const estimate = useMemo(() => Math.round(quantity * prices[grade] * tiers * (embroidery ? 1.06 : 1)), [quantity, grade, tiers, embroidery]);
  const quantityMotion = useMotionValue(quantity);
  const quantitySpring = useSpring(quantityMotion, { stiffness: 180, damping: 24 });
  const estimateMotion = useMotionValue(estimate);
  const estimateSpring = useSpring(estimateMotion, { stiffness: 140, damping: 24 });
  const [quantityText, setQuantityText] = useState(quantity);
  const [estimateText, setEstimateText] = useState(estimate);

  useEffect(() => {
    quantityMotion.set(quantity);
    estimateMotion.set(estimate);
    const stopQuantity = quantitySpring.on('change', value => setQuantityText(Math.round(value)));
    const stopEstimate = estimateSpring.on('change', value => setEstimateText(Math.round(value)));
    return () => { stopQuantity(); stopEstimate(); };
  }, [quantity, estimate, quantityMotion, quantitySpring, estimateMotion, estimateSpring]);

  return (
    <section className="quote-section" id="quote">
      <div className="quote-copy"><p className="eyebrow">VOLUME PROGRAMME</p><h2>Build the batch.<br/><em>Know the figure.</em></h2><p>Instant indicative pricing for complete institutional uniform sets.</p><button className="text-link" onClick={onOpen}>Open size guide <Ruler size={16}/></button></div>
      <div className="quote-calculator">
        <div className="calculator-row"><span>Student quantity</span><div className="stepper"><button onClick={() => setQuantity(v => Math.max(25, v - 25))}><Minus size={14}/></button><motion.strong>{quantityText}</motion.strong><button onClick={() => setQuantity(v => v + 25)}><Plus size={14}/></button></div></div>
        <div className="calculator-row"><span>Fabric grade</span><div className="grade-options">{(['Essential','Premium','Signature'] as const).map(option => <button key={option} className={grade === option ? 'active' : ''} onClick={() => setGrade(option)}>{option}</button>)}</div></div>
        <label className="toggle-row"><span><b>Custom embroidery</b><small>School crest and house marking</small></span><input type="checkbox" checked={embroidery} onChange={e => setEmbroidery(e.target.checked)}/></label>
        <div className="estimate"><span>Indicative programme value</span><strong><motion.strong>NPR {estimateText.toLocaleString()}</motion.strong></strong><small>{quantity >= 500 ? 'Volume saving applied: 12%' : `${quantity >= 300 ? 'Volume saving applied: 8%' : quantity >= 150 ? 'Volume saving applied: 4%' : 'Standard quantity tier'}`}</small></div>
        <button className="quote-button" onClick={onOpen}>Request a formal quote <ArrowRight size={18}/></button>
      </div>
    </section>
  );
}
