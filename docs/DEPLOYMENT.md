# Cloud frontend deployment

Phase 1 publishes the existing React/Vite UI as static assets on Cloudflare Workers.
It does **not** publish the local FastAPI service or upload interview data.

## Local development

Use Node.js 24 (see frontend/.node-version).

    cd frontend
    npm ci
    npm test
    npm run dev

Open http://localhost:5173 and start FastAPI as described in the README.
The localhost UI uses http://127.0.0.1:8000/api/v1 and the corresponding WebSocket
endpoint by default, including when previewing the production build locally.

## Preflight

    npm test
    npm run deploy:check

This type-checks and builds the frontend, then validates the pinned Wrangler
configuration without uploading anything.

## Cloudflare setup (one-time)

1. Sign into the Cloudflare dashboard, open Workers & Pages, and create a Worker
   from the existing GitHub repository aryan000/interview-intelligence.
2. Authorize Cloudflare's GitHub integration for that repository.
3. Configure Workers Builds:

   | Setting | Value |
   | --- | --- |
   | Production branch | main |
   | Root directory | frontend |
   | Build command | npm test && npm run build |
   | Deploy command | npx --no-install wrangler deploy |
   | Build variable NODE_VERSION | 24 |

4. Keep VITE_API_BASE_URL unset for Phase 1. Deploy, then open the actual
   workers.dev URL shown in the dashboard. The UI should show "Backend not connected".
5. Enable non-production branch preview builds if desired. Only merge reviewed
   changes to main for production deployment. Failed build commands stop deployment.

Alternatively, from frontend/ run npx --no-install wrangler login, then npm run deploy
using your own Cloudflare account. Use the Git integration for subsequent deployment.
Static asset requests are free; consult Cloudflare's limits and pricing for other usage.

Official docs:
- https://developers.cloudflare.com/workers/static-assets/routing/single-page-application/
- https://developers.cloudflare.com/workers/ci-cd/builds/configuration/

## Backend configuration and security

- A hosted UI with no configured backend does not send requests to localhost or
  upload files. The unavailable state shows no misleading interview counts.
- After a cloud API is deployed and secured, set VITE_API_BASE_URL to its absolute
  HTTPS endpoint ending in /api/v1, then rebuild. WS/WSS derives from HTTP/HTTPS.
- Vite build variables are public. Never place service keys, OpenAI keys or
  database credentials in VITE_* variables.
- The current local FastAPI backend has no cloud authentication or authorization
  boundary. Do not expose it publicly or configure the hosted UI against it.
  Implement and validate user authentication, authorization, CORS, protected
  audio downloads, WebSocket authentication and secure synchronization first.
- Do not include interview recordings, transcripts, reviews or databases in
  static assets. The deployed UI shell contains no private interview data.
- Cloud access to data remains a later milestone. The local workflow must stay
  supported when the cloud service is unavailable.

## Validation and rollback

- Check local upload, processing, review and transcript flows on the Mac.
- On the hosted URL, confirm the unavailable state, disabled upload, no loopback
  requests, and no secrets/data in the browser assets.
- Confirm UI usability from a mobile and desktop browser.
- Verify automatic deploy on a main commit and a preview build if enabled.
- In Cloudflare's Worker Deployments view, roll back to a previous successful
  version if necessary. Revert the corresponding code commit through GitHub to
  keep source and deployment aligned.

Phase 1 does not require a domain purchase or a cloud database, and does not
perform any cloud data migration.
