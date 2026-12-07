# Set up Crusader’s Inventory

## 1. Set up Google Sheets and Apps Script

1. Create a Google Sheet owned by the office or project account. Keep the spreadsheet restricted to authorized staff. The application publishes its public listings through the web app.
2. From that sheet, open **Extensions → Apps Script**. Replace the contents of the editor’s `Code.gs` with the complete [backend/Code.gs](backend/Code.gs), including the bundled password hashing code. Save the script.
3. Select **setupSheets** in the function picker and run it. Accept the requested Sheets and Drive permissions. This initializes the `Users`, `Items`, and `Claims` tabs, seeds example items, and creates the bootstrap Office account `office@school.edu` with the initial password `admin123`. The setup is safe to rerun.
4. In **Project Settings → Script properties**, add `OFFICE_PASSWORD` with a unique password of 12 to 128 characters. Run **configureOfficePassword** from the editor. The function replaces the bootstrap password and clears the temporary property. Public web sign-in for the Office account requires this initialization. Use the same function to rotate the password later.
5. Optional. Set `SCHOOL_EMAIL_DOMAIN` to the school’s domain, such as `school.edu`, to restrict student registration to that domain. Student accounts use the submitted email and a password.
6. Choose **Deploy → New deployment → Web app**. Set **Execute as** to **Me** and **Who has access** to **Anyone**. Deploy, authorize if prompted, and copy the deployment URL ending in `/exec`. Use a new deployment version after changing the script. [Google Apps Script web app guide](https://developers.google.com/apps-script/guides/web)
7. Open the `/exec?action=health` URL in a private browser window. A working deployment returns `{"ok":true,"data":{"ready":true}}`. If your Google Workspace administrator restricts anonymous web apps or Drive link sharing, the office account needs the corresponding permission.

The script creates **Campus Lost and Found Uploads** on the first upload. Each published item photo is individually viewable by link. Claim evidence keeps the folder’s private access, and the API serves it only to signed-in Office users. Keep that folder private and let the script manage item-photo permissions.

## 2. Run locally

Use Node.js 22 or later. Copy `.env.example` to `.env` at the project root, then set:

```dotenv
VITE_APPS_SCRIPT_URL=https://script.google.com/macros/s/YOUR_DEPLOYMENT_ID/exec
```

```powershell
npm install
npm run dev
```

Open the Vite URL printed in the terminal. Use student registration to test reporting and claims. Sign in as `office@school.edu` with the password chosen in step 4 to test verification and inventory. The browser sends Apps Script POST requests as `text/plain;charset=utf-8` and follows Google’s response redirect.

```powershell
npm test
npm run build
```

The backend tests simulate the Apps Script services locally. Test one small photo upload and open a public listing from a signed-out browser after deploying to verify your account’s Drive sharing configuration.

## 3. Publish to Render

Push the prepared `main` branch to the configured GitHub remote when you are ready to publish. In Render, connect that repository as a **Blueprint**. Enter the deployed `/exec` URL when Render prompts for `VITE_APPS_SCRIPT_URL`. The root [render.yaml](render.yaml) configures these Static Site settings. [Render Blueprint reference](https://render.com/docs/blueprint-spec)

| Setting | Value |
| --- | --- |
| Root directory | Repository root |
| Build command | `npm install && npm run build` |
| Publish directory | `dist` |
| Rewrite | `/*` → `/index.html` |

Render reads `VITE_APPS_SCRIPT_URL` at build time. After changing it, trigger a new build. Verify direct navigation and refresh on `/home`, `/profile`, and `/office`.

## API and data behavior

Public GET actions are `health`, `getPublicItems`, and `getPublicItem`. The feed accepts `type`, `category`, `keyword`, and `sort`. Student and Office actions use POST. Authenticated requests send the session token inside the JSON body.

Found items begin as **UNCLAIMED** with a 60-day deadline. Lost reports begin as **SEARCHING** with a 30-day deadline. Feed and inventory reads close overdue searching reports and flag overdue unclaimed items. Office approval resolves one claim, marks its item **CLAIMED**, and rejects other pending claims on the same item.

Keep the generated `SESSION_SECRET`, `PASSWORD_PEPPER`, and the spreadsheet and folder IDs in Script Properties. Password hashes use salted PBKDF2-SHA-256 with a server-side pepper. The Apps Script owner should restrict direct access to the Sheet and Drive folder to staff who handle the underlying records.
