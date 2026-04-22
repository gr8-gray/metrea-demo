const puppeteer = require('puppeteer-core');
const skygeek = require('./skygeek');
const dasi = require('./dasi');
const realcomponents = require('./realcomponents');
const wiremasters = require('./wiremasters');
const boeing = require('./boeing');
const fs = require('fs');

function findChrome() {
  const paths = [
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    process.env.LOCALAPPDATA + '\\Google\\Chrome\\Application\\chrome.exe',
    process.env.CHROME_PATH
  ].filter(Boolean);

  for (const p of paths) {
    try { fs.accessSync(p); return p; } catch {}
  }
  throw new Error('Chrome not found. Install Chrome or set CHROME_PATH env variable.');
}

async function scrapeAll(partNumber, credentials = {}) {
  const executablePath = findChrome();
  const browser = await puppeteer.launch({
    executablePath,
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage']
  });

  const scrapers = [skygeek, dasi, realcomponents, wiremasters, boeing];

  const results = await Promise.allSettled(
    scrapers.map(async (scraper) => {
      const page = await browser.newPage();
      await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36');
      try {
        return await scraper.scrape(page, partNumber, credentials);
      } finally {
        await page.close();
      }
    })
  );

  await browser.close();

  return results.map(r =>
    r.status === 'fulfilled' ? r.value : { status: 'error', message: r.reason?.message }
  );
}

module.exports = { scrapeAll };
