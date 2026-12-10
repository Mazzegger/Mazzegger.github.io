const {chromium} = require('playwright');
const fs = require('fs');
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({viewport: {width: 430, height: 932}, deviceScaleFactor: 3});
  const p = await ctx.newPage();
  const refuse = async () => { for (const t of ['Refuser', 'Tout refuser']) { const l = p.getByRole('button', {name: t}); if (await l.count()) { await l.first().click(); await p.waitForTimeout(500); return; } } };
  const lazy = async (H) => { for (let y = 0; y < H; y += 350) { await p.evaluate((y) => window.scrollTo(0, y), y); await p.waitForTimeout(220); } await p.evaluate(() => window.scrollTo(0, 0)); await p.waitForTimeout(1200); };
  const navBox = () => p.evaluate(() => { for (const e of document.querySelectorAll('nav,div,footer')) { const s = getComputedStyle(e); const r = e.getBoundingClientRect(); if (s.position === 'fixed' && r.bottom >= innerHeight - 2 && r.height < 120 && r.width > 300) return {x: r.x, y: r.y, w: r.width, h: r.height}; } return null; });
  const hideNav = () => p.evaluate(() => { for (const e of document.querySelectorAll('nav,div,footer')) { const s = getComputedStyle(e); const r = e.getBoundingClientRect(); if (s.position === 'fixed' && r.bottom >= innerHeight - 2 && r.height < 120 && r.width > 300) e.style.display = 'none'; } });
  await p.goto('https://resy-flex.com/', {waitUntil: 'networkidle', timeout: 90000}); await p.waitForTimeout(2500); await refuse(); await lazy(6200);
  fs.writeFileSync('nav_box.json', JSON.stringify(await navBox()));
  await p.screenshot({path: 'home_top.png'});
  for (const [n, y] of [['home_best', 600], ['home_cities', 2215]]) { await p.evaluate((y) => window.scrollTo(0, y), y); await p.waitForTimeout(900); await p.screenshot({path: n + '.png'}); }
  await p.evaluate(() => window.scrollTo(0, 0)); await p.waitForTimeout(600);
  // recherche : saisie d'une ville
  const inp = p.locator('input').first();
  try { await inp.click({timeout: 5000}); await p.waitForTimeout(600); await inp.type('Abidjan', {delay: 120}); await p.waitForTimeout(1800); await p.screenshot({path: 'home_search.png'}); } catch (e) { console.log('search fail', e.message); }
  await p.goto('https://resy-flex.com/', {waitUntil: 'networkidle'}); await p.waitForTimeout(2000); await lazy(6200);
  await hideNav(); await p.screenshot({path: 'home_nonav.png', fullPage: true});
  await p.goto('https://resy-flex.com/about', {waitUntil: 'networkidle'}); await p.waitForTimeout(2000); await lazy(3000);
  for (const [n, y] of [['about_steps', 470], ['about_steps2', 760], ['about_engage', 1110]]) { await p.evaluate((y) => window.scrollTo(0, y), y); await p.waitForTimeout(800); await p.screenshot({path: n + '.png'}); }
  await p.goto('https://resy-flex.com/partner/advantages', {waitUntil: 'networkidle'}); await p.waitForTimeout(2500); await lazy(3000);
  await p.screenshot({path: 'partner_top.png'});
  await b.close();
})();
