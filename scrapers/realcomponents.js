// Real Components search page is a tab-separated inventory table:
//
//   Part Number  Stock Qty  Request Quote
//   <PN row>     <qty>      <button>
//
// Key behaviors observed:
//   - Site normalizes by stripping non-alphanumeric ("M85049-49-2-18W" == "M8504949218W").
//   - When no exact match exists, the site still renders a results header and lists FUZZY
//     alternates (e.g. searching MIL-PRF-87257 returns "MILPRF87252 | 1"). This caused a
//     false positive in the previous version — the regex grabbed digits from the alternate
//     part number and reported them as stock qty.
//   - The exact match is marked in red (HTML color), but we don't need the color — we
//     compare normalized PNs directly.

function normalize(pn) {
  return String(pn || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
}

async function scrape(page, partNumber) {
  try {
    const url = `https://www.realcomponents.com/results.html?user=realcllc&source=yes&part=${encodeURIComponent(partNumber)}&Submit1=Start+Search`;
    await page.goto(url, { waitUntil: 'networkidle2', timeout: 25000 });
    await new Promise(r => setTimeout(r, 600));

    const rows = await page.evaluate(() => {
      const out = [];
      const trs = document.querySelectorAll('tr');
      for (const tr of trs) {
        const cells = Array.from(tr.querySelectorAll('td')).map(td => (td.innerText || '').trim());
        if (cells.length < 2) continue;
        // Exact-match rows append " - Matched Your Search" into the PN cell.
        // Strip that annotation (and anything after double-space) before comparing.
        const rawPn = cells[0];
        const pn = rawPn.split(/\s{2,}|\s-\s/)[0].trim();
        const qtyStr = cells[1];
        const isMatchedExact = /Matched Your Search/i.test(rawPn);
        if (!pn || !/^[A-Z0-9][A-Z0-9\-\/]{2,}$/i.test(pn)) continue;
        if (!/^[\d,]+$/.test(qtyStr.replace(/\s/g, ''))) continue;
        out.push({ pn, qty: parseInt(qtyStr.replace(/[^\d]/g, ''), 10), isMatchedExact });
      }
      return out;
    });

    if (!rows.length) {
      return { vendor: 'Real Components', status: 'not_found', link: url };
    }

    const target = normalize(partNumber);
    const exact = rows.find(r => normalize(r.pn) === target)
      || rows.find(r => r.isMatchedExact);

    if (!exact) {
      // Alternates exist but no exact match. Surface that honestly instead of inventing stock.
      const alt = rows.slice(0, 3).map(r => r.pn).join(', ');
      return {
        vendor: 'Real Components',
        status: 'not_found',
        partNumber,
        message: `No exact match — alternates: ${alt}`,
        link: url
      };
    }

    return {
      vendor: 'Real Components',
      status: 'rfq',
      partNumber: exact.pn,
      stock: `${exact.qty.toLocaleString()} units`,
      price: null,
      message: 'RFQ required — call 888-505-9609 or submit quote request',
      link: url
    };
  } catch (e) {
    return { vendor: 'Real Components', status: 'error', message: e.message };
  }
}

module.exports = { scrape };
