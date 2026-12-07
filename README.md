# Crusader’s Inventory

Campus lost and found for students and the campus office. The UI follows **Complete Flow - V1** from the Lost and Found Figma design.

| Path | Purpose |
| --- | --- |
| `src/` | React routes, shared UI, and the Apps Script API client |
| `backend/Code.gs` | Apps Script API, Google Sheets setup, Drive uploads, and business rules |
| `public/assets/` | Figma artwork, example item photos, and the licensed LINE Seed JP webfont |
| `tests/` | Local integration tests for the Apps Script handlers |
| `render.yaml` | Render Static Site build and SPA rewrite |

See [SETUP.md](SETUP.md) for Google Sheets, Apps Script, local development, and Render. Run `npm test` to check the backend with an in-memory Sheets and Drive test harness.
