# GitHub Pages deployment
1. Push to main; .github/workflows/deploy.yml builds Vite and deploys dist.
2. In repository Settings → Pages, select GitHub Actions as the deployment source if needed.
3. Vite base path is configured as /AdaptiveOptics5/ for this repository.
4. Expected URL: https://yjh31415.github.io/AdaptiveOptics5/
No private API keys belong in this static frontend. Use a serverless proxy only if a future API requires a secret; never commit credentials.
Stellarium Web Engine is AGPL-3.0. Review the license and current upstream API documentation before bundling, modifying or distributing it. The current preview does not claim to embed Stellarium.
