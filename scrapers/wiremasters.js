// WireMasters is a wire/cable/interconnect specialty distributor. Their CDN (Varnish)
// hard-blocks headless browsers, so we can't live-scrape. For parts that plausibly fall
// in their specialty (wire specs, connectors, contacts, backshells), return a pre-filled
// search link Michael can click in Chrome. For anything else (lubes, sealants, gaskets,
// hardware), return not_applicable so the row is clearly marked as out of scope.

const WIRE_PREFIXES = [
  // MIL-spec wires and cables
  'M27500', 'M22759', 'M81381', 'M16878', 'M24643', 'M83420', 'M83421', 'M85045',
  // Connectors, contacts, backshells
  'M85049', 'M83723', 'M39029', 'M38999', 'MS27', 'MS3106', 'MS3108', 'MS3400',
  // Coax
  'M17',
];

function isWireOrElectrical(pn) {
  const p = String(pn || '').toUpperCase().replace(/[\s-]/g, '');
  if (!p) return false;
  if (/\b(WIRE|CABLE|CONNECTOR|CONTACT|BACKSHELL|COAX)\b/.test(pn.toUpperCase())) return true;
  for (const prefix of WIRE_PREFIXES) {
    const norm = prefix.replace(/[\s-]/g, '');
    if (p.startsWith(norm)) return true;
  }
  return false;
}

async function scrape(page, partNumber) {
  if (!isWireOrElectrical(partNumber)) {
    return {
      vendor: 'WireMasters',
      status: 'not_applicable',
      partNumber,
      message: 'Wire/cable specialty vendor — skipped for non-electrical P/N',
      link: null
    };
  }
  // WireMasters uses direct deep-link URLs per part: wiremasters.com/<pn-lowercase>.
  // Using /search?q= loads a stale "no results" shell until the SPA rehydrates — forces
  // the user to reload. Direct path lands on the product page immediately.
  const slug = String(partNumber).toLowerCase();
  return {
    vendor: 'WireMasters',
    status: 'rfq',
    partNumber,
    message: 'Live pricing + ft-qty on WireMasters — click link',
    link: `https://www.wiremasters.com/${encodeURIComponent(slug)}`
  };
}

module.exports = { scrape, isWireOrElectrical };
