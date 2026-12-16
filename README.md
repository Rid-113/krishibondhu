# Krishibondhu

Krishibondhu includes an Expo app for Android and web, plus a separate Kotlin Android app that wraps the same deployed website. It includes English/Bangla UI, Supabase email/password accounts, crop and farmer-guide content, live Dhaka weather (Open-Meteo), sample market prices, admin-managed news and rates, a role-protected admin dashboard, and a Gemini-powered crop photo assessment endpoint.

The website shows two Android download options. Configure `EXPO_PUBLIC_EXPO_ANDROID_URL` with the direct URL to the Expo APK file (for example, a public GitHub Release asset) and `EXPO_PUBLIC_NATIVE_ANDROID_URL` with the public Kotlin APK release asset URL to enable both downloads. See [guide.md](./guide.md) for the beginner-friendly setup and [android-native/README.md](./android-native/README.md) for the Kotlin APK workflow.

## What is live vs. sample

- **Weather:** live Open-Meteo data for Dhaka, with no API key. The location is currently fixed; user-selectable locations are not yet implemented.
- **Market prices:** administrators can publish and remove market rates; until rates are entered, the app shows clearly labeled sample prices, not a live feed.
- **Crop photo assessment:** calls Gemini from a Vercel server function. You must provide your own API key. Free quota/availability is controlled by Google and can change. Results are advisory, not a diagnosis.
- **Accounts, profiles, and news:** Supabase-backed once configured.
- **Admin users:** administrator can view, create, and delete Supabase Auth users. New accounts are created with the supplied temporary password; share it securely and have users change it.

## 1. Install and run locally

Install Node.js LTS. If your VS Code terminal is at the workspace folder (`...\Krishibondhu co pil`), enter the app folder first:

```powershell
Set-Location .\krishibondhu
npm install
npx expo start
```

If the terminal is already in the `krishibondhu` app folder, skip the `Set-Location` line. Run `npm install` where `package.json` is located.

Press `a` to open an Android emulator or scan the QR code using Expo Go on an Android phone. Run `npm run web` to preview the website locally.

## 2. Create the free-tier Supabase backend

1. Create a project at [supabase.com](https://supabase.com). The free tier has usage/storage limits and may pause inactive projects; review the current plan limits.
2. In **Project Settings → API**, copy the Project URL and the publishable key (or legacy anon key).
3. Copy `.env.example` to `.env` and set `EXPO_PUBLIC_SUPABASE_URL`, `EXPO_PUBLIC_SUPABASE_ANON_KEY`, and `EXPO_PUBLIC_API_BASE_URL` (your Vercel URL; for local Android testing, use the computer's LAN URL where `vercel dev` is running).
4. Open **SQL Editor** in Supabase, paste in `supabase/schema.sql`, and run it. This creates the tables and row-level security policies.
5. In **Authentication → URL Configuration**, set the local/site URLs after deployment. For local testing, add `http://localhost:8081` to the allowed redirect URLs.
6. Create the first account in the app. In the Supabase SQL Editor, promote that account (replace the email):

   ```sql
   update public.profiles
   set role = 'admin'
   where id = (select id from auth.users where email = 'you@example.com');
   ```

The admin area is not linked in the normal navigation. Open `/admin` on the website, then sign in with the admin account. Android admins are shown the dashboard automatically after signing in. The role is checked in the database and again by server functions; a hidden URL alone does not grant access.

## 3. Configure and deploy the Vercel website/backend

1. Push this project to a GitHub repository, then import it at [vercel.com](https://vercel.com).
2. Set the project root to `krishibondhu` if the repository contains the parent workspace folder. Vercel's build command and output directory are configured in `vercel.json`.
3. Add these Vercel **Project → Settings → Environment Variables** for Preview and Production:
   - `EXPO_PUBLIC_SUPABASE_URL` — same Supabase project URL.
   - `EXPO_PUBLIC_SUPABASE_ANON_KEY` — same publishable/anon key.
   - `SUPABASE_URL` — same Supabase project URL (server only).
   - `SUPABASE_SERVICE_ROLE_KEY` — Supabase **service-role secret**; server only. Never prefix it with `EXPO_PUBLIC_`, put it in `.env`, or expose it in the app.
   - `GEMINI_API_KEY` — create a key in [Google AI Studio](https://aistudio.google.com/apikey). Keep it in Vercel only. Google's free quota, model access, and terms can change.
4. Redeploy after setting environment variables.
5. In Supabase **Authentication → URL Configuration**, set the Vercel deployment URL as the Site URL and add it to the allowed redirect URLs.
6. Visit the Vercel URL to use the website. `/admin` is the unlinked admin entry; authorization still requires an admin Supabase account.
7. After choosing the production URL, set `EXPO_PUBLIC_API_BASE_URL` in the local `.env` to that URL before building Android. Expo embeds `EXPO_PUBLIC_*` values in the app bundle, so only use public values there; never put the service-role or Gemini key in `.env`.

Vercel's Hobby plan and Supabase's Free plan can be used to start, subject to their current limits and terms. Free plans are not guaranteed to remain free or always-on. The Gemini free tier is separately rate-limited. Never use free/sample market prices for financial decisions.

## 4. Build an Android install

For development, use Expo Go as above. To create the Expo APK used by Download option 1, sign up for Expo Application Services and run:

```powershell
npx eas-cli@latest build:configure
npx eas-cli@latest build --platform android --profile preview
```

The `preview` profile builds an installable Expo APK. Configure and publish the separate Kotlin Android wrapper using the steps in [android-native/README.md](./android-native/README.md). EAS may offer a free build allowance with limits that can change. A signed Google Play release requires a developer account, which is not free.

## Security and operations

- The Supabase anon/publishable key is intended for client apps; row-level security is enabled in the SQL schema. Keep the service-role key and Gemini key server-side.
- Promote the first admin only after creating your account. Do not make a public registration route assign admin roles.
- The AI endpoint limits image size and MIME type, but production deployments should add rate limiting and monitoring to control abuse/quota use.
- Publish current rates through the admin panel or connect an authoritative data source before presenting the prices as live.
- Do not collect sensitive personal/health information in this starter. Add a privacy notice and data-retention policy before public launch.
