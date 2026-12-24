import type { NextConfig } from 'next';
import { securityHeaders } from './security-headers.mjs';

// Every page renders in the browser and talks to the Core API, so Cloudflare
// gets plain files. The Docker image keeps the standalone server.
const isCloudflare = process.env.BUILD_TARGET === 'cloudflare';

const nextConfig: NextConfig = isCloudflare
  ? { output: 'export' }
  : {
      output: 'standalone',
      async headers() {
        return [{ source: '/:path*', headers: securityHeaders }];
      },
    };

export default nextConfig;
