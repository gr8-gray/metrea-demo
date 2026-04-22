async function scrape(page, partNumber) {
  try {
    await page.goto(`https://skygeek.com/search.php?search_query=${encodeURIComponent(partNumber)}`, {
      waitUntil: 'networkidle2', timeout: 20000
    });

    const result = await page.evaluate((pn) => {
      const wraps = document.querySelectorAll('.kuResultWrap');
      if (!wraps.length) return null;

      for (const wrap of wraps) {
        const text = wrap.innerText || '';
        // Match exact MFR part number
        if (!text.includes(pn)) continue;

        const priceMatch = text.match(/OUR PRICE:\s*USD\s*([\d,]+\.?\d*)/i);
        const stockMatch = text.match(/(In-Stock:[^\n\*]+|Orderable:[^\n]+)/i);
        const rawLink = wrap.querySelector('a[href*="skygeek.com"]')?.href
          || wrap.querySelector('a[href]')?.href;
        const link = (rawLink && rawLink.startsWith('http'))
          ? rawLink
          : `https://skygeek.com/search.php?search_query=${encodeURIComponent(pn)}`;
        const nameMatch = text.split('\n').find(l => l.length > 10 && !l.includes('PART #') && !l.includes('PRICE') && !l.includes('QTY'));

        return {
          name: nameMatch?.trim() || pn,
          price: priceMatch ? parseFloat(priceMatch[1].replace(',', '')) : null,
          stock: stockMatch ? stockMatch[1].trim() : 'Check site',
          link
        };
      }
      return null;
    }, partNumber);

    if (!result || !result.price) return {
      vendor: 'SkyGeek',
      status: 'not_found',
      link: `https://skygeek.com/search.php?search_query=${encodeURIComponent(partNumber)}`
    };

    return { vendor: 'SkyGeek', status: 'found', partNumber, ...result };
  } catch (e) {
    return { vendor: 'SkyGeek', status: 'error', message: e.message };
  }
}

module.exports = { scrape };
