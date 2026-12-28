# Netflix-Clone

Use Node.js 22.12+ or 24 and run `npm ci` to install dependencies.

- `npm start` starts Vite on http://localhost:3000.
- `npm test` runs the catalog, trailer and API tests with Node's test runner.
- `npm run build` writes production assets to `build/`.
- `npm run preview` serves the production build locally.

The app loads titles and trailer metadata from TMDB and plays available YouTube trailers.

Use **Play** or select a card to open its trailer. Press Escape or use the
close button to dismiss it. **My List** saves titles in this browser on this
device. Select the same button again or use the × on a saved card to remove it.
If an image is unavailable, cards try the alternate TMDB artwork and then
display an illustrated title card.

## API configuration

Copy `.env.example` to `.env.local` and set `TMDB_API_KEY` to a newly issued
TMDB v3 API key.
Restart Vite after changing the value. Do not prefix it with `VITE_`.
Replace previously committed credentials at the provider.

For production, deploy the repository with Netlify Functions and set
`TMDB_API_KEY` in Netlify for the Functions runtime, then redeploy.
The frontend calls `/api/tmdb` on the same origin. A static-only upload
does not include that endpoint. Both Vite development and preview serve
the same handler locally. Missing configuration returns HTTP 503.
