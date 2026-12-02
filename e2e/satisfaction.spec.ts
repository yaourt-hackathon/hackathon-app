import { expect, test, type Page } from '@playwright/test';

const liste = (page: Page) =>
  page.getByRole('list', { name: 'Clients à appeler' });

/** Marque comme passés tous les appels d'EVT-001, puis revient à la liste. */
async function toutAppeler(page: Page) {
  // networkidle : les boutons ne répondent qu'une fois la page hydratée
  await page.goto('/evenements/EVT-001/appels', { waitUntil: 'networkidle' });
  const liens = liste(page).getByRole('link');
  await expect(liens.first()).toBeVisible();
  const nb = await liens.count();
  await liens.first().click();
  for (let i = 1; i <= nb; i++) {
    // On attend la fiche i : sinon le clic marquerait encore la précédente
    await expect(page.getByText(`Appel ${i} sur ${nb}`)).toBeVisible();
    const marquer = page.getByRole('button', { name: 'Marquer comme appelé' });
    await marquer.click();
    await expect(marquer).toHaveAttribute('aria-pressed', 'true');
    if (i < nb)
      await page.getByRole('link', { name: 'Client suivant' }).click();
  }
  await page.getByRole('link', { name: 'Retour à la liste' }).click();
  await expect(
    page.getByText('Tous les appels de la liste sont passés'),
  ).toBeVisible();
}

/** Le pied ne défile pas : la question se voit, la page ne défile pas. */
async function visibleSansDefiler(page: Page, texte: string) {
  await expect(page.getByRole('heading', { name: texte })).toBeInViewport();
  const { hauteurPage, ecran } = await page.evaluate(() => ({
    hauteurPage: document.documentElement.scrollHeight,
    ecran: window.innerHeight,
  }));
  expect(hauteurPage, texte).toBeLessThanOrEqual(ecran);
}

test("la question n'apparaît qu'une fois tous les appels passés", async ({
  page,
}) => {
  await page.goto('/evenements/EVT-001/appels', { waitUntil: 'networkidle' });
  await expect(
    page.getByRole('heading', { name: 'Ce sujet valait-il vos appels ?' }),
  ).toHaveCount(0);
});

// La maquette du volet (640 px) et le téléphone (390 px)
for (const [largeur, hauteur] of [
  [640, 720],
  [390, 844],
] as const) {
  test(`« Pas vraiment », un motif, puis « Merci », en ${largeur}×${hauteur}`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: largeur, height: hauteur });
    await toutAppeler(page);

    await visibleSansDefiler(page, 'Ce sujet valait-il vos appels ?');
    await expect(
      page.getByText("Démo : la réponse n'est pas enregistrée"),
    ).toBeVisible();
    await expect(
      page.getByRole('button', { name: 'Oui', exact: true }),
    ).toBeVisible();
    // Sans réponse, rien ne bloque
    await expect(
      page.getByRole('link', { name: 'Voir les autres sujets' }),
    ).toBeVisible();

    await page.getByRole('button', { name: 'Pas vraiment' }).click();
    const motif = page.getByRole('heading', {
      name: "Qu'est-ce qui n'allait pas ?",
    });
    // Le focus suit la question, le lecteur d'écran l'annonce
    await expect(motif).toBeFocused();
    await visibleSansDefiler(page, "Qu'est-ce qui n'allait pas ?");
    for (const bouton of [
      'Clients déjà au courant',
      'Trop tôt pour appeler',
      'Clients peu concernés',
      'Passer',
    ]) {
      await expect(page.getByRole('button', { name: bouton })).toBeVisible();
    }
    await expect(page.getByRole('textbox')).toHaveCount(0);

    await page.getByRole('button', { name: 'Trop tôt pour appeler' }).click();
    await expect(page.getByRole('heading', { name: 'Merci' })).toBeFocused();
    await expect(
      page.getByText("Démo : noté ici seulement, rien n'est enregistré"),
    ).toBeVisible();
    await visibleSansDefiler(page, 'Merci');
  });
}

test('« Oui » remercie, et la question ne revient pas au retour d’une fiche', async ({
  page,
}) => {
  await toutAppeler(page);
  await page.getByRole('button', { name: 'Oui', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Merci' })).toBeFocused();

  await liste(page).getByRole('link').first().click();
  await page.getByRole('link', { name: 'Liste' }).click();
  await expect(page.getByRole('heading', { name: 'Merci' })).toBeVisible();
  await expect(
    page.getByRole('button', { name: 'Oui', exact: true }),
  ).toHaveCount(0);

  // Gardés dans l'onglet : recharger ne perd ni les appels ni la réponse
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Merci' })).toBeVisible();
  await expect(page.getByText(/^(\d+) appels? passés? sur \1$/)).toBeVisible();

  // Rien ne quitte l'onglet : un autre onglet repart de zéro
  const autre = await page.context().newPage();
  await autre.goto(page.url(), { waitUntil: 'networkidle' });
  await expect(autre.getByText(/^0 appel passé sur \d+$/)).toBeVisible();
  await expect(autre.getByRole('heading', { name: 'Merci' })).toHaveCount(0);
});
