import { expect, test } from '@playwright/test';
import { modeDonnees, modeleEnDirect, sansMotInterdit } from './outils';

// Les trois échanges avec l'IA (ADR 0010) : ses réponses sont écrites à
// l'avance et relues ; seule l'API data en a, le scénario de démo n'en a pas.

test('démo : sans réponse prévue, ni « Corriger » ni « Saisir un sujet »', async ({
  page,
  request,
}) => {
  test.skip((await modeDonnees(request)) !== 'demo', 'mode demo seulement');
  await page.goto('/', { waitUntil: 'networkidle' });
  await expect(page.getByText('sujets repérés')).toBeVisible();
  await expect(page.getByRole('link', { name: /Saisir un sujet/ })).toHaveCount(
    0,
  );
  await page.goto('/evenements/EVT-003', { waitUntil: 'networkidle' });
  await expect(
    page.getByRole('link', { name: 'Rechercher les clients' }),
  ).toBeVisible();
  await expect(page.getByRole('button', { name: 'Corriger' })).toHaveCount(0);
});

test.describe('API data', () => {
  test.beforeEach(async ({ request }) => {
    test.skip((await modeDonnees(request)) !== 'api', 'mode api seulement');
  });

  test("l'accueil ne montre pas les sujets qu'on n'ouvre qu'en répondant à l'IA", async ({
    page,
  }) => {
    await page.goto('/', { waitUntil: 'networkidle' });
    await expect(page.getByText('3 sujets repérés')).toBeVisible();
    await expect(page.getByText(/Lavande fine|Rose de Damas/)).toHaveCount(0);
  });

  test("« Corriger » : la remarque prévue, la réponse de l'IA, puis le sujet corrigé", async ({
    page,
  }) => {
    await page.goto('/evenements/EVT-003', { waitUntil: 'networkidle' });
    await page.getByRole('button', { name: 'Corriger' }).click();
    const champ = page.getByLabel('Votre remarque');
    await expect(champ).toBeFocused();

    // Une phrase non prévue : l'écran le dit, sans réponse inventée
    await champ.fill('Et le jasmin ?');
    await page.getByRole('button', { name: 'Envoyer' }).click();
    await expect(page.getByText('Pas de réponse prévue')).toBeVisible();

    await page
      .getByRole('button', { name: /Regarde seulement la lavande fine/ })
      .click();
    await expect(champ).toHaveValue(
      'Regarde seulement la lavande fine, pas le lavandin.',
    );
    await page.getByRole('button', { name: 'Envoyer' }).click();
    const reponse = page.getByRole('region', { name: "Réponse de l'IA" });
    await expect(reponse).toContainText('Compris : ');
    await expect(reponse).toContainText(/avant : \d+ produits/);
    await expect(reponse).toContainText(
      /Réponse pré-calculée · .+ · relue par une personne/,
    );
    await sansMotInterdit(page);

    await page.getByRole('link', { name: 'Voir le sujet corrigé' }).click();
    await expect(page).toHaveURL(/\/evenements\/EVT-005$/);
    await expect(
      page.getByRole('heading', { level: 1, name: /Lavande fine/ }),
    ).toBeVisible();
  });

  test('« Saisir un sujet » : la fiche, la question de précision, puis le sujet choisi', async ({
    page,
    request,
  }) => {
    // Modèle ouvert : « Saisir un sujet » répond en direct (ADR 0013)
    test.skip(await modeleEnDirect(request), 'phrases prévues : sans modèle');
    await page.goto('/', { waitUntil: 'networkidle' });
    await page.getByRole('link', { name: /Saisir un sujet/ }).click();
    await expect(
      page.getByRole('heading', { level: 1, name: 'Saisir un sujet' }),
    ).toBeVisible();

    await page
      .getByRole('button', { name: /rose de Damas en Bulgarie/ })
      .click();
    await page.getByRole('button', { name: 'Envoyer' }).click();
    await expect(page.getByRole('region', { name: 'Compris' })).toContainText(
      /rose de Damas/i,
    );
    const question = page.getByRole('heading', { level: 2, name: /rose/ });
    await expect(question).toBeInViewport();
    await sansMotInterdit(page);

    await page
      .getByRole('link', { name: 'Seulement la rose de Damas' })
      .click();
    await expect(page).toHaveURL(/\/evenements\/EVT-006$/);
    await expect(
      page.getByRole('heading', { level: 1, name: /Rose de Damas/ }),
    ).toBeVisible();
    // Le sujet choisi a sa tournée
    await page.getByRole('link', { name: /rechercher les clients/i }).click();
    await expect(page).toHaveURL(/\/evenements\/EVT-006\/clients/);
  });

  test('« Toutes les roses » ouvre le sujet de départ', async ({
    page,
    request,
  }) => {
    // Modèle ouvert : « Saisir un sujet » répond en direct (ADR 0013)
    test.skip(await modeleEnDirect(request), 'phrases prévues : sans modèle');
    await page.goto('/saisir-un-sujet', { waitUntil: 'networkidle' });
    await page
      .getByLabel("L'actualité")
      .fill(
        '  la récolte de rose de damas en Bulgarie a été divisée par deux en 2025 ',
      );
    await page.getByRole('button', { name: 'Envoyer' }).click();
    await page.getByRole('link', { name: 'Toutes les roses' }).click();
    await expect(page).toHaveURL(/\/evenements\/EVT-004$/);
  });
});
