'use client';

import Link from 'next/link';
import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { garmentColor, getProduct, money, palette, profiles, sizes, type ShopProduct } from '../../data/shop';
import { schoolLogos } from '../../data/logos';
import { addToCart } from '../lib/cart-client';
import { validCrest } from '../lib/cart';
import GarmentArt from './GarmentArt';
import CatalogPhoto, { hasCatalogPhoto } from './CatalogPhoto';
import FittingModel, { FittingThumbnail } from './FittingModel';
import './fitting-room.css';

type Profile = (typeof profiles)[number];
type Outfit = Record<string,string>;
const order = ['pants','skirt','shoes','shirt','scrubs','tie','sweater','blazer','jacket','coat'];
const mutuallyExclusive = [['shirt','scrubs'],['pants','skirt'],['coat','jacket','blazer']];
const logoGarments = ['shirt','scrubs','sweater','blazer','jacket','coat'];
const institutionLines = [
  {label:"St. Xavier's",category:'school',preset:schoolLogos[0]},
  {label:'Little Angels',category:'school',preset:schoolLogos[1]},
  {label:'Medicare',category:'hospital'},
  {label:'Apex Corp',category:'college'},
] as const;
const garmentTypes=['All','Tops','Bottoms','Footwear','Accessories'];
const profileProducts = (profile: Profile) => profile.pieces.flatMap(slug => {
  const product = getProduct([profile.category,profile.gender,slug].join('/'));
  return product ? [product] : [];
});
function initial(profile:Profile, color?:string) {
  return Object.fromEntries(profileProducts(profile).filter(p => (profile.starting as readonly string[]).includes(p.slug))
    .map(p => [p.id,garmentColor(p,color)]));
}

