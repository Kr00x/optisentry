# OptiSentry website

Static landing page for OptiSentry, served by GitHub Pages from the `docs/` folder.

- Live: https://kr00x.github.io/optisentry/
- No build step. Plain HTML, CSS and a small amount of JavaScript.
- No cookies, no storage, no tracking, no third-party requests. Fonts and images are self-hosted. The Content Security Policy in each page enforces this, so keep it that way: no CDNs, embeds, analytics or web fonts from other hosts.

## Files

- `docs/index.html`: landing page (English)
- `docs/impressum.html`, `docs/datenschutz.html`: legal pages (German)
- `docs/404.html`: not-found page. Its asset paths are absolute (`/optisentry/...`) because GitHub Pages serves it from any path.
- `docs/assets/`: CSS, JS, fonts, images, brand files, `og.png` (link preview)

## Local preview

```sh
python -m http.server 8000 --directory docs
```

Then open http://localhost:8000/. Every page works from any sub-path because links are relative (except `404.html`).

## Founder photos

The team section shows initials until photos exist. Add square photos (at least 160 x 160 px, WebP) as `docs/assets/team/kilian.webp` and `docs/assets/team/essa.webp`, then replace the initials inside each `.person__photo` span with:

```html
<img src="assets/team/kilian.webp" alt="" width="56" height="56">
```

## Custom domain

When the domain is bought (recommended: `optisentry.de`):

1. At the registrar, add DNS records for the apex domain:
   - `A` records: `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`
   - `AAAA` records: `2606:50c0:8000::153`, `2606:50c0:8001::153`, `2606:50c0:8002::153`, `2606:50c0:8003::153`
   - `CNAME` for `www`: `kr00x.github.io`
2. Add a file `docs/CNAME` that contains only `optisentry.de`.
3. In the repository settings under Pages, set the custom domain and tick "Enforce HTTPS" once the certificate is ready.
4. Replace `https://kr00x.github.io/optisentry/` with `https://optisentry.de/` in `docs/index.html` (canonical and Open Graph tags), `docs/sitemap.xml`, `docs/robots.txt` and `docs/llms.txt`.
5. In `docs/404.html`, change the `/optisentry/` asset paths to `/`.
6. In `docs/datenschutz.html`, the hosting section stays valid (GitHub Pages still serves the site); add the registrar only if it also hosts DNS-related services that see visitor data.
