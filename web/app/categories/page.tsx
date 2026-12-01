import type { Metadata } from 'next';
import Link from 'next/link';
import UniformBuilder from '../components/UniformBuilder';
import ShopCatalog from '../components/ShopCatalog';
import { categories } from '../../data/categories';
import { catalog } from '../../data/catalog';

export const metadata: Metadata = {
  title: 'Categories | Uniform makers',
  description: 'Pick where the uniform will be worn.',
};

export default function CategoriesPage() {
  return (
    <div className="categories-index page-wrap">
      <header className="categories-index-heading">
        <p className="eyebrow">Uniforms by institution</p>
        <h1 className="display-heading">Categories</h1>
        <p>Pick where the uniform will be worn.</p>
      </header>
      <UniformBuilder />
      <div className="category-row-list categories-index-list">
        {categories.map((category) => {
          const count = catalog[category.slug].genders.men.pieces.length
            + catalog[category.slug].genders.women.pieces.length;
          return (
            <Link
              className="home-category-row categories-index-row"
              href={`/categories/${category.slug}`}
              key={category.slug}
            >
              <span className="home-category-number">{category.number}</span>
              <span className="home-category-name">{category.name}</span>
              <span className="home-category-description">
                <span>{category.description}</span>
                <small>{count} pieces</small>
              </span>
              <span className="home-category-arrow" aria-hidden="true">
                <svg viewBox="0 0 32 32" fill="none">
                  <path d="M5 16h21M17 6l10 10-10 10" />
                </svg>
              </span>
            </Link>
          );
        })}
      </div>
      <ShopCatalog />
    </div>
  );
}
