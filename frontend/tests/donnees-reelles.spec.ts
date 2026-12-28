import { test, expect, type Page, type APIRequestContext } from '@playwright/test';

/**
 * Tests E2E — Aucune donnée inventée
 * Chaque test crée son propre compte, pour ne pas dépendre des autres.
 */
const API = 'http://localhost:8081/api';

async function nouveauCompte(page: Page, request: APIRequestContext) {
    const email = `essai-${Date.now()}-${Math.floor(Math.random() * 1e6)}@example.com`;
    const password = 'mot-de-passe-de-test';
    const inscription = await request.post(`${API}/auth/register`, { data: { firstName: 'Essai', lastName: 'Test', email, password } });
    expect(inscription.ok(), await inscription.text()).toBeTruthy();
    const headers = { Authorization: `Bearer ${(await inscription.json()).token}` };

    const annee = new Date().getFullYear();
    const culture = await (await request.post(`${API}/crops`, { headers, data: { name: 'Essai', variety: 'Test', surfaceArea: 1, status: 'GROWING' } })).json();
    for (const [amount, date] of [[60000, `${annee}-01-15`], [90000, `${annee - 1}-06-15`]]) {
        const cout = await request.post(`${API}/costs`, { headers, data: { cropId: culture.id, category: 'SEEDS', description: 'Essai', amount, date } });
        expect(cout.ok(), await cout.text()).toBeTruthy();
    }

    const connexion = async () => {
        const alertes = page.waitForResponse(r => r.url().includes('/inventory/alerts/expiring'));
        await page.goto('/login');
        await page.fill('input[type="email"]', email);
        await page.fill('input[type="password"]', password);
        await page.click('button[type="submit"]');
        await expect(page).toHaveURL('/', { timeout: 10000 });
        await alertes;
    };
    return { headers, connexion };
}

const cloche = (page: Page) => page.locator('button').filter({ has: page.locator('svg.lucide-bell') }).first();

test('Sans budget renseigné, aucune alerte de budget', async ({ page, request }) => {
    const compte = await nouveauCompte(page, request);
    await compte.connexion();
    await cloche(page).click();
    await expect(page.getByText(/Budget (Dépassé|Presque Atteint)/)).toHaveCount(0);
});

test('Avec un budget, l\'alerte compare les dépenses de l\'année', async ({ page, request }) => {
    const compte = await nouveauCompte(page, request);
    await request.put(`${API}/users/me`, { headers: compte.headers, data: { annualBudget: 64000 } });
    await compte.connexion();
    await cloche(page).click();
    // 60 000 dépensés cette année ; les 90 000 de l'année passée ne comptent pas
    await expect(page.getByText('Budget Presque Atteint')).toBeVisible({ timeout: 10000 });
    await expect(page.getByText(/60000\.00 MAD cette année sur un budget de 64000 MAD \(94%\)/)).toBeVisible();
});

test('Si le service météo ne répond pas, l\'app le dit', async ({ page, request }) => {
    await page.route(/open-meteo\.com/, route => route.abort());
    const compte = await nouveauCompte(page, request);
    await compte.connexion();
    await expect(page.getByText('Météo indisponible pour le moment')).toBeVisible({ timeout: 15000 });
    await expect(page.getByText(/Mock/)).toHaveCount(0);
});
