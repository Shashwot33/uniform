import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import UniformBuilder from '../../components/UniformBuilder';
import UniformLookStudio from '../../components/UniformLookStudio';
import ShopCatalog from '../../components/ShopCatalog';
import GenderToggle from '../../components/GenderToggle';
import { resolvePieceArtwork } from '../../lib/catalog-images';
import { catalog, categorySlugs, type CatalogGender } from '../../../data/catalog';
import type { CategorySlug } from '../../../data/categories';
import { uniformBuilderEnabled } from '../../../data/features';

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
    <div className="category-page">
      <UniformLookStudio key={category} mode="categories" category={category} />
      {uniformBuilderEnabled && <UniformBuilder key={gender} category={category} initialGender={gender} />}
      <header className="category-page-header page-wrap">
        <nav className="breadcrumbs" aria-label="Breadcrumb">
          <Link href="/categories">Categories</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">{entry.name}</span>
        </nav>
        <div className="category-page-title-row">
          <div>
            <p className="eyebrow">{entry.description}</p>
            <h1 className="display-heading">{entry.name}</h1>
          </div>
          <GenderToggle category={category} gender={gender} />
        </div>
      </header>

      <div id="uniform-catalog" className="page-wrap shop-category-content"><ShopCatalog category={category} key={gender} initialGender={gender} /></div>

      <nav className="category-scene-actions page-wrap" aria-label="Uniform enquiries">
        <Link className="button-line" href="/#estimator">Get a bulk estimate</Link>
        <Link className="text-link" href="/contact">Ask about this set</Link>
      </nav>
    </div>
  );
}
