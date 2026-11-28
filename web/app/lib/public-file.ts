import { stat } from 'node:fs/promises';
import { join } from 'node:path';

function isMissingFile(error: unknown): boolean {
  return error instanceof Error && 'code' in error && error.code === 'ENOENT';
}

export async function publicFileExists(publicPath: string): Promise<boolean> {
  const pathParts = publicPath.replace(/^\/+/, '').split('/');
  if (pathParts.some((part) => part === '..')) {
    throw new Error(`Invalid public asset path: ${publicPath}`);
  }

  try {
    return (await stat(join(process.cwd(), 'public', ...pathParts))).isFile();
  } catch (error) {
    if (isMissingFile(error)) return false;
    throw error;
  }
}
