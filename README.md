# Varun Trivedi — PMM Portfolio

Static HTML/CSS/JS portfolio site. No build step. Open `index.html` in a browser.

## Structure

- `index.html` — homepage
- `case-studies/` — four case study pages (Cashfree, Kosh, AI Systems, Demand Engine)
- `assets/` — `styles.css` and `app.js` (shared across all pages)
- `case-study-images/images/` — figure images referenced from case studies
- `uploads/` — downloadable PDFs (resume, decks), page-screenshot thumbnails, gallery images

## Hosting

The site is fully static. To deploy: push this folder to GitHub, then connect Vercel, Netlify, or Replit to that repo. No build configuration required.

## Local preview

Open `index.html` directly in your browser, or run a local server from this folder:

    python3 -m http.server 8000

Then visit http://localhost:8000
