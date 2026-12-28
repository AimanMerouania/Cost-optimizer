import { test, expect, Page } from '@playwright/test';
import { ADMIN_EMAIL, ADMIN_PASSWORD } from './compte';

/**
 * Tests E2E — Gestion des Cultures (CRUD)
 * Couvre : création, affichage liste, navigation détail
 */

async function loginAsAdmin(page: Page) {
    await page.goto('/login');
    await page.fill('input[type="email"]', ADMIN_EMAIL);
    await page.fill('input[type="password"]', ADMIN_PASSWORD);
    await page.click('button[type="submit"]');
    await expect(page).toHaveURL('/', { timeout: 10000 });
}

test.describe('Cultures — Gestion CRUD', () => {

    test.beforeEach(async ({ page }) => {
        await loginAsAdmin(page);
    });

    test('Doit afficher la page des cultures', async ({ page }) => {
        await page.click('a[href="/crops"]');
        await expect(page).toHaveURL(/\/crops/);

        // Should show the page title or "Cultures" heading
        await expect(page.getByRole('heading', { name: 'Mes Cultures' })).toBeVisible({ timeout: 5000 });
    });

    test('Doit afficher le bouton "Nouvelle Culture"', async ({ page }) => {
        await page.click('a[href="/crops"]');
        await expect(page).toHaveURL(/\/crops/);

        const addButton = page.locator('button:has-text("Nouvelle Culture")');
        await expect(addButton).toBeVisible({ timeout: 5000 });
    });

    test('Doit ouvrir le formulaire de création de culture', async ({ page }) => {
        await page.click('a[href="/crops"]');
        await expect(page).toHaveURL(/\/crops/);

        // Le tableau de bord a le même bouton : on attend d'être sur la page des cultures.
        await expect(page.getByRole('heading', { name: 'Mes Cultures' })).toBeVisible();
        await page.click('button:has-text("Nouvelle Culture")');

        // Wait for modal/form to appear
        // Should have form fields for name, variety, surface
        await expect(page.getByLabel(/nom/i)).toBeVisible({ timeout: 5000 });
        await expect(page.getByLabel(/variété/i)).toBeVisible();
        await expect(page.getByLabel(/surface/i)).toBeVisible();
    });

    test('Doit créer une nouvelle culture', async ({ page }) => {
        await page.click('a[href="/crops"]');
        await expect(page).toHaveURL(/\/crops/);

        // Le tableau de bord a le même bouton : on attend d'être sur la page des cultures.
        await expect(page.getByRole('heading', { name: 'Mes Cultures' })).toBeVisible();
        await page.click('button:has-text("Nouvelle Culture")');

        const uniqueName = `Test E2E ${Date.now()}`;

        await page.getByLabel(/nom/i).fill(uniqueName);
        await page.getByLabel(/variété/i).fill('Variété Test');
        await page.getByLabel(/surface/i).fill('3.5');

        // Submit
        const submitButton = page.getByRole('button', { name: /enregistrer|créer|sauvegarder/i });
        if (await submitButton.isVisible()) {
            await submitButton.click();
        }

        // Wait for the crop to appear in the list
        await page.waitForTimeout(2000);

        // The new crop should appear
        const cropCard = page.locator(`text=${uniqueName}`);
        await expect(cropCard).toBeVisible({ timeout: 5000 });
    });
});
