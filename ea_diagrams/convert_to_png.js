const puppeteer = require('puppeteer');
const path = require('path');
const fs = require('fs');

async function captureDiagram(file, width, height) {
    const browser = await puppeteer.launch({
        headless: "new",
        args: ['--no-sandbox']
    });
    const page = await browser.newPage();
    
    // Set viewport to the requested size
    await page.setViewport({ width, height, deviceScaleFactor: 2 }); // 2x for high resolution
    
    const filePath = `file:///${path.resolve(__dirname, file).replace(/\\/g, '/')}`;
    console.log(`Loading ${filePath}...`);
    
    await page.goto(filePath, { waitUntil: 'networkidle0', timeout: 30000 });
    
    // Wait for mermaid to finish rendering (just in case)
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    const outputName = file.replace('.html', '.png');
    await page.screenshot({ path: path.resolve(__dirname, outputName), fullPage: true });
    
    console.log(`Saved ${outputName}`);
    await browser.close();
}

async function main() {
    const diagrams = [
        { file: '01_use_case.html', w: 1450, h: 1100 },
        { file: '02_class_diagram.html', w: 1550, h: 1000 },
        { file: '03_seq_authentification.html', w: 1450, h: 900 },
        { file: '04_seq_gestion_couts.html', w: 1550, h: 1100 },
        { file: '05_seq_dashboard_roi.html', w: 1450, h: 1000 },
        { file: '06_seq_budget.html', w: 1450, h: 900 }
    ];

    for (const d of diagrams) {
        if (fs.existsSync(path.resolve(__dirname, d.file))) {
            await captureDiagram(d.file, d.w, d.h);
        } else {
            console.log(`Skipping ${d.file} - not found`);
        }
    }
}

main().catch(console.error);
