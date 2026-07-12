const { chromium } = require('playwright');
const path = require('path');
const { spawn } = require('child_process');

async function run() {
    console.log("Starting Vite dev server...");
    const viteProcess = spawn('npm', ['run', 'dev'], {
        cwd: path.join(__dirname, 'frontend'),
        stdio: 'pipe',
        shell: true
    });

    viteProcess.stdout.on('data', data => console.log('VITE:', data.toString()));
    viteProcess.stderr.on('data', data => console.error('VITE ERR:', data.toString()));

    // Wait 5 seconds for Vite to be ready
    await new Promise(resolve => setTimeout(resolve, 5000));

    console.log("Vite is running. Launching browser...");
    const browser = await chromium.launch({ headless: true });
    const context = await browser.newContext({
        viewport: { width: 1280, height: 800 }
    });
    
    // Inject fake token into local storage so we bypass login
    const page = await context.newPage();
    
    // Log browser console to node console to debug blank page
    page.on('console', msg => console.log('BROWSER LOG:', msg.text()));
    page.on('pageerror', err => console.error('BROWSER ERROR:', err.message));
    page.on('requestfailed', request => console.error('FAILED REQ:', request.url(), request.failure().errorText));

    // Other API intercepts to prevent loading errors (evaluated LAST because added FIRST)
    await page.route('**/*/api/**', route => {
        if (route.request().url().includes('/src/')) {
            route.continue();
        } else {
            route.fulfill({
                status: 200,
                contentType: 'application/json',
                body: JSON.stringify({ content: [], totalElements: 0 })
            });
        }
    });

    // Intercept API requests (be careful not to intercept Vite's src/api/)
    await page.route('**/*/api/auth/**', route => route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ token: "fake-token" })
    }));
    
    // Inventory Items
    await page.route('**/*/api/inventory', route => route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
            content: [
                { id: 1, name: "Engrais NPK 15-15-15", category: "FERTILIZER", quantity: 500, unit: "kg", unitPrice: 2.5, totalValue: 1250, minThreshold: 100, isLowStock: false, isExpired: false },
                { id: 2, name: "Graines de Tomate", category: "SEEDS", quantity: 5, unit: "kg", unitPrice: 15.0, totalValue: 75, minThreshold: 10, isLowStock: true, isExpired: false },
                { id: 3, name: "Tuyau Goutte à Goutte", category: "IRRIGATION", quantity: 2000, unit: "m", unitPrice: 0.8, totalValue: 1600, minThreshold: 500, isLowStock: false, isExpired: false }
            ],
            totalElements: 3,
            totalPages: 1
        })
    }));

    // Inventory Summary
    await page.route('**/*/api/inventory/summary', route => route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
            totalValue: 125000,
            lowStockCount: 2,
            expiringCount: 1,
            totalItems: 45
        })
    }));

    // Crops (required for Harvests and Irrigation pages)
    await page.route('**/*/api/crops', route => route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
            content: [
                { id: 1, name: "Tomates Plein Champ", variety: "Marmande", surfaceArea: 5 },
                { id: 2, name: "Pommes de terre", variety: "Spunta", surfaceArea: 10 }
            ]
        })
    }));

    // Harvests
    await page.route('**/*/api/harvests/crop/**', route => route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
            content: [
                { id: 1, cropId: 1, cropName: "Tomates Plein Champ", date: "2025-08-15", quantity: 5000, unit: "KG", unitPrice: 1.2, revenue: 6000, customer: "Centrale d'achat", qualityGrade: "A" },
                { id: 2, cropId: 1, cropName: "Tomates Plein Champ", date: "2025-08-20", quantity: 2000, unit: "KG", unitPrice: 1.1, revenue: 2200, customer: "Marché local", qualityGrade: "B" }
            ],
            totalElements: 2,
            totalPages: 1
        })
    }));

    // Irrigation
    await page.route('**/*/api/irrigation/crop/**', route => route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
            content: [
                { id: 1, cropId: 1, date: "2025-07-01", waterVolume: 120.5, durationMinutes: 180, energyCost: 15.0, operatorName: "Ahmed", status: "COMPLETED" },
                { id: 2, cropId: 1, date: "2025-07-05", waterVolume: 250.0, durationMinutes: 300, energyCost: 35.5, operatorName: "Youssef", status: "COMPLETED" }
            ],
            totalElements: 2,
            totalPages: 1
        })
    }));



    console.log("Setting up local storage and navigating...");
    await page.goto('http://localhost:5173/');
    await page.evaluate(() => {
        localStorage.setItem('token', 'fake-jwt-token');
        localStorage.setItem('user', JSON.stringify({ id: 1, email: 'admin@rivulis.com', roles: ['ADMIN'], firstName: 'Aiman', lastName: 'B' }));
        localStorage.setItem('rivulis_onboarding_completed', 'true');
    });

    // 1. Inventory Screenshot
    console.log("Taking Inventory screenshot...");
    await page.goto('http://localhost:5173/inventory', { waitUntil: 'networkidle' });
    try {
        await page.waitForSelector('h2', { timeout: 10000 });
    } catch (e) {
        console.error("Timeout waiting for h2. Page content:");
        console.log(await page.content());
    }
    await page.waitForTimeout(2000); // Wait for animations
    await page.screenshot({ path: 'screen_inventory.png' });

    // 2. Harvests Screenshot
    console.log("Taking Harvests screenshot...");
    await page.goto('http://localhost:5173/harvests', { waitUntil: 'networkidle' });
    await page.waitForSelector('h2', { timeout: 10000 }).catch(() => {});
    await page.waitForTimeout(2000);
    await page.screenshot({ path: 'screen_harvests.png' });

    // 3. Irrigation Screenshot
    console.log("Taking Irrigation screenshot...");
    await page.goto('http://localhost:5173/irrigation', { waitUntil: 'networkidle' });
    await page.waitForSelector('h2', { timeout: 10000 }).catch(() => {});
    await page.waitForTimeout(2000);
    await page.screenshot({ path: 'screen_irrigation.png' });

    console.log("Screenshots captured successfully!");
    
    await browser.close();
    viteProcess.kill();
    process.exit(0);
}

run().catch(console.error);
