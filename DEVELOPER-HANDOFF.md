# InterHof Prototype — Local Developer Handoff

This archive contains the complete prototype source. It does not provide access
to the owner's ChatGPT/Codex conversation, account, or hosted Sites project.

## Requirements

- Node.js 22.13 or newer
- npm (included with Node.js)

## Run locally

From the extracted folder:

```bash
npm install
npm run dev
```

Open the local URL printed in the terminal (normally `http://localhost:5173`).

## Verify the workflow

```bash
npm test
```

The behavior tests cover the commercial journey from multi-seller selection to
separate negotiations, role-based offer actions, two-party confirmation, and
Order creation.

## Local data

The project declares a local Cloudflare D1 binding named `DB`. The local
development server uses project-local emulator state; it does not connect to
the owner's hosted production database. If local database state is unavailable,
the UI still opens in prototype/offline mode, but durable records require the
local D1 schema in `drizzle/`.

## Main implementation surfaces

- `app/page.tsx` — prototype screens and UI workflow
- `app/commercial-workflow.ts` — shared commercial rules and permissions
- `app/api/commercial-records/route.ts` — persistent record API
- `db/schema.ts` and `drizzle/` — commercial-record storage
- `tests/commercial-workflow.test.ts` — end-to-end workflow rules

## Security note

No passwords, access tokens, private conversations, or production database
contents are included in this archive.
