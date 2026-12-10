# Radical Gardening workshop workbook

Free bonus workbook for the live workshop "How to Build a Garden That Feeds Your Family in One Season."

- `Radical-Gardening-Workbook.pdf`: the finished, fillable PDF (16 pages, US Letter)
- `src/index.html` and `src/styles.css`: the page content and design
- `assets/`: logo, photos (from the webinar slides) and fonts (Fraunces and Source Sans 3, SIL Open Font License)
- `build/`: build scripts

## Rebuild

Needs Node with Playwright (Chromium), Python 3 with pypdf, and poppler (`pdftoppm`) for previews.

```bash
workbook/build/build.sh
```

This renders the HTML to PDF, adds fillable text fields and checkboxes over every writing line and box, and writes page previews to `out/`. To change wording, edit `src/index.html` and run the build again.
