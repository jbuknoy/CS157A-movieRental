# Movie Rental frontend

React 18, JavaScript, Tailwind CSS and Vite. Requires Node 20.19+ or 22.12+.

```sh
npm ci
npm run dev
```

Start the Django/MySQL backend using the [root README](../README.md). Vite proxies `/api` to `127.0.0.1:8000`. The frontend uses server sessions and a CSRF token; there is no role switcher or placeholder movie data.

- Member: catalog/search/rating sorts, movie details, rent/return, ratings, history, fee payments.
- Staff: inventory and movie editing, rental monitoring, member creation/edit/removal, staff directory.
- `npm test`: search/sort checks.
- `npm run build`: production assets in `dist/`.
- `npm run test:e2e`: browser workflow against the seeded development database; see the root README for setup.

In production, serve `dist/` and proxy `/api/` to Django under the same HTTPS origin. Vite preview is an asset preview, not the application server.
