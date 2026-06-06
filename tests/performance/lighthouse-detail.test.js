const puppeteer = require('puppeteer');
const fs = require('fs');
const path = require('path');

(async () => {
  let browser;
  try {
    // Dynamically import lighthouse since it is ESM-only
    const { default: lighthouse } = await import('lighthouse');

    console.log('Launching browser for article detail page audit...');
    browser = await puppeteer.launch({
      headless: 'new',
      args: ['--no-sandbox', '--disable-setuid-sandbox']
    });

    const page = await browser.newPage();
    const appUrl = 'http://localhost:3000/article/1';

    console.log(`Navigating to ${appUrl}...`);
    await page.goto(appUrl, { waitUntil: 'networkidle0' });

    console.log('Running Lighthouse audit on article detail page...');
    const { lhr } = await lighthouse(appUrl, {
      port: (new URL(browser.wsEndpoint())).port,
      output: 'json',
      logLevel: 'info',
    });

    const reportsDir = path.join(__dirname, '..', '..', 'performance-reports');
    if (!fs.existsSync(reportsDir)) {
      fs.mkdirSync(reportsDir, { recursive: true });
    }

    const reportPath = path.join(reportsDir, 'article-detail-lighthouse.json');
    fs.writeFileSync(reportPath, JSON.stringify(lhr, null, 2));

    const perfScore = Math.round(lhr.categories.performance.score * 100);
    const accScore = Math.round(lhr.categories.accessibility.score * 100);

    console.log(`Lighthouse audit completed for ${appUrl}`);
    console.log(`- Performance Score: ${perfScore}`);
    console.log(`- Accessibility Score: ${accScore}`);

    if (perfScore < 85) {
      console.warn(`WARNING: Performance score (${perfScore}) is below target budget of 85.`);
    }
    if (accScore < 90) {
      console.warn(`WARNING: Accessibility score (${accScore}) is below target budget of 90.`);
    }

    await browser.close();
    process.exit(0);
  } catch (error) {
    console.error('An error occurred during the article detail Lighthouse audit:', error);
    if (browser) {
      await browser.close();
    }
    process.exit(1);
  }
})();
