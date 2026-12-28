import { test, expect, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
import * as XLSX from 'xlsx';
import { ADMIN_EMAIL, ADMIN_PASSWORD } from './compte';

/**
 * Tests E2E — Exports
 * Télécharge vraiment les fichiers depuis la page Analyse et vérifie leur contenu.
 */

const API = 'http://localhost:8081/api';

async function telecharger(page: Page, bouton: string) {
    const attente = page.waitForEvent('download', { timeout: 10000 });
    await page.getByRole('button', { name: bouton }).click();
    const fichier = await attente;
    return { nom: fichier.suggestedFilename(), contenu: readFileSync(await fichier.path()) };
}

test.describe('Exports de la page Analyse', () => {
    test.use({ locale: 'fr-FR' });

    let culture: string;

    test.beforeEach(async ({ page, request }) => {
        await page.goto('/login');
        await page.fill('input[type="email"]', ADMIN_EMAIL);
        await page.fill('input[type="password"]', ADMIN_PASSWORD);
        await page.click('button[type="submit"]');
        await expect(page).toHaveURL('/', { timeout: 10000 });

        culture = `Export ${Date.now()}`;
        const token = await page.evaluate(() => localStorage.getItem('token'));
        const reponse = await request.post(`${API}/crops`, {
            headers: { Authorization: `Bearer ${token}` },
            data: { name: culture, variety: 'Test', surfaceArea: 2, plantingDate: '2026-03-01', status: 'PLANTED', expectedYield: 3000, marketPricePerKg: 2 },
        });
        expect(reponse.ok(), await reponse.text()).toBeTruthy();

        await page.goto('/analysis');
        await expect(page.getByText(culture).first()).toBeVisible({ timeout: 10000 });
    });

    test('Doit télécharger un PDF qui contient le tableau', async ({ page }) => {
        const { nom, contenu } = await telecharger(page, 'Export PDF');
        expect(nom).toMatch(/^analyse_rentabilite_\d+\.pdf$/);
        const texte = contenu.toString('latin1');
        expect(texte.startsWith('%PDF-')).toBeTruthy();
        expect(texte).toContain(culture);
        // 3000 kg x 2 = 6 000, avec un espace que le PDF sait afficher
        expect(texte).toContain('(6 000)');
    });

    test('Doit télécharger un fichier Excel lisible', async ({ page }) => {
        const { nom, contenu } = await telecharger(page, 'Export Excel');
        expect(nom).toMatch(/^analyse_rentabilite_\d+\.xlsx$/);
        const lignes = XLSX.utils.sheet_to_json(XLSX.read(contenu).Sheets['Rapport']);
        expect(JSON.stringify(lignes)).toContain(culture);
    });
});
