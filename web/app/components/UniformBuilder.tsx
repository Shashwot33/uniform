'use client';

import Link from 'next/link';
import { useState, type PointerEvent } from 'react';
import { garmentColor, getProduct, money, palette, profiles, sizes, type ShopProduct } from '../../data/shop';
import { schoolLogos } from '../../data/logos';
import { addToCart } from '../lib/cart-client';
import { validCrest } from '../lib/cart';
import GarmentArt from './GarmentArt';
import FittingModel, { FittingThumbnail } from './FittingModel';
import './fitting-room.css';

type Profile = (typeof profiles)[number];
type Outfit = Record<string,string>;
const order = ['pants','skirt','shoes','shirt','scrubs','tie','sweater','blazer','jacket','coat'];
const mutuallyExclusive = [['shirt','scrubs'],['pants','skirt'],['coat','jacket','blazer']];
const logoGarments = ['shirt','scrubs','sweater','blazer','jacket','coat'];
const profileProducts = (profile: Profile) => profile.pieces.flatMap(slug => {
  const product = getProduct([profile.category,profile.gender,slug].join('/'));
  return product ? [product] : [];
});
function initial(profile:Profile, color?:string) {
  return Object.fromEntries(profileProducts(profile).filter(p => (profile.starting as readonly string[]).includes(p.slug))
    .map(p => [p.id,garmentColor(p,color)]));
}

