import { expect, test, type APIRequestContext } from '@playwright/test';
import { modeDonnees } from './outils';

// L'assistant IA en direct (ADR 0013) n'existe que si le modèle tourne : en
// CI, sans Ollama, il est absent et le reste de l'app ne change pas.
async function modeleEnDirect(request: APIRequestContext) {
  if ((await modeDonnees(request)) !== 'api') return false;
  const port = process.env.DATA_API_PORT ?? '8000';
  const reponse = await request.get(
    `http://localhost:${port}/discussion/disponible`,
  );
  if (!reponse.ok()) return false;
  const etat = (await reponse.json()) as { disponible?: boolean };
  return etat.disponible === true;
}

test("la fiche n'a le bloc « Préparer avec l'IA » que si le modèle tourne", async ({
  page,
  request,
}) => {
  const enDirect = await modeleEnDirect(request);
  await page.goto('/evenements/EVT-001/appels/CPT-003', {
    waitUntil: 'networkidle',
  });
  const bloc = page.getByRole('region', { name: "Préparer avec l'IA" });
  await expect(bloc).toHaveCount(enDirect ? 1 : 0);
  test.skip(!enDirect, "sans modèle, il n'y a rien d'autre à vérifier");

  // Une question courante : le code répond depuis les données, sans attendre
  await bloc.getByRole('button', { name: 'Poser une question' }).click();
  await bloc
    .getByRole('textbox', { name: 'Votre question' })
    .fill('Pourquoi ce client ?');
  await bloc.getByRole('button', { name: 'Envoyer' }).click();
  await expect(
    bloc.getByRole('list', { name: "Conversation avec l'IA" }),
  ).toContainText('Pourquoi ce client ?', { timeout: 60_000 });
});

test('« Saisir un sujet » répond en direct si le modèle tourne', async ({
  page,
  request,
}) => {
  const enDirect = await modeleEnDirect(request);
  test.skip(!enDirect, 'sans modèle, ce sont les phrases prévues (ADR 0012)');
  await page.goto('/saisir-un-sujet', { waitUntil: 'networkidle' });
  await expect(page.getByText(/^En direct avec /)).toBeVisible();
});
