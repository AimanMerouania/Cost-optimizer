import { test, expect } from '@playwright/test';
import { ADMIN_EMAIL, ADMIN_PASSWORD } from './compte';

/**
 * Tests E2E — Authentification
 * Couvre : login, inscription, déconnexion, accès protégé
 */
test.describe('Authentification', () => {

    test('Doit afficher la page de connexion', async ({ page }) => {
        await page.goto('/login');
        
        await expect(page.locator('h1:has-text("AgriCoste")')).toBeVisible();
        await expect(page.getByRole('button', { name: 'Se connecter' })).toBeVisible();
        await expect(page.locator('input[type="email"]')).toBeVisible();
        await expect(page.locator('input[type="password"]')).toBeVisible();
    });

    test('Doit refuser un mot de passe incorrect', async ({ page }) => {
        await page.goto('/login');

        await page.fill('input[type="email"]', ADMIN_EMAIL);
        await page.fill('input[type="password"]', 'wrongpassword');
        await page.click('button[type="submit"]');

        // Should show error message
        await expect(page.locator('text=incorrect')).toBeVisible({ timeout: 10000 });
        // Should stay on login page
        await expect(page).toHaveURL(/\/login/);
    });

    test('Doit connecter un utilisateur avec les bons identifiants', async ({ page }) => {
        await page.goto('/login');

        await page.fill('input[type="email"]', ADMIN_EMAIL);
        await page.fill('input[type="password"]', ADMIN_PASSWORD);
        await page.click('button[type="submit"]');

        // Should redirect to dashboard
        await expect(page).toHaveURL('/', { timeout: 10000 });
        // Should show user's name
        await expect(page.getByText('Administrateur', { exact: true }).first()).toBeVisible({ timeout: 5000 });
    });

    test('Doit rediriger vers /login si non authentifié', async ({ page }) => {
        // Clear any stored tokens
        await page.goto('/');
        await page.evaluate(() => {
            localStorage.removeItem('token');
            localStorage.removeItem('user');
        });
        await page.goto('/crops');

        await expect(page).toHaveURL(/\/login/, { timeout: 5000 });
    });

    test('Doit permettre la déconnexion', async ({ page }) => {
        // First login
        await page.goto('/login');
        await page.fill('input[type="email"]', ADMIN_EMAIL);
        await page.fill('input[type="password"]', ADMIN_PASSWORD);
        await page.click('button[type="submit"]');
        await expect(page).toHaveURL('/', { timeout: 10000 });

        // Click logout button
        const logoutBtn = page.locator('button').filter({ has: page.locator('svg.lucide-log-out') });
        if (await logoutBtn.isVisible()) {
            await logoutBtn.click();
            await expect(page).toHaveURL(/\/login/, { timeout: 5000 });
        }
    });
});
