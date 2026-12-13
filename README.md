# Anna Poltieva — Portfolio

Static portfolio site in plain HTML, CSS and JavaScript. No framework, no build step, no dependencies.

## Structure

```
index.html       Single page: Hero, About, Case studies, Experience, Contact
case-studies/    One page per case study; copy an existing one for a new case study
404.html         Served by Cloudflare Pages for unknown URLs
css/style.css    All styles; colors, fonts and spacing are tokens at the top
js/main.js       Light/dark theme toggle and footer year
assets/          Favicon and images
_headers         Response headers for Cloudflare Pages
robots.txt
```

## Editing

Placeholder content is marked with `TODO` comments:

```sh
grep -rn TODO --include='*.html' --include='*.txt' .
```

## Run locally

Opening `index.html` directly works. To also check `404.html` and root paths, use any static server:

```sh
python3 -m http.server 8000
# open http://localhost:8000
```

## Deploy

Cloudflare Workers (static assets), deployed from GitHub on every push to `main`. There is no build step: the site is served as-is from this folder.

- `wrangler.jsonc` configures the deploy (assets from the repo root, `404.html` for missing pages).
- `.assetsignore` lists repo files that are not published, such as this README.
- `_headers` sets the security headers.
