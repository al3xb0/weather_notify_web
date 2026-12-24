// Static build for Cloudflare: `next build` as an export, then the same security
// headers the server would send, written in the _headers format.
import { spawnSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';

process.loadEnvFile('.env.production');
process.env.BUILD_TARGET = 'cloudflare';
process.env.NODE_ENV = 'production';

const { status } = spawnSync('npx next build', {
  shell: true,
  stdio: 'inherit',
});
if (status !== 0) process.exit(status ?? 1);

const { securityHeaders } = await import('../security-headers.mjs');
const lines = [
  '/*',
  ...securityHeaders.map(({ key, value }) => `  ${key}: ${value}`),
  // no-transform keeps Cloudflare from adding its analytics script, which the
  // CSP would block and which has no business on pages with reset tokens.
  '  Cache-Control: public, max-age=0, must-revalidate, no-transform',
  '/_next/static/*',
  '  ! Cache-Control',
  '  Cache-Control: public, max-age=31536000, immutable',
];
writeFileSync('out/_headers', lines.join('\n') + '\n');
