import { expect, test } from '@playwright/test';

// En-têtes de sécurité (src/lib/securite/entetes.ts), sur une page et sur la sonde
for (const chemin of ['/', '/api/health']) {
  test(`${chemin} porte les en-têtes de sécurité`, async ({ request }) => {
    const reponse = await request.get(chemin);
    expect(reponse.ok()).toBe(true);
    const entetes = reponse.headers();
    expect(entetes['strict-transport-security']).toBe('max-age=31536000');
    expect(entetes['x-content-type-options']).toBe('nosniff');
    expect(entetes['referrer-policy']).toBe('strict-origin-when-cross-origin');
    expect(entetes['x-frame-options']).toBe('DENY');
    expect(entetes['permissions-policy']).toContain('camera=()');
    const csp = entetes['content-security-policy'];
    expect(csp).toContain("frame-ancestors 'none'");
    expect(csp).toMatch(/script-src 'self' 'nonce-[^']+'/);
    expect(csp).not.toContain("'unsafe-eval'");
  });
}

test("l'accueil se charge sans violation de la CSP", async ({ page }) => {
  await page.addInitScript(() => {
    document.addEventListener('securitypolicyviolation', (e) => {
      console.error(`CSP : ${e.violatedDirective} ${e.blockedURI}`);
    });
  });
  const violations: string[] = [];
  page.on('console', (m) => {
    if (m.text().startsWith('CSP')) violations.push(m.text());
  });
  await page.goto('/', { waitUntil: 'networkidle' });
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  expect(violations).toEqual([]);
});
