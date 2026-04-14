const puppeteer = require('puppeteer');
const path = require('path');
const fs = require('fs');

const contracts = [
  { file: 'niggun_halev_contract.html',        out: 'piano.pdf' },
  { file: 'niggun_halev_guitar_contract.html', out: 'guitar.pdf' },
];

(async () => {
  const browser = await puppeteer.launch({ headless: true });

  for (const { file, out } of contracts) {
    console.log(`Generating ${out}...`);
    const page = await browser.newPage();
    const url = 'file:///' + path.resolve(__dirname, file).replace(/\\/g, '/');
    await page.goto(url, { waitUntil: 'networkidle0', timeout: 30000 });

    // Wait for fonts and images
    await page.waitForFunction(() => document.fonts.ready.then(() => true));
    await new Promise(r => setTimeout(r, 500));

    const pdfPath = path.join(__dirname, out);
    await page.pdf({
      path: pdfPath,
      format: 'A4',
      printBackground: true,
      margin: { top: '0', right: '0', bottom: '0', left: '0' },
    });

    console.log(`  ✓ Saved: ${pdfPath} (${(fs.statSync(pdfPath).size / 1024).toFixed(0)} KB)`);
    await page.close();
  }

  await browser.close();
  console.log('Done.');
})();
