# maxs-hire
Max's Hire generator rental site with automated blog scheduling

## Website files

The website is in `site/`. It was copied from the live site on 26 Dec 2026.

**Before you deploy `site/`:** two Netlify files are missing because they can't be copied from a live site.

1. `_redirects` (the live site has 37 redirect rules)
2. `_headers` (the live site has 2 header rules)

Add both from the original website folder first. If you don't, old links such as `/contact` will break.

After any deploy, send one test quote and check it arrives in Netlify Forms.
