import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  serverExternalPackages: ['fs', 'path'],
  // Skip static page generation — all pages need client-side Convex
  output: undefined,
};

export default nextConfig;