export default function UniformBuilder({ category }: { category?: Profile['category'] }) {
  const available = category ? profiles.filter(item => item.category === category) : profiles;
  const [profile, setProfile] = useState<Profile>(available[0]);
  const [outfit, setOutfit] = useState<Outfit>(() => initial(available[0]));
  const [history, setHistory] = useState<Outfit[]>([]);
  const [choice, setChoice] = useState('');
  const [preset, setPreset] = useState('');
  const [crest, setCrest] = useState('');
  const [size, setSize] = useState('M');
  const [room, setRoom] = useState(false);
  const [angle, setAngle] = useState(0);
  const [drag, setDrag] = useState<number|null>(null);
  const [notice, setNotice] = useState('');
  const [query, setQuery] = useState('');
  const [kind, setKind] = useState('All');
  const options = profileProducts(profile);
  const current = options.find(item => item.id === choice) ?? options.find(item => outfit[item.id]) ?? options[0];
  const worn = options.filter(item => outfit[item.id]).sort((a,b) => order.indexOf(a.garment)-order.indexOf(b.garment));
  const outermost = worn.findLast(item => logoGarments.includes(item.garment));
  const tone = preset ? schoolLogos.find(item => item.file === preset)?.color : undefined;
  const recommendations = options.filter(item => !outfit[item.id]).slice(0,3);
  const garmentGroup = (item:ShopProduct) => ['pants','skirt'].includes(item.garment) ? 'Bottoms' : ['shoes','tie'].includes(item.garment) ? 'Accessories' : 'Tops';
  const visible = options.filter(item => (kind === 'All' || kind === garmentGroup(item)) && item.name.toLowerCase().includes(query.trim().toLowerCase()));

  function update(next: Outfit) {
    setHistory(previous => [...previous.slice(-19),outfit]);
    setOutfit(next);
    setNotice('');
  }
  function choose(product:ShopProduct, color = outfit[product.id] ?? garmentColor(product,tone)) {
    setChoice(product.id);
    const group = mutuallyExclusive.find(items => items.includes(product.garment));
    const next = Object.fromEntries(Object.entries(outfit).filter(([id]) => {
      const other = getProduct(id);
      return id === product.id || (!group?.includes(other?.garment ?? '') && other?.garment !== product.garment);
    }));
    update({ ...next, [product.id]:color });
  }
  function changeProfile(next: Profile) {
    setProfile(next); setChoice(''); setQuery(''); setKind('All'); setHistory([]); setNotice(''); setAngle(0);
    if (next.category !== 'school') { setPreset(''); setCrest(''); }
    setOutfit(initial(next,next.category === 'school' ? tone : undefined));
  }
  async function upload(file?:File) {
    if (!file) return;
    if (!['image/png','image/jpeg','image/webp'].includes(file.type) || file.size > 5_000_000) {
      setNotice('Choose a PNG, JPEG or WebP up to 5 MB.'); return;
    }
    try {
      const bitmap = await createImageBitmap(file,{resizeWidth:128,resizeHeight:128,resizeQuality:'high'});
      const canvas = document.createElement('canvas');
      canvas.width = canvas.height = 128;
      canvas.getContext('2d')?.drawImage(bitmap,0,0,128,128);
      bitmap.close();
      setCrest(canvas.toDataURL('image/webp',.82));
      setNotice('Crest added to the preview.');
    } catch { setNotice('That image could not be read. Choose another file.'); }
  }
  function startDrag(event:PointerEvent<SVGSVGElement>) {
    event.currentTarget.setPointerCapture(event.pointerId);
    setDrag(event.clientX);
  }
  function addLook() {
    addToCart(worn.map(item => ({id:item.id,color:outfit[item.id],size,quantity:1,...(item.id === outermost?.id && crest ? {crest} : {})})));
    setNotice('Outfit added to your cart.');
  }
  function styleLook() {
    const next = initial(profile,tone);
    const alternate = options.find(item => item.slug === 'sweater' || item.slug === 'scrub-top');
    if (alternate && profile.category === 'school') {
      for (const item of options) if (item.garment === 'blazer') delete next[item.id];
      next[alternate.id] = tone ?? '#743b4b';
    } else if (profile.id === 'doctor') {
      for (const item of options) {
        if (['shirt','trousers','lab-coat'].includes(item.slug)) delete next[item.id];
        if (['scrub-top','scrub-pants'].includes(item.slug)) next[item.id] = '#33796e';
      }
    } else {
      for (const item of options) if (next[item.id] && item.garment !== 'shoes') next[item.id] = '#243752';
    }
    update(next);
  }
  function saveLook() {
    try {
      localStorage.setItem('uniform-look-'+profile.id,JSON.stringify({outfit,crest,preset,size}));
      setNotice('Outfit saved on this device.');
    } catch { setNotice('This device could not save your outfit.'); }
  }
  function loadLook() {
    try {
      const saved=JSON.parse(localStorage.getItem('uniform-look-'+profile.id) ?? 'null');
      if (!saved) { setNotice('No saved outfit for this profile yet.'); return; }
      const next = Object.fromEntries(options.flatMap(item => /^#[\da-f]{6}$/i.test(saved.outfit?.[item.id]) ? [[item.id,saved.outfit[item.id]]] : []));
      update(next);
      setCrest(validCrest(saved.crest) ? saved.crest : '');
      setPreset(schoolLogos.some(school => school.file === saved.preset) ? saved.preset : '');
      setSize(sizes.some(option => option === saved.size) ? saved.size : 'M');
      setNotice('Saved outfit loaded.');
    } catch { setNotice('That saved outfit could not be loaded.'); }
  }
  function undo() {
    if (!history.length) return;
    setOutfit(history[history.length-1]);
    setHistory(history.slice(0,-1));
  }
  function selectPiece(item:ShopProduct) {
    if (outfit[item.id]) setChoice(item.id);
    else choose(item);
  }
  function tile(item:ShopProduct) {
    return <span className="fitting-thumbnail">
      {profile.id.startsWith('college') && item.garment==='shirt'
        ? <GarmentArt kind={item.garment} color={outfit[item.id] ?? garmentColor(item,tone)} />
        : <FittingThumbnail profile={profile.id} item={item} />}
      <i aria-hidden="true" style={{background:outfit[item.id] ?? garmentColor(item,tone)}} />
    </span>;
  }
  return <section className="fitting-room" id="uniform-builder" aria-labelledby="builder-title">
    <header className="fitting-heading">
      <div><p>Uniform World</p><h2 id="builder-title">Build your uniform.</h2></div>
      <div className="fitting-profiles" role="group" aria-label="Uniform profile">{available.map(item =>
        <button key={item.id} type="button" aria-pressed={profile.id === item.id} onClick={() => changeProfile(item)}>{item.name}</button>)}</div>
    </header>
    <div className="fitting-layout">
      <aside className="fitting-shop fitting-panel" aria-label="Choose garments">
        <label className="fitting-search"><span aria-hidden="true">⌕</span><input type="search" aria-label="Search garments" placeholder="Search uniforms…" value={query} onChange={event=>setQuery(event.target.value)} /></label>
        <div className="fitting-filters" role="group" aria-label="Garment types">{['All','Tops','Bottoms','Accessories'].map(type=>
          <button key={type} type="button" aria-pressed={kind===type} onClick={()=>setKind(type)}>{type}</button>)}</div>
        {profile.category === 'school' && <label className="fitting-preset">School colour preset
          <select value={preset} onChange={event=>{
            const selected=schoolLogos.find(item=>item.file===event.target.value);
            setPreset(selected?.file ?? ''); setCrest(selected?.file ?? ''); update(initial(profile,selected?.color));
          }}><option value="">Custom school</option>{schoolLogos.map(school=><option key={school.file} value={school.file}>{school.name}</option>)}</select>
        </label>}
        <div className="fitting-label"><strong>Garments</strong><span>{visible.length} pieces</span></div>
        <div className="fitting-pieces" role="group" aria-label="Individual garments">
          {visible.map(item=><button key={item.id} type="button" aria-pressed={current.id===item.id} onClick={()=>selectPiece(item)}>
            <span className="fitting-card-art">{tile(item)}{outfit[item.id] && <span className="fitting-wearing">Wearing</span>}</span>
            <strong>{item.name}</strong><span>{money(item.price)}</span>
          </button>)}
        </div>
        {!visible.length && <p>No garments match this search.</p>}
        <div className="fitting-shop-footer"><button type="button" onClick={styleLook}>Style an outfit</button><button type="button" onClick={saveLook}>Save</button><button type="button" onClick={loadLook}>Load saved</button></div>
      </aside>
      <div className={`fitting-stage${room?' fitting-stage-ar':''}`}>
        <div className="fitting-view" role="group" aria-label="Preview mode">
          <button type="button" aria-pressed={!room} onClick={()=>setRoom(false)}>Studio</button><button type="button" aria-pressed={room} onClick={()=>setRoom(true)}>AR room</button>
        </div>
        <div className="fitting-rail">
          <button type="button" onClick={undo} disabled={!history.length} aria-label="Undo" title="Undo">←</button>
          <button type="button" onClick={styleLook} aria-label="Try a styled outfit" title="Try a styled outfit">✦</button>
          <button type="button" onClick={saveLook} aria-label="Save outfit" title="Save outfit">♡</button>
        </div>
        <div className="fitting-turntable" aria-hidden="true"><span /></div>
        <FittingModel profile={profile.id} name={profile.name} worn={worn} outfit={outfit} crest={crest} crestOn={Boolean(outermost)} angle={angle}
          onPointerDown={startDrag} onPointerMove={event=>{if(drag!==null)setAngle(Math.max(-32,Math.min(32,(event.clientX-drag)*.25)));}}
          onLostPointerCapture={()=>{setDrag(null);setAngle(0);}} />
        {worn.length>0 && <div className="fitting-strip" aria-label="Worn garments">{worn.map(item=><button key={item.id} type="button" aria-label={'Edit '+item.name} onClick={()=>setChoice(item.id)}>{tile(item)}</button>)}</div>}
        <div className="fitting-stage-message">{room?'Simulated AR room':'Drag to tilt the photo'}</div>
      </div>
      <aside className="fitting-right" aria-label="Outfit details">
        <div className="fitting-panel fitting-look">
          <div className="fitting-label"><h3>Your look</h3><strong>{money(worn.reduce((sum,item)=>sum+item.price,0))}</strong></div>
          <div className="fitting-rows">{worn.map(item=><button key={item.id} type="button" aria-pressed={current.id===item.id} onClick={()=>setChoice(item.id)}>
            {tile(item)}<span><strong>{item.name}</strong><small>{money(item.price)}</small></span><span aria-hidden="true">›</span>
          </button>)}</div>
          <fieldset className="fitting-colors">
            <legend>{current.name} colour</legend>
            {palette.map(([label,color])=><button key={color} title={label} aria-label={`${label} ${current.name}`} aria-pressed={outfit[current.id]===color} style={{background:color}} type="button" onClick={()=>choose(current,color)} />)}
            <input type="color" aria-label={`Custom colour for ${current.name}`} value={outfit[current.id] ?? garmentColor(current,tone)} onChange={event=>choose(current,event.target.value)} />
          </fieldset>
          <button className="fitting-text-button" type="button" disabled={!outfit[current.id]} onClick={()=>{const next={...outfit};delete next[current.id];update(next);}}>Remove {current.name}</button>
          <div className="fitting-fit">
            <label>Size <select value={size} onChange={event=>setSize(event.target.value)}>{sizes.map(option=><option key={option}>{option}</option>)}</select></label>
            <label>Upload crest <input type="file" accept="image/png,image/jpeg,image/webp" onChange={event=>void upload(event.target.files?.[0])}/></label>
            {crest && <button className="fitting-text-button" type="button" onClick={()=>{setCrest('');setPreset('');}}>Remove crest</button>}
          </div>
          <button className="fitting-buy" type="button" disabled={!worn.length} onClick={addLook}>Shop the look <span aria-hidden="true">↗</span></button>
          <div className="fitting-cart"><Link href="/cart">View cart</Link><span>Made to order</span></div>
          {notice && <p className="fitting-notice" role="status">{notice}</p>}
        </div>
        {recommendations.length>0 && <div className="fitting-panel fitting-recommend"><h3>✦ Complete the look</h3><div>{recommendations.map(item=>
          <button key={item.id} type="button" onClick={()=>choose(item)}>{tile(item)}<span>{item.name}</span></button>)}</div></div>}
      </aside>
    </div>
  </section>;
}