export default function UniformBuilder({ category, initialGender }: { category?: Profile['category'];initialGender?:Profile['gender'] }) {
  const available = category ? profiles.filter(item => item.category === category) : profiles;
  const startingProfile=available.find(item=>item.gender===initialGender)??available[0];
  const [profile, setProfile] = useState<Profile>(startingProfile);
  const [outfit, setOutfit] = useState<Outfit>(() => initial(startingProfile));
  const [history, setHistory] = useState<Outfit[]>([]);
  const [choice, setChoice] = useState('');
  const [preset, setPreset] = useState('');
  const [crest, setCrest] = useState('');
  const [size, setSize] = useState('M');
  const [room, setRoom] = useState(false);
  const [angle, setAngle] = useState(0);
  const angleRef=useRef(0);
  const drag=useRef<{x:number;angle:number}|null>(null);
  const spring=useRef(0);
  const [line,setLine]=useState('');
  const [saved,setSaved]=useState<string[]>([]);
  const [savedOnly,setSavedOnly]=useState(false);
  const [menu,setMenu]=useState(false);
  const [quote,setQuote]=useState(false);
  const quoteDialog=useRef<HTMLDialogElement>(null);
  const [toast,setToast]=useState('');
  const toastTimer=useRef<ReturnType<typeof setTimeout>|null>(null);
  const tabBar=useRef<HTMLDivElement>(null);
  const [underline,setUnderline]=useState({left:0,width:0});
  const [notice, setNotice] = useState('');
  const [query, setQuery] = useState('');
  const [kind, setKind] = useState('All');
  const options = profileProducts(profile);
  const current = options.find(item => item.id === choice) ?? options.find(item => outfit[item.id]) ?? options[0];
  const worn = options.filter(item => outfit[item.id]).sort((a,b) => order.indexOf(a.garment)-order.indexOf(b.garment));
  const outermost = worn.findLast(item => logoGarments.includes(item.garment));
  const tone = preset ? schoolLogos.find(item => item.file === preset)?.color : undefined;
  const recommendations = options.filter(item => !outfit[item.id]).slice(0,3);
  const garmentGroup = (item:ShopProduct) => ['pants','skirt'].includes(item.garment) ? 'Bottoms' : item.garment==='shoes' ? 'Footwear' : item.garment==='tie' ? 'Accessories' : 'Tops';
  const visible = options.filter(item => (kind==='All'||kind===garmentGroup(item)) && (!savedOnly||saved.includes(item.id)) &&
    [item.name,item.category,garmentGroup(item),item.description,item.cloth.fabric,line,
      ...institutionLines.filter(entry=>entry.category===item.category).map(entry=>entry.label)].join(' ').toLowerCase().includes(query.trim().toLowerCase()));
  useEffect(()=>{
    try {
      const items:unknown=JSON.parse(localStorage.getItem('uniform-saved-pieces')??'[]');
      if(Array.isArray(items))setSaved(items.filter((id):id is string=>typeof id==='string'));
    }catch{}
    return ()=>{cancelAnimationFrame(spring.current);if(toastTimer.current)clearTimeout(toastTimer.current);};
  },[]);
  useEffect(()=>{
    const container=tabBar.current;
    if(!container)return;
    const measure=()=>{
      const selected=container.querySelector<HTMLButtonElement>('[aria-pressed=true]');
      if(selected)setUnderline({left:selected.offsetLeft,width:selected.offsetWidth});
    };
    measure();
    const observer=new ResizeObserver(measure);
    observer.observe(container);
    void document.fonts.ready.then(measure);
    return ()=>observer.disconnect();
  },[kind]);
  useEffect(()=>{
    const dialog=quoteDialog.current;
    if(quote && dialog && !dialog.open)dialog.showModal();
    if(!quote&&dialog?.open)dialog.close();
  },[quote]);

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
    setProfile(next); setChoice(''); resetFilters(); setHistory([]); setNotice(''); rotate(0);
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
  function rotate(value:number) {
    angleRef.current=Math.max(-34,Math.min(34,value));
    setAngle(angleRef.current);
  }
  function release() {
    drag.current=null;
    cancelAnimationFrame(spring.current);
    if(matchMedia('(prefers-reduced-motion: reduce)').matches){rotate(0);return;}
    const ease=()=>{
      rotate(Math.abs(angleRef.current)<.15?0:angleRef.current*.92);
      if(angleRef.current)spring.current=requestAnimationFrame(ease);
    };
    spring.current=requestAnimationFrame(ease);
  }
  function startDrag(event:PointerEvent<HTMLDivElement>) {
    if(!event.isPrimary||event.button!==0)return;
    cancelAnimationFrame(spring.current);
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current={x:event.clientX,angle:angleRef.current};
  }
  function announce(message:string) {
    if(toastTimer.current)clearTimeout(toastTimer.current);
    setToast(message);
    toastTimer.current=setTimeout(()=>setToast(''),1700);
  }
  function favorite(id:string) {
    const next=saved.includes(id)?saved.filter(value=>value!==id):[...saved,id];
    setSaved(next);
    try{localStorage.setItem('uniform-saved-pieces',JSON.stringify(next));}catch{}
  }
  function resetFilters() { setLine('');setSavedOnly(false);setQuery('');setKind('All'); }
  function changeLine(value:(typeof institutionLines)[number]) {
    if(line===value.label){setLine('');return;}
    const next=profiles.find(item=>item.category===value.category && item.gender===profile.gender)
      ?? profiles.find(item=>item.category===value.category);
    if(!next)return;
    if(category && category!==next.category){window.location.assign('/categories/'+next.category);return;}
    if(next.id!==profile.id)changeProfile(next);
    setLine(value.label);
    if('preset' in value){
      setCrest(value.preset.file);
      setPreset(value.preset.file);
      setOutfit(initial(next,value.preset.color));
    }
  }
  function addLook() {
    addToCart(worn.map(item => ({id:item.id,color:outfit[item.id],size,quantity:1,...(item.id === outermost?.id && crest ? {crest} : {})})));
    setNotice('Outfit added to your cart.');
    announce(worn.length+' pieces added to cart');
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
  function selectPiece(item:ShopProduct,source?:HTMLElement) {
    if(outfit[item.id]){setChoice(item.id);return;}
    const start=source?.getBoundingClientRect();
    choose(item);
    announce('Trying on · '+item.name);
    if(!source||!start||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    const sprite=source.cloneNode(true) as HTMLElement;
    sprite.className='fitting-fly';
    Object.assign(sprite.style,{left:start.left+'px',top:start.top+'px',width:start.width+'px',height:start.height+'px'});
    document.body.append(sprite);
    requestAnimationFrame(()=>{
      const destination=document.getElementById('studio-worn-'+item.slug)?.getBoundingClientRect();
      if(!destination){sprite.remove();return;}
      const movement='translate('+(destination.left-start.left)+'px,'+(destination.top-start.top)+'px) scale(.3)';
      const animation=sprite.animate([{opacity:1},{opacity:.2,transform:movement}],{duration:440,easing:'ease-out'});
      void animation.finished.then(()=>sprite.remove(),()=>sprite.remove());
    });
  }
  function tile(item:ShopProduct) {
    return <span className="fitting-thumbnail">
      {hasCatalogPhoto(item) ? <CatalogPhoto item={item} sizes="(max-width: 860px) 42vw, 155px" /> : profile.id.startsWith('college') && item.garment==='shirt'
        ? <GarmentArt kind={item.garment} color={outfit[item.id] ?? garmentColor(item,tone)} />
        : <FittingThumbnail profile={profile.id} item={item} />}
      <i aria-hidden="true" style={{background:outfit[item.id] ?? garmentColor(item,tone)}} />
    </span>;
  }
  return <section className="fitting-room" id="uniform-builder" aria-labelledby="builder-title">
    <div className="fitting-layout">
      <div className="fitting-left">
      <header className="fitting-heading">
        <h1 id="builder-title">UNIFORM WORLD<span className="visually-hidden"> — Virtual Uniform Studio</span></h1>
        <button type="button" aria-label="Menu" aria-expanded={menu} aria-controls="fitting-menu" onClick={()=>setMenu(!menu)}>
          <svg viewBox="0 0 24 24" width="22" height="22" stroke="currentColor" fill="none" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"/></svg>
        </button>
        {menu&&<nav id="fitting-menu" className="fitting-menu" aria-label="Studio navigation">
          <Link href="/">Uniform World home</Link><Link href="/categories">All categories</Link>
          <Link href="/categories/school">School</Link><Link href="/categories/hospital">Medical</Link><Link href="/categories/college">College uniforms</Link>
          <a href="#shop-pieces" onClick={()=>setMenu(false)}>Shop catalog</a><Link href="/cart">View cart</Link>
        </nav>}
      </header>
      <aside className="fitting-shop fitting-panel" aria-label="Choose garments">
        <label className="fitting-search"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" aria-hidden="true"><circle cx="10" cy="10" r="6"/><path d="m15 15 5 5"/></svg><input type="search" aria-label="Search garments" placeholder="Search uniforms, schools, or fabric..." value={query} onChange={event=>setQuery(event.target.value)} /></label>
        <div className="fitting-filters" ref={tabBar} role="group" aria-label="Garment types">{garmentTypes.map(type=>
          <button key={type} type="button" aria-pressed={kind===type} onClick={()=>setKind(type)}>{type}</button>)}
          <span className="fitting-underline" aria-hidden="true" style={underline}/>
        </div>
        <div className="fitting-scroll">
        <div className="fitting-label"><strong>Shop by Institution / Line</strong><button type="button" onClick={resetFilters}>See all</button></div>
        <div className="fitting-lines" aria-label="Sample institution lines">{institutionLines.map((item,index)=>
          <button type="button" key={item.label} data-line={index} aria-pressed={line===item.label} onClick={()=>changeLine(item)} title="Sample uniform line">{item.label}</button>)}</div>
        <div className="fitting-profiles" role="group" aria-label="Uniform profile">{available.map(item=>
          <button key={item.id} type="button" aria-pressed={profile.id===item.id} onClick={()=>changeProfile(item)}>{item.name}</button>)}</div>
        {profile.category === 'school' && <label className="fitting-preset">School colour preset
          <select value={preset} onChange={event=>{
            const selected=schoolLogos.find(item=>item.file===event.target.value);
            setPreset(selected?.file ?? ''); setCrest(selected?.file ?? ''); update(initial(profile,selected?.color));
          }}><option value="">Custom school</option>{schoolLogos.map(school=><option key={school.file} value={school.file}>{school.name}</option>)}</select>
        </label>}
        <div className="fitting-label"><strong>{savedOnly?'Saved pieces':line?line+' picks':'Popular in your uniform line'}</strong><span>{visible.length} items</span></div>
        <div className="fitting-pieces" key={kind+'-'+query+'-'+line+'-'+savedOnly} role="group" aria-label="Individual garments">
          {visible.map((item,index)=><article key={item.id} style={{animationDelay:index*35+'ms'}}>
            <button className="fitting-product" type="button" aria-pressed={Boolean(outfit[item.id])} onClick={event=>selectPiece(item,event.currentTarget.querySelector<HTMLElement>('.fitting-card-art')??undefined)}>
              <span className="fitting-card-art">{tile(item)}{outfit[item.id] && <span className="fitting-wearing">Wearing</span>}<span className="fitting-try">Try on</span></span>
              <small>{line || item.category}</small><strong>{item.name}</strong><span>{money(item.price)}</span>
            </button>
            <button className="fitting-heart" type="button" aria-pressed={saved.includes(item.id)} aria-label={'Save '+item.name} onClick={()=>favorite(item.id)}>{saved.includes(item.id)?'♥':'♡'}</button>
          </article>)}
        </div>
        {!visible.length && <p>No garments match this search.</p>}
        </div>
        <nav className="fitting-shop-footer" aria-label="Catalog actions">
          <button type="button" onClick={resetFilters}>⌂<span>Home</span></button><button type="button" aria-pressed={!savedOnly} onClick={()=>setSavedOnly(false)}>◉<span>Explore</span></button>
          <button type="button" onClick={()=>{styleLook();announce('Styled set applied');}}>✦<span>Sets</span></button><button type="button" aria-pressed={savedOnly} onClick={()=>{resetFilters();setSavedOnly(true);}}>♡<span>Saved</span></button>
          <button type="button" onClick={()=>setQuote(true)}>▤<span>Quote</span></button>
        </nav>
      </aside>
      </div>
      <div className={`fitting-stage${room?' fitting-stage-ar':''}`}>
        <div className="fitting-view" role="group" aria-label="Preview mode">
          <button type="button" aria-pressed={!room} onClick={()=>setRoom(false)}>3D</button><button type="button" aria-label="AR room" aria-pressed={room} onClick={()=>setRoom(true)}>AR</button>
        </div>
        <div className="fitting-rail">
          <button type="button" onClick={undo} disabled={!history.length} aria-label="Undo" title="Undo">←</button>
          <button type="button" onClick={styleLook} aria-label="Try a styled outfit" title="Try a styled outfit">✦</button>
          <button type="button" onClick={saveLook} aria-label="Save outfit" title="Save outfit">♡</button>
          <button type="button" onClick={loadLook} aria-label="Load saved outfit" title="Load saved outfit">↥</button>
        </div>
        <div className="fitting-figure">
          <div className="fitting-turntable" aria-hidden="true"><svg viewBox="0 0 200 50" preserveAspectRatio="none"><ellipse cx="100" cy="24" rx="95" ry="21" pathLength="300"/></svg><span>⟲ 360° ⟳</span></div>
          <FittingModel profile={profile.id} name={profile.name} worn={worn} outfit={outfit} crest={crest} crestOn={Boolean(outermost)} angle={angle}
          onPointerDown={startDrag} onPointerMove={event=>{if(drag.current)rotate(drag.current.angle+(event.clientX-drag.current.x)*.22);}}
          onLostPointerCapture={release} onKeyDown={event=>{if(event.key==='ArrowLeft'||event.key==='ArrowRight'){event.preventDefault();rotate(angleRef.current+(event.key==='ArrowLeft'?-12:12));release();}}} />
        </div>
        {worn.length>0 && <div className="fitting-strip" aria-label="Worn garments">{worn.map(item=><button id={'studio-worn-'+item.slug} key={item.id} type="button" aria-label={'Edit '+item.name} onClick={()=>setChoice(item.id)}>{tile(item)}</button>)}</div>}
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
    <div className="fitting-toast" role="status" hidden={!toast}>{toast}</div>
    <dialog ref={quoteDialog} className="fitting-quote" onClose={()=>setQuote(false)} aria-labelledby="studio-quote-title">
      <div className="fitting-label"><h2 id="studio-quote-title">Bulk uniform quote</h2><button type="button" onClick={()=>setQuote(false)}>Close</button></div>
      <p>{profile.name} · Size {size}</p>
      <ul>{worn.map(item=><li key={item.id}>{item.name} · {outfit[item.id]} · {money(item.price)}</li>)}</ul>
      <p><strong>{money(worn.reduce((sum,item)=>sum+item.price,0))} per set</strong></p>
      <Link className="fitting-buy" href={`/?category=${profile.category}&gender=${profile.gender}#estimator`}>Open bulk estimator ↗</Link>
    </dialog>
  </section>;
}
