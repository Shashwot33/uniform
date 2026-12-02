import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import UniformBuilder from '../../components/UniformBuilder';
import UniformLookStudio from '../../components/UniformLookStudio';
import ShopCatalog from '../../components/ShopCatalog';
import styles from '../../components/ShopCatalog.module.css';
import { catalog, categorySlugs, type CatalogGender } from '../../../data/catalog';
import type { CategorySlug } from '../../../data/categories';
import { uniformBuilderEnabled, uniformLookStudioEnabled } from '../../../data/features';

type Props = {
  params: Promise<{ category: string }>;
  searchParams: Promise<{ g?: string }>;
};

function isCategory(value: string): value is CategorySlug {
  return categorySlugs.some((slug) => slug === value);
}

function getGender(value: string | undefined): CatalogGender {
  return value === 'women' ? 'women' : 'men';
}

export function generateStaticParams() {
  return categorySlugs.map((category) => ({ category }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { category } = await params;
  if (!isCategory(category)) return { title: 'Category not found | Uniform makers' };
  const entry = catalog[category];
  return {
    title: `${entry.name} uniforms | Uniform makers`,
    description: entry.description,
  };
}

export default async function CategoryPage({ params, searchParams }: Props) {
  const [{ category }, query] = await Promise.all([params, searchParams]);
  if (!isCategory(category)) notFound();

  const gender = getGender(query.g);
  const entry = catalog[category];

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <nav className={styles.crumbs} aria-label="Breadcrumb">
          <Link href="/categories">Categories</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">{entry.name}</span>
        </nav>
        <h1>{entry.name} <em>uniforms</em></h1>
        <p>{entry.description}</p>
      </header>

      <div id="uniform-catalog"><ShopCatalog category={category} key={gender} initialGender={gender} /></div>
      {(uniformLookStudioEnabled || uniformBuilderEnabled) && <div className={styles.preview}>
        {uniformLookStudioEnabled && <UniformLookStudio key={category} mode="categories" category={category} />}
        {uniformBuilderEnabled && <UniformBuilder key={gender} category={category} initialGender={gender} />}
      </div>}

      <nav className={styles.actions} aria-label="Uniform enquiries">
        <Link className="button-line" href="/#estimator">Get a bulk estimate</Link>
        <Link className="text-link" href="/contact">Ask about this set</Link>
      </nav>
    </div>
  );
}
