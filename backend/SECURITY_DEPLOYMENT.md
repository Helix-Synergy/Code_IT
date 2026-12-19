# Backend security configuration

Set these values in the backend hosting provider (never in browser-delivered frontend variables):

- `MONGO_URI`: the production MongoDB connection string.
- `ADMIN_API_KEY`: a randomly generated secret of at least 32 characters. Send it as `X-Admin-Api-Key` only from a trusted server-side admin client or backend proxy.
- `ALLOWED_ORIGINS`: comma-separated exact frontend origins, without trailing slashes.

The contact, consultation, and newsletter submission endpoints remain public for website forms. Their record-listing endpoints now require the admin key. Do not put `ADMIN_API_KEY` in a Vite/React environment variable or any JavaScript bundle. A browser-based admin interface should call these routes through an authenticated server-side proxy.
