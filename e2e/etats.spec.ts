import { expect, test, type Page } from '@playwright/test';

// États de chargement, d'erreur, d'introuvable et de fin de liste : ce que le
// cours appelle les finitions. Les server functions sont ralenties ou coupées
// dans le navigateur ; l'API data reste en marche (son arrêt : pannes.spec.ts)
const serverFn = '**/_serverFn/**';

// Un autre sujet que le principal : sa tournée n'est pas encore en cache
async function ouvrirUnAutreSujet(page: Page) {
  await page
    .getByRole('region', { name: /autres? sujets? du jour/ })
    .getByRole('link')
    .first()
    .click();
}

test('un chargement lent montre le volet en attente, puis le sujet', async ({
  page,
}) => {
  await page.goto('/', { waitUntil: 'networkidle' });
  await page.route(serverFn, async (route) => {
    await new Promise((r) => setTimeout(r, 2500));
    await route.continue();
  });
  await ouvrirUnAutreSujet(page);
  await expect(
    page.getByRole('status').filter({ hasText: 'Chargement des données…' }),
  ).toBeVisible();
  await expect(
    page.getByRole('link', { name: 'Rechercher les clients' }),
  ).toBeVisible({ timeout: 10_000 });
});

test('une erreur de données se dit, sans données inventées, puis « Réessayer » recharge', async ({
  page,
}) => {
  await page.goto('/', { waitUntil: 'networkidle' });
  await page.route(serverFn, (route) => route.abort());
  await ouvrirUnAutreSujet(page);
  await expect(
    page.getByRole('heading', { name: 'Données indisponibles' }),
  ).toBeVisible();
  await expect(
    page.getByRole('link', { name: "Retour à l'accueil" }),
  ).toBeVisible();
  await expect(page.getByRole('tab')).toHaveCount(0);

  await page.unroute(serverFn);
  await page.getByRole('button', { name: 'Réessayer' }).click();
  await expect(
    page.getByRole('link', { name: 'Rechercher les clients' }),
  ).toBeVisible();
});

test('404 : une adresse, un sujet ou un client inconnus disent quoi, et où aller', async ({
  page,
}) => {
  const page404 = async (url: string, titre: string) => {
    const reponse = await page.goto(url);
    expect(reponse?.status(), url).toBe(404);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(titre);
  };

  await page404('/nimporte-quoi', 'Page introuvable');
  await page404('/evenements/EVT-999/appels', 'Sujet introuvable');
  await page.getByRole('link', { name: 'Retour aux sujets du jour' }).click();
  await expect(page).toHaveURL(/\/$/);

  await page404('/evenements/EVT-001/appels/CPT-999', 'Client introuvable');
  await page.getByRole('link', { name: "Liste d'appels" }).click();
  await expect(page).toHaveURL(/\/evenements\/EVT-001\/appels$/);
  await expect(
    page.getByRole('list', { name: 'Clients à appeler' }),
  ).toBeVisible();
});

test('une sélection illisible dans l’adresse se dit, et la liste reste pleine', async ({
  page,
}) => {
  await page.goto('/evenements/EVT-001/appels?clients=CPT-999');
  await expect(
    page.getByText(/ne correspond à aucun client de ce sujet/),
  ).toBeVisible();
  await expect(
    page.getByRole('list', { name: 'Clients à appeler' }).getByRole('listitem'),
  ).not.toHaveCount(0);
});

test('tous les appels passés : la liste le dit et propose la suite', async ({
  page,
}) => {
  await page.goto('/evenements/EVT-001/appels?clients=CPT-001', {
    waitUntil: 'networkidle',
  });
  await expect(page.getByText('Tous les appels de la liste')).toHaveCount(0);
  await page
    .getByRole('list', { name: 'Clients à appeler' })
    .getByRole('link')
    .click();
  await page.getByRole('button', { name: 'Marquer comme appelé' }).click();
  await page.getByRole('link', { name: 'Retour à la liste' }).click();

  await expect(
    page.getByText('Tous les appels de la liste sont passés'),
  ).toBeVisible();
  await page.getByRole('link', { name: 'Voir les autres sujets' }).click();
  await expect(page).toHaveURL(/\/$/);
});
