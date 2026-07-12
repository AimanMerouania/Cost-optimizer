const puppeteer = require('puppeteer');
const path = require('path');
const fs = require('fs');

const diagrams = [
  { html: 'render_use_case.html',   png: 'diagramme_use_case.png',        w: 1800, h: 1200 },
  { html: 'render_activite.html',   png: 'diagramme_activite.png',        w: 1800, h: 950 },
  { html: 'render_seq_auth.html',   png: 'diagramme_sequence_auth.png',   w: 1500, h: 780 },
  { html: 'render_seq_cost.html',   png: 'diagramme_sequence_cost.png',   w: 1500, h: 720 },
  { html: 'render_seq_budget.html', png: 'diagramme_sequence_budget.png', w: 1200, h: 550 },
  { html: 'render_seq_roi.html',    png: 'diagramme_sequence_roi.png',    w: 1400, h: 720 },
  { html: 'render_classes.html',    png: 'diagramme_classes.png',         w: 1800, h: 1100 },
  { html: 'render_deploiement.html',png: 'diagramme_deploiement.png',     w: 1400, h: 750 },
];

(async () => {
  const browser = await puppeteer.launch({ headless: 'new', args: ['--no-sandbox'] });
  
  for (const d of diagrams) {
    const htmlPath = path.join(__dirname, d.html);
    if (!fs.existsSync(htmlPath)) {
      console.log(`SKIP: ${d.html} not found`);
      continue;
    }
    
    const page = await browser.newPage();
    await page.setViewport({ width: d.w, height: d.h, deviceScaleFactor: 2 });
    await page.goto('file:///' + htmlPath.replace(/\\/g, '/'), { waitUntil: 'networkidle0' });
    
    const outputPath = path.join(__dirname, '..', d.png);
    await page.screenshot({ path: outputPath, fullPage: false, omitBackground: false });
    
    // Also copy to Diagrammes_UML folder
    const umlDir = path.join(__dirname, '..', 'Diagrammes_UML');
    if (!fs.existsSync(umlDir)) fs.mkdirSync(umlDir, { recursive: true });
    fs.copyFileSync(outputPath, path.join(umlDir, d.png));
    
    console.log(`OK: ${d.png} (${(fs.statSync(outputPath).size / 1024).toFixed(0)} KB)`);
    await page.close();
  }
  
  await browser.close();
  console.log('\nTerminé ! Tous les diagrammes ont été générés.');
})();
