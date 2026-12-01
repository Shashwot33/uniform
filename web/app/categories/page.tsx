import type { Metadata } from 'next';
import UniformLookStudio from '../components/UniformLookStudio';
import ShopCatalog from '../components/ShopCatalog';

export const metadata: Metadata = {
  title: 'Categories | Uniform makers',
  description: 'Preview and shop uniforms for schools, colleges and hospitals.',
};

export default function CategoriesPage() {
  return (
    <>
      <UniformLookStudio mode="categories" />
      <div className="page-wrap shop-category-content"><ShopCatalog /></div>
    </>
  );
}
