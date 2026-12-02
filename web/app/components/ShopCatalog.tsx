'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { garmentColor, money, products, type CatalogCategorySlug, type CatalogGender } from '../../data/shop';
import GarmentArt from './GarmentArt';
import CatalogPhoto, { hasCatalogPhoto } from './CatalogPhoto';
import ProductPurchase from './ProductPurchase';
import styles from './ShopCatalog.module.css';

const categories = [
  ['all', 'All'],
  ['school', 'School'],
  ['college', 'College'],
  ['hospital', 'Hospital'],
] as const;

const fits = [
  ['all', 'All fits'],
  ['men', 'Men / Boys'],
  ['women', 'Women / Girls'],
] as const;

export default function ShopCatalog({
  category,
  initialGender = 'all',
}: {
  category?: CatalogCategorySlug;
  initialGender?: CatalogGender | 'all';
}) {
  const [filter, setFilter] = useState<CatalogCategorySlug | 'all'>(category ?? 'all');
  const [search, setSearch] = useState('');
  const [gender, setGender] = useState<CatalogGender | 'all'>(initialGender);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [showSaved, setShowSaved] = useState(false);

  useEffect(() => {
    try {
      const saved: unknown = JSON.parse(localStorage.getItem('uniform-saved-pieces') ?? '[]');
      if (Array.isArray(saved)) setFavorites(saved.filter((value): value is string => typeof value === 'string'));
    } catch {}
  }, []);

  function toggleSaved(id: string) {
    const next = favorites.includes(id) ? favorites.filter((item) => item !== id) : [...favorites, id];
    setFavorites(next);
    try { localStorage.setItem('uniform-saved-pieces', JSON.stringify(next)); } catch {}
  }

  const query = search.trim().toLowerCase();
  const visible = products.filter((item) =>
    (filter === 'all' || filter === item.category)
    && (gender === 'all' || gender === item.gender)
    && (!showSaved || favorites.includes(item.id))
    && (!query || `${item.name} ${item.category} ${item.gender}`.toLowerCase().includes(query)),
  );

  return (
    <section id="shop-pieces" className={styles.catalog} aria-labelledby="shop-heading">
      <h2 id="shop-heading">Shop individual pieces</h2>
      <div className={styles.filters}>
        {!category && (
          <div className={styles.pills} role="group" aria-label="Category">
            {categories.map(([value, label]) => (
              <button type="button" key={value} aria-pressed={filter === value} onClick={() => setFilter(value)}>{label}</button>
            ))}
          </div>
        )}
        <div className={styles.pills} role="group" aria-label="Fit">
          {fits.map(([value, label]) => (
            <button type="button" key={value} aria-pressed={gender === value} onClick={() => setGender(value)}>{label}</button>
          ))}
        </div>
        <div className={styles.pills}>
          <button type="button" aria-pressed={showSaved} onClick={() => setShowSaved(!showSaved)}>Saved pieces</button>
        </div>
        <label className={styles.search}>
          <span className="visually-hidden">Search uniforms</span>
          <input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search uniforms" />
        </label>
      </div>
      <p className={styles.count} aria-live="polite">{visible.length} {visible.length === 1 ? 'piece' : 'pieces'}</p>
      <div className={styles.grid}>
        {visible.map((item) => (
          <article key={item.id} className={styles.card}>
            <Link className={styles.image} href={`/categories/${item.id}`} aria-label={`View ${item.name}, ${item.category}, ${item.gender}`}>
              {hasCatalogPhoto(item)
                ? <CatalogPhoto item={item} sizes="(max-width: 1023px) 46vw, (max-width: 1500px) 23vw, 320px" />
                : <GarmentArt kind={item.garment} color={garmentColor(item)} />}
            </Link>
            <button type="button" className={styles.favorite} aria-label={`Save ${item.name}`} aria-pressed={favorites.includes(item.id)} onClick={() => toggleSaved(item.id)}>
              <span aria-hidden="true">{favorites.includes(item.id) ? '♥' : '♡'}</span>
            </button>
            <div className={styles.copy}>
              <p className={styles.meta}>{item.category} · {item.gender}</p>
              <h3><Link href={`/categories/${item.id}`}>{item.name}</Link></h3>
              <p className={styles.price}>{money(item.price)}</p>
              <p className={styles.availability}>Made to order</p>
              <details className={styles.purchase}>
                <summary>Quick order</summary>
                <ProductPurchase id={item.id} compact />
              </details>
            </div>
          </article>
        ))}
      </div>
      {!visible.length && <p>No pieces match your filters.</p>}
    </section>
  );
}
