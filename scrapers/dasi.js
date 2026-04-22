async function scrape(page, partNumber) {
  try {
    const url = `https://store.dasi.com/product-search?type=simple&searchterms=${encodeURIComponent(partNumber)}&exact=false`;
    await page.goto(url, { waitUntil: 'networkidle2', timeout: 25000 });
    await new Promise(r => setTimeout(r, 800));

    const text = await page.evaluate(() => document.body.innerText);

    const countMatch = text.match(/(\d+) of (\d+) ITEMS/i);
    if (!countMatch) {
      return { vendor: 'DASI', status: 'not_found', link: url };
    }

    const totalItems = parseInt(countMatch[2]);
    if (totalItems === 0) {
      return { vendor: 'DASI', status: 'not_found', link: url };
    }

    const itemPattern = /^(.+?)\s+\(Quantity:\s*([\d,]+)\)\s*\|\s*(.+)$/gm;
    const items = [];
    let m;
    while ((m = itemPattern.exec(text)) !== null) {
      items.push({
        partNumber: m[1].trim(),
        qty: parseInt(m[2].replace(/,/g, ''), 10),
        type: m[3].trim()
      });
    }

    // DASI often lists multiple variants of the same part under different dash/slash
    // conventions (e.g. M85049-49-2-18W and M85049/49-2-18W). Normalize and aggregate.
    const normalize = s => String(s).toUpperCase().replace(/[^A-Z0-9]/g, '');
    const target = normalize(partNumber);
    const exactRows = items.filter(i => normalize(i.partNumber) === target);

    if (exactRows.length) {
      const totalQty = exactRows.reduce((sum, r) => sum + r.qty, 0);
      // Group by type so "21 BACKSHELL + 5 STRAIN RELIEF" surfaces instead of losing detail
      const byType = {};
      exactRows.forEach(r => { byType[r.type] = (byType[r.type] || 0) + r.qty; });
      const breakdown = Object.entries(byType)
        .map(([type, q]) => `${q.toLocaleString()} ${type}`)
        .join(', ');

      return {
        vendor: 'DASI',
        status: 'rfq',
        partNumber: exactRows[0].partNumber, // display the first canonical form
        stock: `${totalQty.toLocaleString()} O/H (${breakdown})`,
        price: null,
        message: `${exactRows.length} exact match${exactRows.length !== 1 ? 'es' : ''} — RFQ for pricing`,
        link: url
      };
    }

    // No exact match — surface that honestly with the closest alternate.
    const alt = items.slice(0, 3).map(i => i.partNumber).join(', ');
    return {
      vendor: 'DASI',
      status: 'not_found',
      partNumber,
      message: alt ? `No exact match — alternates: ${alt}` : `${totalItems} results but no exact match`,
      link: url
    };
  } catch (e) {
    return { vendor: 'DASI', status: 'error', message: e.message };
  }
}

module.exports = { scrape };
