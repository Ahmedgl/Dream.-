# DREAM HOUSE — Fayoum Real Estate

## GitHub Pages deployment
All website files are located in the repository root. Upload the contents of this folder (not the enclosing ZIP folder) to the root of your GitHub repository.

1. Create/open your GitHub repository.
2. Choose **Add file → Upload files**.
3. Upload all files in this folder, preserving their names.
4. Commit the changes.
5. In **Settings → Pages**, select **Deploy from a branch**, choose `main` and `/ (root)`, then save.

Open `index.html` locally or use GitHub Pages after deployment.

## Project files
- `index.html` — application page
- `styles.css` — website styles and unified DREAM HOUSE visual identity
- `app.js` — application logic
- `pdf-engine.js` — PDF catalog generation
- `imported-data.js` — imported property records
- `supabase.sql` — database schema
- `excel-import.sql` — imported Excel records for Supabase

## Existing data
The original imported property data and SQL files are preserved from the supplied project. The website's existing local-browser data behavior is unchanged.

## Supabase
If using Supabase, run `supabase.sql` first, then `excel-import.sql` in the Supabase SQL editor. Do not run the import repeatedly unless you intend to re-import those records.

## Notes
- The login credentials and application behavior remain as defined in the supplied source files.
- This package contains the complete set of files present in the supplied project archive; no external asset folder was included in that archive.

## PDF catalog layout
Property exports use a polished A4 layout with six listings per page (two columns × three rows), read right-to-left. Each listing has a consistent title bar, clear price area, address row, structured facts and an additional-details area. Client reports remain three records per page. No oversized promotional cover is inserted.

## PDF visual identity
The PDF uses a restrained corporate palette: deep forest green `#183D35`, warm ivory `#F5F4EF`, champagne gold `#B59A68`, soft sage `#EEF1EC`, and dark graphite `#26332F`. The page background is warm ivory with a subtle white glow; property cards remain white for maximum readability. The previous bright green, lavender and burgundy page treatment has been removed.

## PDF contact header
The compact header displays `DREAM HOUSE`, `Engineer Ahmed Galal`, `01035032020` and `01005222621`. Property details are arranged in a two-column grid, with the original description retained in a dedicated area where provided.

## Premium website identity refresh
The website now uses a premium estate palette: deep forest green, warm ivory, sage green, restrained burgundy and soft plum accents. The dashboard, navigation, forms, property cards, client cards, report center, login screen and mobile navigation share one consistent design system. Decorative emoji/text glyphs in the main navigation and quick actions were replaced with consistent inline SVG line icons. This is a visual-only refresh; application logic, imported property records and SQL files are preserved.

## Luxury gold & teal PDF redesign
The property PDF catalog now follows the supplied luxury reference direction: deep petrol-teal title plaque, champagne-gold double frame, warm ivory paper with a soft white glow, gold-highlighted price panels, teal property headers and cream fact panels. Property cards remain in a two-column by three-row layout with RTL Arabic content. Contact details remain Engineer Ahmed Galal, 01035032020 and 01005222621. This is a PDF-export visual update; the original property records and database files are preserved.
