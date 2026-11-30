# IB Blueprint

A fast, static guide hub for incoming and current IB Diploma students. Built with Astro and Tailwind CSS, deployed to GitHub Pages.

## Local development

```bash
npm install
npm run dev      # http://localhost:4321/ib-student-hub/
npm run check    # TypeScript / Astro checks
npm run build    # output in dist/
npm run preview  # preview the production build
```

## Adding a new guide

1. Copy any file in `posts/` and give it a short, lowercase, hyphenated filename, e.g. `posts/my-new-guide.md`. The filename becomes the URL: `/posts/my-new-guide`.
2. Edit the frontmatter:

   ```yaml
   ---
   title: "My new guide"
   description: "One or two sentences that show up on cards and search results."
   pubDate: 2026-11-29
   category: "IB Survival"          # one of the four main categories
   tags: ["IB Survival", "Study Tools"]  # used by the landing page filters
   readTime: "6 min"
   featured: true                   # show on the homepage
   tldr: "A two-line summary shown at the top of the article."
   ---
   ```

3. Write the body in Markdown. `##` and `###` headings are picked up automatically by the table of contents.
4. Run `npm run check` and `npm run build`, then push to `main`. GitHub Actions deploys the site.

Categories used by the filters: `IB Survival`, `Sciences`, `Core: EE/TOK/CAS`, `Study Tools`. A card appears under a filter when that string is in `category` or `tags`.

## Deployment

The site lives at `https://nivedhjiby-cell.github.io/ib-student-hub/`. The `base` path is set in `astro.config.mjs`; `.github/workflows/deploy.yml` builds and publishes `dist/` on every push to `main`.

## Notes

- The diploma calculator follows the IB's published passing criteria and EE/TOK core matrix, but it is an estimate — the IB issues official results.
- Not affiliated with the International Baccalaureate Organization.
