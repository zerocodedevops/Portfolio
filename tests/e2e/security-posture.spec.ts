import { expect, test } from '@playwright/test';

const publishedUnits = [
  { name: 'Portfolio', path: '/', status: 200 },
  { name: 'J.Barranco', path: '/proyectos/jbarranco', status: 200 },
  { name: 'NeighNetZ', path: '/proyectos/neighnet', status: 200 },
  { name: 'ZeroDelay', path: '/zerodelay', status: 200 },
  { name: 'Analytics', path: '/proyectos/analytics/dashboard', status: 301 },
  { name: 'Crypto', path: '/proyectos/crypto', status: 301 },
  { name: 'ZeroVanity', path: '/proyectos/zerovanity', status: 200 },
  { name: 'Zero Chaos', path: '/reformas', status: 200 },
  { name: 'ZeroShop', path: '/proyectos/zeroshop/', status: 200 },
  { name: 'ZeroPlague', path: '/proyectos/zeroplague', status: 200 },
  { name: 'ZeroAtelier', path: '/proyectos/zeroatelier', status: 200 },
  { name: 'ZeroRisk', path: '/proyectos/zerorisk', status: 200 },
  { name: 'InciNet', path: '/proyectos/incinet/', status: 301 },
] as const;

test.describe('Published Hosting security posture', () => {
  test.skip(!process.env.PLAYWRIGHT_BASE_URL, 'Security response headers require the published Hosting Preview');

  for (const unit of publishedUnits) {
    test(`${unit.name} serves hardened Hosting headers`, async ({ request, baseURL }) => {
      const response = await request.get(new URL(unit.path, baseURL).toString(), {
        maxRedirects: 0,
      });
      const headers = response.headers();
      const csp = headers['content-security-policy'] ?? '';
      // CSP parsing ignores empty tokens between semicolons; assert the effective directives below.
      const directives = Object.fromEntries(
        csp.split(';').map((part) => {
          const [name, ...values] = part.trim().split(/\s+/);
          return [name, values];
        }).filter(([name]) => name),
      );

      expect(response.status(), `${unit.name} status`).toBe(unit.status);
      expect(csp, 'CSP is present and non-empty').not.toBe('');
      expect(directives['default-src']).toContain("'self'");
      expect(directives['object-src']).toContain("'none'");
      expect(directives['frame-ancestors']).toContain("'none'");
      expect(directives['script-src-attr']).toContain("'none'");
      expect(directives['script-src']).not.toContain("'unsafe-eval'");
      expect(headers['strict-transport-security']).toContain('max-age=');
      expect(headers['x-content-type-options']).toBe('nosniff');
      expect(headers['x-frame-options']).toBe('DENY');
      expect(headers['referrer-policy']).toBe('strict-origin-when-cross-origin');
      expect(headers['permissions-policy']).toContain('camera=()');
      expect(headers['cache-control']).toContain('no-store');

      if (unit.status === 301) {
        expect(headers.location).toBe(unit.name === 'InciNet' ? '/proyectos/incinet' : '/');
      }
    });
  }
});
