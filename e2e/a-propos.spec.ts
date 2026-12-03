import { expect, test } from '@playwright/test';

// Ce qui est simulé se dit sur toutes les pages, et le bandeau mène au détail
test('le bandeau de démo ouvre « À propos »', async ({ page }) => {
  await page.goto('/');
  const bandeau = page.getByRole('complementary', {
    name: 'Version de démonstration',
  });
  // Prototype : le modèle répond en direct sur la machine (ADR 0013)
  await expect(bandeau).toContainText(
    /Démo · les réponses de l'IA sont pré-calculées|Prototype · l'assistant IA répond en direct/,
  );
  await bandeau.getByRole('link', { name: 'À propos' }).click();

  await expect(page).toHaveURL(/\/a-propos$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('À propos');
  for (const titre of ['Réel', 'Simulé', 'Pourquoi']) {
    await expect(page.getByRole('heading', { name: titre })).toBeVisible();
  }
  await expect(
    page.getByRole('link', { name: 'Le code sur GitHub' }),
  ).toHaveAttribute(
    'href',
    'https://github.com/yaourt-hackathon/hackathon-app',
  );
  // Le bandeau reste, sur cette page comme sur les autres
  await expect(bandeau).toBeVisible();
});
