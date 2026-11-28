import { fileURLToPath } from 'node:url';

/** @type {import('next').NextConfig} */
const config = {
  turbopack: { root: fileURLToPath(new URL('.', import.meta.url)) },
  async rewrites() {
    const api = (process.env.API_URL || 'http://127.0.0.1:8000').replace(/\/$/, '');
    return [{ source: '/api/:path*', destination: `${api}/:path*` }];
  },
};

export default config;
