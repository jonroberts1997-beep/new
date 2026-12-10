// Render the workbook HTML to PDF and record where every fillable field sits.
// Usage: node build/render.js <out-raw.pdf> <out-fields.json>
const path = require('path');
const fs = require('fs');
const { chromium } = require('playwright');

(async () => {
  const [outPdf, outFields] = process.argv.slice(2);
  const src = 'file://' + path.resolve(__dirname, '../src/index.html');
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 816, height: 1056 } });
  await page.emulateMedia({ media: 'print' });
  await page.goto(src, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);

  const report = await page.evaluate(() => {
    const PX_TO_PT = 0.75; // 96 px per inch, 72 pt per inch
    const pages = [...document.querySelectorAll('.page')];
    const overflow = [];
    const fields = [];
    pages.forEach((pg, i) => {
      const pr = pg.getBoundingClientRect();
      // Content overflow check: anything except the footer must end above the footer.
      const footer = pg.querySelector('.footer');
      const limit = footer.getBoundingClientRect().top - 6;
      pg.querySelectorAll('*').forEach(el => {
        if (el.closest('.footer') || el.classList.contains('badge')) return;
        const r = el.getBoundingClientRect();
        if (r.height > 0 && r.bottom > limit) overflow.push({ page: i + 1, tag: el.tagName, cls: el.className, bottom: Math.round(r.bottom - pr.top), limit: Math.round(limit - pr.top) });
      });
      let n = 0;
      pg.querySelectorAll('.wline, .blank, .cb:not(.deco)').forEach(el => {
        const r = el.getBoundingClientRect();
        const kind = el.classList.contains('cb') ? 'check' : 'text';
        n += 1;
        fields.push({
          page: i,
          name: `p${String(i + 1).padStart(2, '0')}_${kind}_${n}`,
          kind,
          // PDF coordinates: origin at bottom-left, in points
          x: (r.left - pr.left) * PX_TO_PT,
          y: (pr.bottom - r.bottom) * PX_TO_PT,
          w: r.width * PX_TO_PT,
          h: r.height * PX_TO_PT,
        });
      });
    });
    return { pageCount: pages.length, overflow, fields };
  });

  await page.pdf({ path: outPdf, width: '8.5in', height: '11in', printBackground: true, margin: { top: 0, right: 0, bottom: 0, left: 0 }, preferCSSPageSize: true });
  fs.writeFileSync(outFields, JSON.stringify(report.fields, null, 1));
  console.log(`pages: ${report.pageCount}, fields: ${report.fields.length}`);
  if (report.overflow.length) {
    const seen = new Set();
    report.overflow.forEach(o => { const k = o.page; if (!seen.has(k)) { seen.add(k); console.log('OVERFLOW', JSON.stringify(o)); } });
  } else console.log('no overflow');
  await browser.close();
})();
