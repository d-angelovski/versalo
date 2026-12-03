# Versalo

Your Shopify store is ready to travel. No passport required.

Public site URL: [https://d-angelovski.github.io/versalo/](https://d-angelovski.github.io/versalo/)

A lightweight fictional Shopify translation product landing page. Static HTML and CSS with a self-hosted Three.js product preview. The hero displays a WebP still on first paint and loads the renderer on pointer movement or tap. Reduced-motion and data-saver settings keep the still. The form intentionally simulates signup in the browser; it does not transmit or retain personal information.

## Preview locally

Run `python3 -m http.server 8000` in this directory and open `http://localhost:8000` for the interactive preview. Opening `index.html` directly shows the static artwork.

The site ships with its scene bundle. After editing `src/vase.js`, run `npm ci` and `npm run build:scene` to rebuild it.

## Publish for free with GitHub Pages

1. Push the site files, including `.github/workflows/pages.yml`, to `main` in the [Versalo repository](https://github.com/d-angelovski/versalo).
2. In repository **Settings → Pages → Build and deployment → Source**, select **GitHub Actions**.
3. In **Actions**, run **Deploy Versalo to GitHub Pages** if the first run did not start or failed before Pages was enabled.
4. Open the deployment URL shown by GitHub. The build sets the canonical URL and Open Graph links to match the deployment URL.
5. Open https://pagespeed.web.dev/, enter the deployment URL, and inspect the **Mobile → Performance** score. The requirement is 90+. Record the actual score and share the deployment URL and public repository URL. Keep Pages enabled until the reviewer responds.

If using another static host, first choose its actual site URL and run `python3 scripts/build.py https://your-real-site.example/`, then deploy `dist/`. Rebuild and redeploy if the URL changes.

## Acceptance checks

- H1 text must be `Sell in 30 languages by Friday`.
- Three benefit blocks and Starter $19/month.
- Submit empty fields: both inline errors appear; no tracking event.
- Enter a name and invalid email: email error only; no tracking event.
- Enter a name and valid email: success appears without navigation and `window.dataLayer` gets exactly one `{event: "generate_lead", plan: "starter"}` object per successful submission.
- At 390px viewport, `document.documentElement.scrollWidth === window.innerWidth`.
- Check the deployed canonical, OG title/description/image, and image response.

Actual public deployment and PageSpeed verification must be completed with access to a hosting account.
