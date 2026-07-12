import { test, expect, Page } from '@playwright/test';

/**
 * Tests E2E — Dashboard & Navigation
 * Couvre : affichage KPI, graphiques, navigation entre pages
 */

// Helper to login before each test
async function loginAsAdmin(page: Page) {
    await page.goto('/login');
    await page.fill('input[type="email"]', 'aymanmerouania5@gmail.com');
    await page.fill('input[type="password"]', 'password123');
    await page.click('button[type="submit"]');
    await expect(page).toHaveURL('/', { timeout: 10000 });
}

test.describe('Dashboard', () => {

    test.beforeEach(async ({ page }) => {
        await loginAsAdmin(page);
    });

    test('Doit afficher le message de bienvenue avec le prénom', async ({ page }) => {
        await expect(page.locator('text=Bonjour')).toBeVisible({ timeout: 5000 });
    });

    test('Doit afficher les 4 KPI cards', async ({ page }) => {
        // The 4 KPI cards: OPEX, CAPEX, Revenus, Bénéfice
        await expect(page.locator('text=Charges Opérationnelles')).toBeVisible({ timeout: 5000 });
        await expect(page.locator('text=Charges Fixes')).toBeVisible();
        await expect(page.locator('text=Revenus des Récoltes')).toBeVisible();
        await expect(page.locator('text=Bénéfice Brut')).toBeVisible();
    });

    test('Doit afficher le graphique de trésorerie mensuelle', async ({ page }) => {
        await expect(page.locator('text=Flux de Trésorerie Mensuelle')).toBeVisible({ timeout: 5000 });
    });

    test('Doit afficher le bloc Focus Budgétaire', async ({ page }) => {
        await expect(page.locator('text=Focus Budgétaire')).toBeVisible({ timeout: 5000 });
    });

    test('Doit afficher le graphique Performance par Culture', async ({ page }) => {
        await expect(page.locator('text=Performance par Culture')).toBeVisible({ timeout: 5000 });
    });
});

test.describe('Navigation', () => {

    test.beforeEach(async ({ page }) => {
        await loginAsAdmin(page);
    });

    test('Doit naviguer vers la page Cultures', async ({ page }) => {
        await page.click('a[href="/crops"]');
        await expect(page).toHaveURL(/\/crops/, { timeout: 5000 });
    });

    test('Doit naviguer vers la page Dépenses', async ({ page }) => {
        await page.click('a[href="/costs"]');
        await expect(page).toHaveURL(/\/costs/, { timeout: 5000 });
    });

    test('Doit naviguer vers la page Récoltes', async ({ page }) => {
        await page.click('a[href="/harvests"]');
        await expect(page).toHaveURL(/\/harvests/, { timeout: 5000 });
    });

    test('Doit naviguer vers la page Inventaire', async ({ page }) => {
        await page.click('a[href="/inventory"]');
        await expect(page).toHaveURL(/\/inventory/, { timeout: 5000 });
    });

    test('Doit naviguer vers la page Carte', async ({ page }) => {
        await page.click('a[href="/map"]');
        await expect(page).toHaveURL(/\/map/, { timeout: 5000 });
    });

    test('Doit afficher le nom de l\'utilisateur dans la navbar', async ({ page }) => {
        await expect(page.locator('text=Ayman')).toBeVisible({ timeout: 5000 });
    });

    test('Doit afficher "Admin" pour l\'utilisateur admin', async ({ page }) => {
        await expect(page.locator('text=Admin')).toBeVisible({ timeout: 5000 });
    });
});
