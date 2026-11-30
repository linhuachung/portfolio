const isDevelopment = process.env.NODE_ENV === 'development';
const scriptSources = isDevelopment ? "'self' 'unsafe-inline' 'unsafe-eval'" : "'self' 'unsafe-inline'";
const connectSources = isDevelopment ? "'self' https: ws:" : "'self' https:";

/** @type {import('next').NextConfig} */
const nextConfig = {
  // The floating dev badge sat over page content in local review.
  devIndicators: false,
  // A second build folder (NEXT_DIST_DIR) lets a production build run beside `next dev`.
  distDir: process.env.NEXT_DIST_DIR || '.next',
  eslint: {
    // Lint all source, not only Next's default folders.
    dirs: ['src', 'prisma', 'tests']
  },
  // Single source for the public résumé link (content/public-content.js points here).
  async redirects() {
    return [{
      // The navigation calls the page Expertise.
      source: '/expertise',
      destination: '/services',
      permanent: false
    }, {
      source: '/cv',
      destination: 'https://drive.google.com/file/d/1EueZG0rO636nQ1B5BfwWZtoMDmotF_yd/view?usp=sharing',
      permanent: false
    }];
  },
  async headers() {
    return [{
      source: '/(.*)',
      headers: [
        { key: 'X-Content-Type-Options', value: 'nosniff' },
        { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
        { key: 'X-Frame-Options', value: 'DENY' },
        { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
        { key: 'Content-Security-Policy', value: `default-src 'self'; img-src 'self' data: blob: https:; style-src 'self' 'unsafe-inline'; script-src ${scriptSources}; font-src 'self' data:; connect-src ${connectSources}; frame-ancestors 'none'; base-uri 'self'; form-action 'self'; object-src 'none'` },
        // HTTPS only from the first visit on (the custom domain gets no HSTS from the host otherwise).
        ...( isDevelopment ? [] : [{ key: 'Strict-Transport-Security', value: 'max-age=31536000; includeSubDomains' }] )
      ]
    }, {
      // Logos, certificates and previews in public/assets: reused for a day, then refreshed in the
      // background for up to a week. (Next sends max-age=0 for public files by default.)
      source: '/assets/:path*',
      headers: [{ key: 'Cache-Control', value: 'public, max-age=86400, stale-while-revalidate=604800' }]
    }];
  },
  images: {
    // Optimized copies are kept a week; uploads get a new address, so a replaced image is never stale.
    minimumCacheTTL: 604800,
    formats: ['image/avif', 'image/webp'],
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '*.s3.*.amazonaws.com',
        pathname: '/**'
      },
      {
        protocol: 'https',
        hostname: '*.s3.amazonaws.com',
        pathname: '/**'
      },
      // Support for custom CloudFront URLs if AWS_S3_BASE_URL is set
      ...( process.env.AWS_S3_BASE_URL ? (() => {
        try {
          const baseUrl = new URL( process.env.AWS_S3_BASE_URL );
          return [{
            protocol: baseUrl.protocol.replace( ':', '' ),
            hostname: baseUrl.hostname,
            pathname: '/**'
          }];
        } catch {
          return [];
        }
      })() : [] )
    ]
  }
};

export default nextConfig;
