import type { Metadata } from 'next';
import { uniformLookStudioEnabled } from '../../data/features';
import UniformLookStudio from '../components/UniformLookStudio';
import ShopCatalog from '../components/ShopCatalog';
import styles from '../components/ShopCatalog.module.css';

export const metadata: Metadata = {
  title: 'Categories | Uniform makers',
  description: 'Preview and shop uniforms for schools, colleges and hospitals.',
};

export default function CategoriesPage() {
  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <h1>Uniform <em>collections</em></h1>
        <p>Explore uniforms for schools, colleges and hospitals.</p>
      </header>
      <ShopCatalog />
      {uniformLookStudioEnabled && <div className={styles.preview}><UniformLookStudio mode="categories" /></div>}
    </div>
  );
}
