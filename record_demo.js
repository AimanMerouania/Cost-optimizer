const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

async function scrollDown(page) {
    await page.evaluate(async () => {
        await new Promise((resolve) => {
            let totalHeight = 0;
            const distance = 55;
            const timer = setInterval(() => {
                const scrollHeight = document.documentElement.scrollHeight;
                window.scrollBy(0, distance);
                totalHeight += distance;
                if (totalHeight >= scrollHeight - window.innerHeight) {
                    clearInterval(timer);
                    resolve();
                }
            }, 25);
        });
    });
}

async function scrollUp(page) {
    await page.evaluate(async () => {
        await new Promise((resolve) => {
            let currentScroll = window.scrollY;
            const distance = 55;
            const timer = setInterval(() => {
                window.scrollBy(0, -distance);
                currentScroll -= distance;
                if (currentScroll <= 0) {
                    clearInterval(timer);
                    resolve();
                }
            }, 25);
        });
    });
}

async function run() {
    console.log("Launching Chromium browser in headless mode with Full HD viewport...");
    const browser = await chromium.launch({ headless: true });
    
    const context = await browser.newContext({
        viewport: { width: 1920, height: 1080 },
        recordVideo: {
            dir: path.join(__dirname, 'videos'),
            size: { width: 1920, height: 1080 }
        }
    });

    const page = await context.newPage();
    
    // Log browser messages
    page.on('console', msg => console.log('BROWSER LOG:', msg.text()));
    page.on('pageerror', err => console.error('BROWSER ERROR:', err.message));

    console.log("Navigating to LoginPage...");
    await page.goto('http://localhost:5173/login', { waitUntil: 'networkidle' });
    
    console.log("Setting local storage flags to disable onboarding wizard...");
    await page.evaluate(() => {
        localStorage.setItem('rivulis_onboarding_completed', 'true');
    });
    await page.waitForTimeout(2000);

    console.log("Typing login credentials...");
    await page.fill('input[type="email"]', 'aymanmerouania5@gmail.com');
    await page.fill('input[type="password"]', 'password123');
    await page.waitForTimeout(1000);

    console.log("Submitting login form...");
    await page.click('button[type="submit"]');
    
    // Wait for URL to change to dashboard
    await page.waitForURL('**/', { waitUntil: 'networkidle', timeout: 15000 });
    
    await page.evaluate(() => {
        localStorage.setItem('rivulis_onboarding_completed', 'true');
    });
    await page.waitForTimeout(4000); // Allow dashboard charts to render

    // Smooth scroll dashboard
    console.log("Viewing Dashboard...");
    await scrollDown(page);
    await page.waitForTimeout(1500);
    await scrollUp(page);
    await page.waitForTimeout(1500);

    const paths = [
        { path: '/tasks', label: 'Tâches' },
        { path: '/map', label: 'Carte' },
        { path: '/crops', label: 'Cultures' },
        { path: '/harvests', label: 'Récoltes' },
        { path: '/costs', label: 'Dépenses' },
        { path: '/budgets', label: 'Budgets' },
        { path: '/labor', label: 'Main-d\'oeuvre' },
        { path: '/irrigation', label: 'Irrigation' },
        { path: '/inventory', label: 'Inventaire' },
        { path: '/analysis', label: 'Analyse' },
        { path: '/settings', label: 'Paramètres' },
        { path: '/help', label: 'Aide' }
    ];

    for (const item of paths) {
        console.log(`Navigating to ${item.label}...`);
        try {
            const selector = `a[href="${item.path}"]`;
            await page.waitForSelector(selector, { timeout: 4000 });
            await page.click(selector);
        } catch (e) {
            console.log(`Could not click link for ${item.label}, navigating directly...`);
            await page.goto(`http://localhost:5173${item.path}`, { waitUntil: 'networkidle' });
        }
        await page.waitForTimeout(4000); // Wait for page data to load

        // Perform page-specific interactions to make the video extremely dynamic!
        if (item.path === '/crops') {
            console.log("Interacting with Crops page: Creating a new crop...");
            try {
                // Click "Nouvelle Culture" button
                await page.click('button:has-text("Nouvelle Culture")');
                await page.waitForTimeout(1500);
                
                // Fill form fields
                await page.fill('input[placeholder="Ex: Blé tendre"]', 'Tomates sous serre');
                await page.waitForTimeout(500);
                await page.fill('input[placeholder="Ex: Apache"]', 'Daniella');
                await page.waitForTimeout(500);
                await page.fill('input[placeholder="0.00"]', '2.5');
                await page.waitForTimeout(1000);
                
                // Click Enregistrer
                await page.click('button:has-text("Enregistrer la culture")');
                console.log("Crop created successfully.");
            } catch (err) {
                console.error("Failed to create crop in video:", err.message);
            }
            await page.waitForTimeout(4000);
        } else if (item.path === '/costs') {
            console.log("Interacting with Costs page: Adding a new expense for the new crop...");
            try {
                // Select newly created crop
                await page.selectOption('select', { label: 'Tomates sous serre (Daniella)' });
                await page.waitForTimeout(2000);

                // Click "Nouvelle Dépense" button
                await page.click('button:has-text("Nouvelle Dépense")');
                await page.waitForTimeout(1500);
                
                // Fill form fields
                await page.fill('input[placeholder="ex: Achat d\'engrais NPK"]', 'Engrais NPK pour Tomates');
                await page.waitForTimeout(500);
                await page.fill('input[placeholder="0.00"]', '1400');
                await page.waitForTimeout(1000);
                
                // Click Enregistrer
                await page.click('button:has-text("Enregistrer")');
                console.log("Expense saved successfully.");
            } catch (err) {
                console.error("Failed to add cost in video:", err.message);
            }
            await page.waitForTimeout(3000);
        } else if (item.path === '/inventory') {
            console.log("Interacting with Inventory page: Searching items...");
            try {
                // Search for "Engrais"
                const searchSelector = 'input[placeholder*="Rechercher"]';
                await page.focus(searchSelector);
                await page.type(searchSelector, 'Engrais', { delay: 150 });
                await page.waitForTimeout(3000); // Let them view search results
                
                // Clear search
                await page.fill(searchSelector, '');
                await page.press(searchSelector, 'Enter');
            } catch (err) {
                console.error("Failed to search inventory in video:", err.message);
            }
            await page.waitForTimeout(2000);
        } else if (item.path === '/map') {
            console.log("Interacting with Map page: Selecting a parcel...");
            try {
                // Wait for leaflet polygon to be clickable and click it to show detail sidebar
                await page.waitForSelector('.leaflet-interactive', { timeout: 5000 });
                // Click the first polygon
                const polygons = await page.$$('.leaflet-interactive');
                if (polygons.length > 0) {
                    await polygons[0].click();
                    console.log("Selected a parcel on the map.");
                    await page.waitForTimeout(3000);
                }
            } catch (err) {
                console.log("No map parcels to click or map load timeout.");
            }
        }

        await scrollDown(page);
        await page.waitForTimeout(1500);
        await scrollUp(page);
        await page.waitForTimeout(1500);
    }

    console.log("Closing browser and saving video...");
    const videoPath = await page.video().path();
    console.log("Playwright temporary video path:", videoPath);

    await context.close();
    await browser.close();

    const finalName = 'demo_soutenance.webm';
    const workspaceDest = path.join(__dirname, finalName);
    const rapportDest = 'c:/Users/USER/.gemini/antigravity-ide/scratch/pfe-rapport/demo_soutenance.webm';
    const artifactDest = 'c:/Users/USER/.gemini/antigravity/brain/9cb6703b-2cfe-476e-8848-861990c4e27b/demo_soutenance.webm';

    await new Promise(resolve => setTimeout(resolve, 3000));

    if (fs.existsSync(videoPath)) {
        try {
            fs.copyFileSync(videoPath, workspaceDest);
            console.log(`Copied video to workspace: ${workspaceDest}`);
        } catch (e) {
            console.error(`Could not copy to workspace: ${e.message}`);
        }
        
        try {
            fs.copyFileSync(videoPath, rapportDest);
            console.log(`Copied video to rapport directory: ${rapportDest}`);
        } catch (e) {
            console.error(`Could not copy to rapport dir: ${e.message}`);
        }

        try {
            fs.copyFileSync(videoPath, artifactDest);
            console.log(`Copied video to artifact: ${artifactDest}`);
        } catch (e) {
            console.error(`Could not copy to artifact dir: ${e.message}`);
        }
        
        try {
            fs.unlinkSync(videoPath);
            fs.rmdirSync(path.join(__dirname, 'videos'), { recursive: true });
        } catch (e) {}
    } else {
        console.error("Video file does not exist at temporary path!");
    }
    
    console.log("Video generation process finished successfully!");
    process.exit(0);
}

run().catch(console.error);
