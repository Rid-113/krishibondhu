# Krishibondhu: setup guide

Follow these steps in order to run the Android app, set up its database and server, deploy the website, and create an Android install.

## What you need

- A Windows computer with VS Code and Node.js LTS installed.
- A Google account for Supabase and Google AI Studio.
- Git and a GitHub account to deploy through Vercel.
- Free accounts at Supabase, Vercel, and (if you want AI crop checks) Google AI Studio.

Free plans have limits and may change. The app does not include credentials. Never publish your Supabase service-role key or Gemini API key.

## Step 1: Open the project and install it

1. Open VS Code.
2. Select **File → Open Folder…** and choose the `krishibondhu` folder.
   - In this workspace, it is `D:\MY APPS\Krishibondhu\Krishibondhu co pil\krishibondhu`.
3. Open VS Code's terminal with **Terminal → New Terminal** (or press **Ctrl+`**).
4. Confirm the terminal is in the project folder. If it is not, run:

   ```powershell
   cd "D:\MY APPS\Krishibondhu\Krishibondhu co pil\krishibondhu"
   ```

5. Check that Node.js and npm are available:

   ```powershell
   node --version
   npm --version
   ```

6. Install the project packages:

   ```powershell
   npm install
   ```

## Step 2: Create the Supabase database

