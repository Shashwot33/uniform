'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import styles from './UniformLookStudio.module.css';

const collections = [
  {
    id: 'doctor', name: 'Doctor', sector: 'Healthcare', href: '/categories/hospital',
    looks: [
      { name: 'Clinical rounds', pieces: ['White lab coat', 'Navy scrub set', 'Black work shoes'], swatches: ['#f4f1e9','#233b55'] },
      { name: 'Consultation', pieces: ['Sky blue shirt', 'Charcoal trousers', 'Black work shoes'], swatches: ['#aec9df','#38383d'] },
    ],
  },
  {
    id: 'nurse', name: 'Nurse', sector: 'Healthcare', href: '/categories/hospital',
    looks: [
      { name: 'Teal scrubs', pieces: ['Teal V-neck scrub top', 'Matching scrub trousers', 'White work shoes'], swatches: ['#347b76','#f6f3ed'] },
      { name: 'Navy scrubs', pieces: ['Navy V-neck scrub top', 'Matching scrub trousers', 'White work shoes'], swatches: ['#273b59','#f6f3ed'] },
    ],
  },
  {
    id: 'boy', name: 'Boy', sector: 'School', href: '/categories/school',
    looks: [
      { name: 'Formal uniform', pieces: ['Navy blazer', 'White shirt and striped tie', 'Tailored trousers'], swatches: ['#273855','#f3f1e9'] },
      { name: 'Summer uniform', pieces: ['Short-sleeve white shirt', 'Striped tie', 'Tailored trousers'], swatches: ['#f3f1e9','#45454c'] },
    ],
  },
  {
    id: 'girl', name: 'Girl', sector: 'School', href: '/categories/school',
    looks: [
      { name: 'Formal uniform', pieces: ['Navy blazer', 'White shirt and striped tie', 'Pleated skirt'], swatches: ['#273855','#77787f'] },
      { name: 'Summer uniform', pieces: ['Short-sleeve white shirt', 'Striped tie', 'Pleated skirt'], swatches: ['#f3f1e9','#77787f'] },
    ],
  },
] as const;

export default function UniformLookStudio() {
  const [collectionId, setCollectionId] = useState<(typeof collections)[number]['id']>('doctor');
  const [selection, setSelection] = useState<Record<string, number>>({});
  const collection = collections.find(item => item.id === collectionId) ?? collections[0];
  const lookIndex = selection[collection.id] ?? 0;
  const look = collection.looks[lookIndex];

  function selectLook(index: number) {
    setSelection(previous => ({ ...previous, [collection.id]: index }));
  }

  return (
    <section className={styles.section} id="uniform-studio" aria-labelledby="uniform-studio-title">
      <div className={styles.heading}>
        <div><p className="eyebrow">Uniform studio</p><h2 id="uniform-studio-title">See the uniform on.</h2></div>
        <div><p>Choose a role, then build your own outfit with individual pieces, school colours and a crest.</p><Link className="shop-primary studio-explore" href="/categories">Explore more <span aria-hidden="true">↗</span></Link></div>
      </div>
      <div className={styles.studio}>
        <div className={styles.categories} role="group" aria-label="Uniform category">
          {collections.map(item => (
            <button type="button" key={item.id} aria-pressed={item.id === collectionId} onClick={() => setCollectionId(item.id)}>
              <span>{item.name}</span><small>{item.sector}</small>
            </button>
          ))}
        </div>
        <div className={styles.body}>
          <figure className={styles.stage} aria-labelledby="uniform-look-caption">
            <div className={styles.portrait} key={`${collection.id}-${lookIndex}`}>
              <Image src={`/uniform-studio/${collection.id}-${lookIndex + 1}.webp`} alt={`${collection.name} wearing ${look.pieces.join(', ')}`} fill sizes="(max-width: 700px) 90vw, 45vw" />
            </div>
            <figcaption id="uniform-look-caption" className={styles.caption}><span>{collection.name} / {look.name}</span><span>Outfit preview</span></figcaption>
          </figure>
          <div className={styles.options}>
            <h3>Choose an outfit</h3>
            <div className={styles.looks} role="group" aria-label={`${collection.name} outfits`}>
              {collection.looks.map((item, index) => (
                <button type="button" key={item.name} aria-pressed={lookIndex === index} onClick={() => selectLook(index)}>
                  <span className={styles.thumb}><Image src={`/uniform-studio/${collection.id}-${index + 1}.webp`} alt="" fill sizes="64px" /></span>
                  <span className={styles.optionName}>{item.name}<span className={styles.swatches} aria-hidden="true">{item.swatches.map(color => <i key={color} style={{ background: color }} />)}</span></span>
                  <span className={styles.radio} aria-hidden="true" />
                </button>
              ))}
            </div>
            <div className={styles.details} aria-live="polite">
              <p>In this outfit</p>
              <ul>{look.pieces.map(piece => <li key={piece}>{piece}</li>)}</ul>
            </div>
            <Link className={styles.link} href={collection.href}>Browse {collection.sector.toLowerCase()} uniforms <span aria-hidden="true">↗</span></Link>
          </div>
        </div>
      </div>
    </section>
  );
}
