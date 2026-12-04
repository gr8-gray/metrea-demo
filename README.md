METREA DEMO — AIRCRAFT STATUS BOARD + PARTS LOOKUP
=================================================

WHAT'S INSIDE
-------------
Two tools in one app:
  1. KC-130 Status Board — 6-airframe HUD: open MAFs, phase status,
     inspections, pending parts (click any part to jump to Parts Lookup).
  2. Parts Lookup — enter a P/N; the tool queries SkyGeek live
     and returns direct links for DASI, WireMasters, Boeing,
     and RealComponents.


ONE-TIME SETUP
--------------
1. Install Node.js (LTS) from https://nodejs.org  (click Next through
   the installer — default options are fine).
2. Unzip this folder anywhere on your machine (Desktop is fine).


TO RUN
------
Double-click  start.bat

  - First run will install dependencies (~30 sec, one time only).
  - Server starts on http://localhost:3001
  - Your browser will open automatically.
  - To stop: close the black command window.


PAGES
-----
  Home          http://localhost:3001/
  Status Board  http://localhost:3001/status-board.html
  Parts Lookup  http://localhost:3001/scraper.html
  Settings      http://localhost:3001/settings.html


VENDOR CREDENTIALS (OPTIONAL)
-----------------------------
Open the Settings page. Add your logins for DASI, Boeing,
WireMasters, or RealComponents. Saved locally only — never
leaves your machine. Leave any blank and that vendor will
return a direct search link instead of live stock.

Two vendors are always direct-link only (their sites block
automation at the CDN):
  - WireMasters (Varnish 403 on headless browsers)
  - Boeing Distribution (Angular SPA, requires real browser)
The tool handles this automatically — click the link, vendor
page opens in your browser.


TROUBLESHOOTING
---------------
- "node is not recognized" — install Node.js, then reopen start.bat.
- Port 3001 already in use — close any other demo window, then retry.
- Scraper returns "not_found" for a P/N you know exists — try the
  direct link in the results table; the vendor site may have moved
  the listing.


CONTACT
-------
Eric Gray  —  github.com/gr8-gray
