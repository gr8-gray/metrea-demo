// Boeing's shop is a client-side Angular SPA that detects headless browsers — results
// never render to puppeteer (body stays at ~700 chars, nav+footer only, even after 15s).
// Confirmed 2026-04-18. Direct pre-filled search link is the honest path.
//
// URL format verified against Boeing's actual search UI 2026-04-18:
//   https://shop.boeing.com/boeingsearch?query=<pn-lowercase>
// The earlier `/search?q=` path landed on a shell page that did not trigger the search.
async function scrape(page, partNumber) {
  const slug = String(partNumber).toLowerCase();
  return {
    vendor: 'Boeing Distribution',
    status: 'rfq',
    partNumber,
    message: 'Boeing results render in browser only — click link to view',
    link: `https://shop.boeing.com/boeingsearch?query=${encodeURIComponent(slug)}`
  };
}

module.exports = { scrape };
