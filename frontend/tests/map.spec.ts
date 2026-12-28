import { test, expect } from '@playwright/test';
import { ADMIN_EMAIL, ADMIN_PASSWORD } from './compte';

/**
 * Tests E2E — Carte
 * La carte ne montre que des informations saisies par l'utilisateur.
 */
test('Doit afficher la parcelle et seulement les vues Plan et Satellite', async ({ page, request }) => {
    await page.goto('/login');
    await page.fill('input[type="email"]', ADMIN_EMAIL);
    await page.fill('input[type="password"]', ADMIN_PASSWORD);
    await page.click('button[type="submit"]');
    await expect(page).toHaveURL('/', { timeout: 10000 });

    const nom = `Parcelle ${Date.now()}`;
    const token = await page.evaluate(() => localStorage.getItem('token'));
    const reponse = await request.post('http://localhost:8081/api/crops', {
        headers: { Authorization: `Bearer ${token}` },
        data: { name: nom, variety: 'Test', surfaceArea: 1, status: 'GROWING', gpsCoordinates: [[30.42, -9.21], [30.423, -9.21], [30.423, -9.205]] },
    });
    expect(reponse.ok(), await reponse.text()).toBeTruthy();

    await page.goto('/map');
    await expect(page.getByText(nom).first()).toBeVisible({ timeout: 10000 });
    await expect(page.getByRole('button', { name: 'Plan', exact: true })).toBeVisible();
    await expect(page.getByText(/NDVI|Stress hydrique/i)).toHaveCount(0);

    await page.getByRole('button', { name: 'Satellite' }).click();
    await expect(page.locator('img.leaflet-tile[src*="World_Imagery"]').first()).toBeAttached({ timeout: 10000 });
});
