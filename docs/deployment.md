# Deployment

## 1. Application build

```bash
npm ci
npm run check
npm run build
```

Output: `dist/`.

```text
dist/
├─ index.html
├─ favicon.svg
└─ assets/
   ├─ index-<hash>.js
   ├─ index-<hash>.css
   └─ *.map
```

`npm run build` runs `tsc --noEmit` first, so a type error stops the build.
Source maps are generated (`sourcemap: true`); if you do not want them in
production, set `build.sourcemap: false` in `vite.config.ts`.

## 2. Static hosting

The application is fully static (no backend). You can host it on:

- Netlify,
- Vercel,
- GitHub Pages,
- Cloudflare Pages,
- S3 + CloudFront,
- nginx/Apache.

### Netlify

```toml
# netlify.toml
[build]
  command = "npm run build"
  publish = "dist"
```

### Vercel

Framework preset: **Vite**. Build command: `npm run build`. Output: `dist`.

### Cloudflare Pages

Build command: `npm run build`, output directory: `dist`.

### GitHub Pages

If the site is served from `/repository-name/`, set `base` in `vite.config.ts`:

```ts
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  base: '/herculess-nexus-framework/',
  plugins: [react(), tailwindcss()]
});
```

Workflow:

```yaml
name: Deploy

on:
  push:
    branches: [main]

permissions:
  contents: read
  pages: write
  id-token: write

jobs:
  deploy:
    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: npm
      - run: npm ci
      - run: npm run build
      - uses: actions/upload-pages-artifact@v3
        with:
          path: dist
      - id: deployment
        uses: actions/deploy-pages@v4
```

## 3. Caching and headers

Vite generates hashed asset names. A safe policy:

| Resource | Cache-Control |
| --- | --- |
| `/assets/*` | `public, max-age=31536000, immutable` |
| `/index.html` | `no-cache` |
| `/favicon.svg` | `public, max-age=86400` |

### nginx

```nginx
server {
  listen 80;
  server_name _;
  root /usr/share/nginx/html;
  index index.html;

  location /assets/ {
    add_header Cache-Control "public, max-age=31536000, immutable";
    try_files $uri =404;
  }

  location = /index.html {
    add_header Cache-Control "no-cache";
  }

  location / {
    try_files $uri $uri/ /index.html;
  }
}
```

`try_files … /index.html` is the SPA fallback — useful if routing is added in
the future.

### Compression

Enable Brotli or gzip for JS/CSS. Reference build sizes (v4.2.0):

- application JS ≈ 374 kB (≈ 111 kB gzip),
- application CSS ≈ 27 kB (≈ 6 kB gzip),
- library JS ≈ 95 kB (≈ 20 kB gzip),
- library CSS ≈ 3 kB (≈ 0.8 kB gzip).

## 4. Docker

`Dockerfile`:

```dockerfile
FROM node:22-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginx:1.27-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

`nginx.conf` — as above. Build:

```bash
docker build -t nexus-architect .
docker run --rm -p 8080:80 nexus-architect
```

## 5. CSP and security

Components use inline styles (`style={{…}}`) and dynamic CSS variables. With a
strict CSP:

```text
default-src 'self';
script-src 'self';
style-src 'self' 'unsafe-inline' https://fonts.googleapis.com;
font-src 'self' https://fonts.gstatic.com;
img-src 'self' data:;
connect-src 'self';
```

- `style-src 'unsafe-inline'` is required for `style` attributes.
- If you self-host fonts, remove the Google domains.
- The application makes no network requests other than fonts.

## 6. Fonts

The demo loads Roboto/Roboto Mono from Google Fonts (`index.html`). For
offline/air-gapped deployments:

1. Download the `.woff2` files (Apache 2.0 license).
2. Place them in `public/fonts/`.
3. Add `@font-face` rules in `src/styles/nexus.css` (before or after
   `hexus.css`).
4. Remove the Google Fonts `<link>` tags from `index.html`.

The framework works without these fonts thanks to system fallbacks, but glyph
widths and density may differ.

## 7. Versioning and release

The application and library share one version in `package.json` (currently
`4.2.0`).

```bash
npm version patch
npm run check
npm pack --dry-run
```

Artifacts `dist/` and `dist-lib/` are not committed (`.gitignore`). Publishing
the library:

```bash
npm run build:lib
npm publish --access public
```

Packaging and consumer testing details:
[extending.md](extending.md#9-publishing-the-library).

## 8. CI

The `.github/workflows/ci.yml` workflow runs:

1. `npm ci`
2. `npm run typecheck`
3. `npm run lint`
4. `npm test`
5. `npm run build`
6. `npm run build:lib`

Every push/PR is verified on Node 22. If you add deployment, keep it in a
separate workflow (least privilege, `github-pages` environment).

## 9. Monitoring and diagnostics

- **Runtime errors** — connect Sentry/Application Insights in `src/main.tsx`.
- **Performance** — a `ResizeObserver` per slot is cheap, but with dozens of
  splits profile with React DevTools.
- **Memory** — closed windows are removed from the list; there is no global
  cache.
- **Storage** — preferences are a tiny JSON object; on quota errors the provider
  keeps working without persistence.

## 10. Pre-deployment checklist

- [ ] `npm run check` passes locally.
- [ ] `base` in `vite.config.ts` matches the hosting path.
- [ ] Fonts: Google Fonts or self-hosted.
- [ ] Cache-Control for `assets/*` and `index.html`.
- [ ] SPA fallback (if routing was added).
- [ ] CSP includes `style-src 'unsafe-inline'`.
- [ ] The build contains no secrets (`npm run build` + review `dist/`).
- [ ] `CHANGELOG.md` and the version are updated.