1. Sign in at [supabase.com](https://supabase.com) and create a project. Save the database password somewhere secure.
2. Wait for the project to finish creating. In **Project Settings → API**, copy:
   - **Project URL**
   - **Publishable key** (or the legacy **anon** key)
3. In the Supabase dashboard, open **SQL Editor → New query**.
4. In VS Code, open `supabase\schema.sql`, copy all of it, paste it into the SQL Editor, and click **Run**. This creates the tables and access policies.
5. In **Authentication → URL Configuration**, add `http://localhost:8081` to **Redirect URLs**. You will add the Vercel website URL after deploying it.
6. Email registration works with Supabase email settings. To enable phone registration and sign-in, open **Authentication → Sign In / Providers → Phone**, enable phone auth, and configure an SMS provider and message template. The app accepts Bangladesh mobile numbers and asks for the SMS verification code after phone registration. SMS delivery may require a paid provider account.

## Step 3: Add local app configuration

1. In VS Code's terminal, create your local environment file:

   ```powershell
   Copy-Item .env.example .env
   ```

2. Open `.env` in VS Code and replace the example values:

   ```dotenv
   EXPO_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
   EXPO_PUBLIC_SUPABASE_ANON_KEY=YOUR_SUPABASE_PUBLISHABLE_OR_ANON_KEY
   EXPO_PUBLIC_API_BASE_URL=https://YOUR_PROJECT.vercel.app
   ```

   Use the URL and publishable/anon key from Step 2. You will replace the API base URL with your actual Vercel URL in Step 6.
3. Save `.env`. It is ignored by Git; do not remove it from `.gitignore`.
4. `EXPO_PUBLIC_*` values are included in the app bundle, so only put public values here. **Never put `SUPABASE_SERVICE_ROLE_KEY` or `GEMINI_API_KEY` in `.env`.**

## Step 4: Put the project on GitHub

Vercel will deploy the website and API functions from a GitHub repository.

1. On GitHub, create a new repository named `krishibondhu`. Do not add a README or other files to the empty repository.
2. In VS Code's terminal, make sure you are in the project folder. Initialize Git and commit the project:

   ```powershell
   git init
   git add .
   git status
   ```

3. Check the `git status` output. `.env` must **not** appear in the files to be committed. If it does, stop and remove it from the staging area before continuing.
4. Commit and connect the GitHub repository (replace the URL with your own):

   ```powershell
   git commit -m "Initial Krishibondhu app"
   git branch -M main
   git remote add origin https://github.com/YOUR-USERNAME/krishibondhu.git
   git push -u origin main
   ```

## Step 5: Deploy the website and backend on Vercel

1. Sign in at [vercel.com](https://vercel.com) and choose **Add New → Project**.
2. Import your `krishibondhu` GitHub repository. The repository root is the project root; keep the settings from `vercel.json`.
3. Before deploying, open **Project → Settings → Environment Variables** and add these variables for **Production** (and Preview if you want preview deployments):

   | Name | Value | Keep secret? |
   | --- | --- | --- |
   | `EXPO_PUBLIC_SUPABASE_URL` | Supabase Project URL | No; public app setting |
   | `EXPO_PUBLIC_SUPABASE_ANON_KEY` | Supabase publishable/anon key | No; public app setting |
   | `SUPABASE_URL` | Supabase Project URL | No |
   | `SUPABASE_SERVICE_ROLE_KEY` | Supabase service-role secret | **Yes; server only** |
   | `GEMINI_API_KEY` | Google AI Studio API key | **Yes; server only** |
   | `EXPO_PUBLIC_EXPO_ANDROID_URL` | Expo EAS preview build install page | No; public link |
   | `EXPO_PUBLIC_NATIVE_ANDROID_URL` | Public GitHub Release APK link (add after publishing it) | No; public link |

   The Gemini key is needed only for AI crop photo checks. Create one at [Google AI Studio API keys](https://aistudio.google.com/apikey). Google's free quota and terms can change.
4. Click **Deploy** and wait for the deployment to finish. Copy the website URL, for example `https://krishibondhu.vercel.app`.
5. Return to Supabase **Authentication → URL Configuration**:
   - Set **Site URL** to your Vercel website URL.
   - Add that same URL to **Redirect URLs**.
6. If you change Vercel environment variables later, redeploy the project so the functions receive the new values.

Vercel hosts both the website and the `/api` server functions. The website build is configured in `vercel.json`; no separate server needs to be rented or started for the deployed app.

## Step 6: Create your administrator account

1. Open your deployed website and register with your own email address and password.
2. If Supabase email confirmation is enabled, open the confirmation email and verify the account before signing in.
3. In Supabase, open **SQL Editor → New query**. Replace the email below with the email you registered, then run:

   ```sql
   update public.profiles
   set role = 'admin'
   where id = (
     select id
     from auth.users
     where email = 'you@example.com'
   );
   ```

4. Open `https://YOUR-PROJECT.vercel.app/admin` and sign in. The admin page is intentionally not linked in the normal navigation; the database role check is what grants access.
5. From the dashboard, you can view, add, and delete users; publish/delete news; and add/remove market rates. Add rates only after checking a reliable local source. Until rates are entered, the app displays sample prices.

Keep the first admin account secure. Do not assign the admin role during public registration.

## Step 7: Run the app on Android

### Try it with Expo Go

1. Install **Expo Go** on your Android phone, or start an Android emulator from Android Studio.
2. Confirm `.env` has the Supabase values and set `EXPO_PUBLIC_API_BASE_URL` to your real Vercel URL.
3. In VS Code's terminal, restart Expo so it reads the environment values:

   ```powershell
   npx expo start
   ```

4. Scan the QR code with Expo Go, or press `a` if an Android emulator is running.

### Build an installable Android app

1. Create/sign in to an Expo account at [expo.dev](https://expo.dev).
2. In the VS Code terminal, configure EAS:

   ```powershell
   npx eas-cli@latest login
   npx eas-cli@latest build:configure
   ```

3. Add the three **public app values** (`EXPO_PUBLIC_SUPABASE_URL`, `EXPO_PUBLIC_SUPABASE_ANON_KEY`, and `EXPO_PUBLIC_API_BASE_URL`) to the Expo project's environment variables for the `preview` environment. Do this in the Expo dashboard under the project's environment-variable settings. `.env` is intentionally ignored by Git and should not be relied on by cloud builds.
4. Start an Android preview build:

   ```powershell
   npx eas-cli@latest build --platform android --profile preview --environment preview
   ```

5. When EAS finishes, open its build link and download/install the Android artifact. EAS free build allowances and limits may change. Publishing on Google Play requires a paid developer account.
6. Copy the EAS build's public install page URL. In Vercel, set `EXPO_PUBLIC_EXPO_ANDROID_URL` to that URL and redeploy. This enables Download option 1 on the website.

### Build the separate Kotlin APK

The Kotlin app is a small native Android shell around the same website, so it shares the same accounts and backend without duplicating features.

1. Push the project to GitHub as in Step 4, then open the repository **Settings → Secrets and variables → Actions → Variables**.
2. Add a repository variable named `WEB_APP_URL` containing your Vercel HTTPS URL, such as `https://krishibondhu.vercel.app`.
3. Open **Actions → Build Kotlin Android APK → Run workflow**. Download the `krishibondhu-kotlin-apk` artifact from the completed workflow to test-install it.
4. To publish a public download, create and push a tag from the VS Code terminal:

   ```powershell
   git tag native-v1.0.0
   git push origin native-v1.0.0
   ```

5. After the workflow finishes, confirm the repository's GitHub Release contains `krishibondhu.apk`. The GitHub repository must be public for unauthenticated downloads.
6. Copy the release asset URL, usually `https://github.com/YOUR-USERNAME/krishibondhu/releases/latest/download/krishibondhu.apk`. In Vercel, set `EXPO_PUBLIC_NATIVE_ANDROID_URL` to this URL and redeploy. This enables Download option 2.

The Kotlin workflow currently produces a debug-signed APK for direct testing/sideloading, not a Play Store production release. The native APK loads the Vercel website, so its `WEB_APP_URL` must be set to your real deployed domain.

## Common issues

- **“Connect Supabase” or configuration errors:** Check the two Supabase public values in `.env`; restart `npx expo start` after editing it.
- **Android cannot reach the server:** Set `EXPO_PUBLIC_API_BASE_URL` to the deployed Vercel URL, not `localhost`, and restart/rebuild the app.
- **Admin users or AI check returns an error:** In Vercel, check `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, and (for AI) `GEMINI_API_KEY`; redeploy after changing them.
- **AI quota error:** Gemini's free quota is limited. Try later or review the key and quota in Google AI Studio.
- **Sample prices still appear:** Add a current rate in the admin dashboard. The starter does not connect to a live market-price feed.
- **No weather data:** Weather currently shows Dhaka conditions through Open-Meteo and needs an internet connection.

## Before a public launch

Add a privacy notice and a data-retention policy, check current free-tier limits, and add monitoring/rate limiting for AI requests. AI output is advisory only; confirm crop treatment with a local agriculture professional.
