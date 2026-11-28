import { useState } from 'react';
import { Upload, X } from 'lucide-react';

export type CustomizerProps = { open: boolean; onClose: () => void; color: string; onColor: (color: string) => void; onLogo: (url: string) => void };

const swatches = [
  { name: 'Navy', value: '#14213D' }, { name: 'Maroon', value: '#742C3B' }, { name: 'Charcoal', value: '#3F444B' },
  { name: 'Forest', value: '#355B46' }, { name: 'Teal', value: '#2D6974' }
];

export function CustomizerDrawer({ open, onClose, color, onColor, onLogo }: CustomizerProps) {
  const [trim, setTrim] = useState('#C5A059');
  function upload(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (file) onLogo(URL.createObjectURL(file));
  }
  return (
    <aside className={`customizer ${open ? 'open' : ''}`} aria-hidden={!open}>
      <div className="drawer-head"><div><p>CUSTOM STUDIO</p><h2>Live finish</h2></div><button onClick={onClose} aria-label="Close customizer"><X size={20}/></button></div>
      <div className="drawer-section"><label>01 / Garment fabric</label><div className="swatches">{swatches.map(swatch => <button key={swatch.value} className={color === swatch.value ? 'active' : ''} onClick={() => onColor(swatch.value)}><i style={{ background: swatch.value }}/><span>{swatch.name}</span></button>)}</div></div>
      <div className="drawer-section"><label>02 / Piping trim</label><div className="trim-list">{['#C5A059','#FFFFFF','#742C3B','#355B46'].map(value => <button key={value} className={trim === value ? 'active' : ''} style={{ background:value }} onClick={() => setTrim(value)} aria-label={`Trim ${value}`}/>)}</div></div>
      <div className="drawer-section"><label>03 / School crest</label><label className="upload"><Upload size={18}/><span>Upload logo</span><small>SVG or PNG · 5 MB</small><input type="file" accept=".svg,.png,.jpg,.jpeg" onChange={upload}/></label></div>
      <button className="drawer-save" onClick={onClose}>Apply custom finish</button>
    </aside>
  );
}
