'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { garmentColor, money, products, type CatalogCategorySlug, type CatalogGender } from '../../data/shop';
import GarmentArt from './GarmentArt';
import CatalogPhoto, { hasCatalogPhoto } from './CatalogPhoto';
import ProductPurchase from './ProductPurchase';

export default function ShopCatalog({category, initialGender = 'all'}: {category?:CatalogCategorySlug;initialGender?:CatalogGender|'all'}) {
  const [filter,setFilter]=useState(category ?? 'all');
  const [search,setSearch]=useState('');
  const [gender,setGender]=useState<CatalogGender|'all'>(initialGender);
  const [favorites,setFavorites]=useState<string[]>([]);
  const [showSaved,setShowSaved]=useState(false);
  useEffect(()=>{
    try {
      const saved:unknown=JSON.parse(localStorage.getItem('uniform-saved-pieces') ?? '[]');
      if (Array.isArray(saved)) setFavorites(saved.filter((value): value is string => typeof value==='string'));
    } catch {}
  },[]);
  function toggleSaved(id:string) {
    const next=favorites.includes(id) ? favorites.filter(item=>item!==id) : [...favorites,id];
    setFavorites(next);
    try { localStorage.setItem('uniform-saved-pieces',JSON.stringify(next)); } catch {}
  }
  const query=search.trim().toLowerCase();
  const visible=products.filter(item=>(filter==='all'||filter===item.category) && (gender==='all'||gender===item.gender) && (!showSaved||favorites.includes(item.id)) &&
    (!query||`${item.name} ${item.category} ${item.gender}`.toLowerCase().includes(query)));
  return <section id="shop-pieces" className="shop-catalog" aria-labelledby="shop-heading">
    <h2 className="section-heading" id="shop-heading">Shop individual pieces</h2>
    <div className="shop-actions">
      <label>Search <input type="search" value={search} onChange={event=>setSearch(event.target.value)} placeholder="Blazer, scrubs, shoes…" /></label>
      {!category && <label>Category <select value={filter} onChange={event=>setFilter(event.target.value as typeof filter)}><option value="all">All</option><option value="school">School</option><option value="college">College</option><option value="hospital">Hospital</option></select></label>}
      <label>Fit <select value={gender} onChange={event=>setGender(event.target.value as typeof gender)}><option value="all">All fits</option><option value="men">Men / Boy</option><option value="women">Women / Girl</option></select></label>
      <button type="button" aria-pressed={showSaved} onClick={()=>setShowSaved(!showSaved)}>{showSaved?'Show all pieces':'Show saved pieces'}</button>
    </div>
    <div className="shop-products">{visible.map(item=><article key={item.id} className="shop-product">
      <Link className="shop-product-image" href={`/categories/${item.id}`} aria-label={`View ${item.name}, ${item.category}, ${item.gender}`}>{hasCatalogPhoto(item) ? <CatalogPhoto item={item} sizes="(max-width: 650px) 48vw, 235px" /> : <GarmentArt kind={item.garment} color={garmentColor(item)} />}</Link>
      <button className="shop-favorite" aria-label={`Save ${item.name}`} aria-pressed={favorites.includes(item.id)} onClick={()=>toggleSaved(item.id)}>{favorites.includes(item.id)?'♥':'♡'}</button>
      <div className="shop-product-copy"><p className="eyebrow">{item.category} · {item.gender}</p><h3><Link href={`/categories/${item.id}`}>{item.name}</Link></h3><p>{money(item.price)} · Made to order</p><ProductPurchase id={item.id} compact /></div>
    </article>)}</div>
    {!visible.length && <p>No pieces match your filters.</p>}
  </section>;
}
