import type { NextConfig } from "next";

const nextConfig: any = {
  typescript: {
    ignoreBuildErrors: true,
  },
  poweredByHeader: false, // Remove X-Powered-By header (security + minor perf)
  compress: true, // Gzip/Brotli compression for all responses

  reactStrictMode: false,
  serverExternalPackages: [
    'langsmith',
    'ws',
    'langchain',
    '@langchain/core',
    '@prisma/client',
    '.prisma/client',
    'pg',
    '@prisma/adapter-pg',
  ],
  allowedDevOrigins: [
    ".space-z.ai",
  ],
  // Performance: tree-shake large icon/component libraries
  experimental: {
    optimizePackageImports: [
      'lucide-react',
      'framer-motion',
      '@radix-ui/react-accordion',
      '@radix-ui/react-alert-dialog',
      '@radix-ui/react-dialog',
      '@radix-ui/react-dropdown-menu',
      '@radix-ui/react-popover',
      '@radix-ui/react-select',
      '@radix-ui/react-tabs',
      '@radix-ui/react-toast',
      '@radix-ui/react-tooltip',
      'recharts',
      'date-fns',
      'react-syntax-highlighter',
    ],
  },
  // Optimize images with modern formats
  images: {
    formats: ['image/avif', 'image/webp'],
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**',
      },
    ],
  },
  async redirects() {
    return [
      {
        source: '/services/high-performance-full-stack-websites',
        destination: '/services/full-stack-websites',
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
