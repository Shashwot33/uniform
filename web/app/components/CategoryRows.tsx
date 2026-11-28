import Link from 'next/link';
import { homeContent } from '../../data/home';

type Category = {
  slug: string;
  name: string;
  number: string;
  description: string;
};

export default function CategoryRows({ categories }: { categories: readonly Category[] }) {
  return (
    <section className="home-categories" aria-labelledby="home-categories-heading">
      <div className="home-section-heading home-categories-heading">
        <p className="eyebrow">03 / Categories</p>
        <h2 className="section-heading" id="home-categories-heading">{homeContent.categories.heading}</h2>
      </div>
      <div className="category-row-list">
        {categories.map((category) => (
          <Link className="home-category-row" href={`/categories/${category.slug}`} key={category.slug}>
            <span className="home-category-number">{category.number}</span>
            <span className="home-category-name">{category.name}</span>
            <span className="home-category-description">
              {category.description}
            </span>
            <span className="home-category-arrow" aria-hidden="true">
              <svg viewBox="0 0 32 32" fill="none">
                <path d="M5 16h21M17 6l10 10-10 10" />
              </svg>
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
