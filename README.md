# ONO Pizza (MERN)

MongoDB, Express, React and Node.js, in plain JavaScript. Styling is Tailwind CSS.

```
ono-pizza-mern/
├── client/               React app (Vite)
│   ├── index.html
│   ├── public/           images, favicon
│   └── src/
│       ├── pages/        one file per page (admin pages in pages/admin)
│       ├── components/
│       ├── store/        cart and toast state (Zustand)
│       ├── hooks/  lib/
│       └── index.css
└── server/               Express API
    ├── src/
    │   ├── config/       database connection
    │   ├── models/       Mongoose schemas
    │   ├── controllers/  request logic
    │   ├── routes/       URL list
    │   ├── middleware/   admin login checks
    │   └── utils/
    └── scripts/          database seed scripts
```

## Installation and execution

### Prerequisites

- [Node.js](https://nodejs.org) 22.12 or newer (npm is included)
- A MongoDB database: either MongoDB installed locally or a free MongoDB Atlas cluster
- [Git](https://git-scm.com), or download this repository as a ZIP

### Steps

1. **Get the code** (or use **Code > Download ZIP** and extract it).
   ```
   git clone https://github.com/hareemfatima-55/ONO-Pizza.git
   cd ONO-Pizza
   ```
2. **Install all dependencies** (root, server and client):
   ```
   npm run install-all
   ```
3. **Create the settings files.** On Windows:
   ```
   copy server\.env.example server\.env
   copy client\.env.example client\.env
   ```
   On macOS or Linux:
   ```
   cp server/.env.example server/.env
   cp client/.env.example client/.env
   ```
4. **Fill in `server/.env`.** At minimum set `MONGODB_URI`, `ADMIN_PASSWORD` and `ADMIN_SESSION_SECRET`.
5. **Add sample data** (new, empty database only):
   ```
   npm run seed:branches
   npm run seed:menu
   ```
   Warning: these delete and replace all branches, menu items and deals.
6. **Run the project:**
   ```
   npm run dev
   ```
   Website: http://localhost:5173. Admin panel: http://localhost:5173/admin

## Environment variables

Never commit `.env` files. The `.env.example` files list the names without real secrets.

### `server/.env`

| Variable | Required | Purpose |
|---|---|---|
| `MONGODB_URI` | Yes | MongoDB connection string |
| `ADMIN_PASSWORD` | Yes | Owner login password for the admin panel |
| `ADMIN_SESSION_SECRET` | Yes | Long random string used to sign login sessions |
| `PORT` | No | API port (default 5000) |
| `NODE_ENV` | No | Set to `production` on an HTTPS host |
| `BRANCH_LAHORE_PASSWORD`, `BRANCH_GUJRAT_PASSWORD`, `BRANCH_KUNJAH_PASSWORD` | No | Branch staff logins |
| `LOCATIONIQ_API_KEY` | No | "Use my current location" at checkout |
| `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY` | No | Keys for order push notifications |
| `BOT_API_KEY` | No | Protects the chat ordering bot endpoint |
| `GROQ_API_KEY`, `GEMINI_API_KEY` | No | AI provider keys for the chat bot |
| `LLM_PROVIDER` | No | Force `groq` or `gemini` |
| `GROQ_MODEL`, `GROQ_FALLBACK_MODELS`, `GEMINI_MODEL`, `GEMINI_FALLBACK_MODELS` | No | Override the AI models |
| `GROQ_BASE_URL`, `GEMINI_BASE_URL` | No | Override the AI API addresses |
| `LLM_FALLBACK`, `LLM_RETRY_WAIT_MS` | No | Turn off provider fallback (`off`) and set the retry delay |
| `OWNER_WHATSAPP` | No | Owner phone numbers allowed to use owner commands (comma separated) |

### `client/.env`

| Variable | Required | Purpose |
|---|---|---|
| `VITE_CLOUDINARY_CLOUD_NAME`, `VITE_CLOUDINARY_UPLOAD_PRESET` | No | Image upload in the admin panel |
| `VITE_VAPID_PUBLIC_KEY` | No | Same value as `VAPID_PUBLIC_KEY` |
| `VITE_CHATWOOT_URL`, `VITE_CHATWOOT_TOKEN` | No | Website chat bubble |

## Production

```
npm run preview
```

This builds the React app and starts Express, which then serves both the API and
the site at http://localhost:5000. (`npm run build` and `npm start` do the two
steps separately.) Stop `npm run dev` first, as both use port 5000. Set
`NODE_ENV=production` on an HTTPS host. If you change `PORT`, also change the
proxy address in `client/vite.config.js` for development.

**Measure speed only on this version.** The development server on port 5173
sends large, unoptimised files, so Lighthouse scores it far lower. Run
Lighthouse in an Incognito window so browser extensions don't affect the result.

## Images

`npm run dev` and `npm run build` make small WebP copies of everything in
`client/public/images` (in `client/public/optimized`). Your originals are not
changed. After adding or replacing a photo there, run the command again.
Cloudinary uploads are resized automatically.

## Reports and cancellations

- **Reports** (admin panel, Reports): weekly (Monday to Sunday) or monthly.
  The owner can view all branches or one; branch staff see their own. Sales
  count every order that wasn't cancelled. A day runs from 6 AM to 6 AM
  Pakistan time (`DAY_STARTS_AT` in `server/src/utils/report.js`).
- **Cancelling:** on the Orders page, until an order is marked delivered. It
  can't be undone. **Delete** removes an order for good, reports included.

## API

| Method | URL | Access |
|---|---|---|
| POST | `/api/admin/login`, `/api/admin/logout` | public |
| GET | `/api/admin/session` | admin |
| GET | `/api/branches`, `/api/menu`, `/api/deals` | public |
| PUT | `/api/branches/:id` | owner |
| POST | `/api/menu`, `/api/deals` | owner |
| PUT | `/api/menu/:id` | owner (branch staff: own availability only) |
| PUT, DELETE | `/api/deals/:id` | owner |
| DELETE | `/api/menu/:id` | owner |
| POST | `/api/orders` | signed-in customer |
| POST | `/api/orders/track` | public |
| GET | `/api/orders/:id` | public |
| GET | `/api/orders` | admin |
| PUT, DELETE | `/api/orders/:id` | owner, or staff of that branch |
| POST | `/api/orders/:id/cancel` | owner, or staff of that branch |
| GET | `/api/reports?period=&date=&branch=` | owner (any branch), staff (own branch) |
| GET | `/api/geocode?lat=&lon=` | public |
| POST | `/api/push/subscribe` | admin |
The chatbot setup (Chatwoot, n8n, WhatsApp) is in the ono-demo-web folder. See its README.
