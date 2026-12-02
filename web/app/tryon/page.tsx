import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { readdir } from 'node:fs/promises';
import { join } from 'node:path';
import TryOnStudio from '../components/TryOnStudio';
import { tryOnCategories } from '../../data/tryon';
import { tryOnEnabled } from '../../data/features';

export const metadata: Metadata = {
  title: 'Build Your Look | Uniform World',
  description: 'Mix and match school, sports and medical uniforms in the Uniform World studio.',
};

export default async function TryOnPage() {
  if (!tryOnEnabled) redirect('/categories');

  const assets = await Promise.all(tryOnCategories.map(async ({ id }) => {
    const folder = join(process.cwd(), 'public', 'tryon', id);
    const [photos, masks] = await Promise.all([
      readdir(folder).catch(() => [] as string[]),
      readdir(join(folder, 'masks')).catch(() => [] as string[]),
    ]);
    return [id, [...photos, ...masks.map((name) => `masks/${name}`)]];
  }));
  return <TryOnStudio assets={Object.fromEntries(assets)} />;
}
