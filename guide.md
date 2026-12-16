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
   | `EXPO_PUBLIC_EXPO_ANDROID_URL` | Direct URL to the Expo APK file, such as a public GitHub Release asset | No; public link |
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
   npx eas-cli@latest build --platform android --profile preview
   ```

5. When EAS finishes, open its build link and download/install the Android artifact. EAS free build allowances and limits may change. Publishing on Google Play requires a paid developer account.
6. Publish the Expo APK as a direct GitHub download:
   1. On the completed EAS build page, download the `.apk` file. Rename it `krishibondhu-expo.apk` and keep the `.apk` extension.
   2. Open your GitHub repository and select **Releases → Draft a new release**.
   3. In **Choose a tag**, enter `expo-v1.0.0`, choose **Create new tag**, and select your default branch as the target. The `expo-` tag does not trigger the separate Kotlin APK workflow.
   4. Enter a release title, such as `Krishibondhu Expo Android v1.0.0`. Drag `krishibondhu-expo.apk` into the release's **Attach binaries** area, then select **Publish release**.
   5. Keep the GitHub repository public so visitors can download the APK without signing in. The direct asset URL is `https://github.com/OWNER/REPOSITORY/releases/download/expo-v1.0.0/krishibondhu-expo.apk`.
   6. Add the direct APK URL to Vercel:
      1. Sign in to Vercel and open the project that serves your Krishibondhu website.
      2. Open **Settings → Environment Variables**, then choose **Add New**.
      3. Enter `EXPO_PUBLIC_EXPO_ANDROID_URL` as the **Key**. Paste the direct GitHub Release asset URL from the previous step as the **Value**, for example `https://github.com/OWNER/REPOSITORY/releases/download/expo-v1.0.0/krishibondhu-expo.apk`.
      4. Select **Production**. Also select **Preview** if you want preview deployments to use the download link. The **Note** field is optional.
      5. This is a public download URL, not a secret. If Vercel asks whether it is sensitive, leave it as a normal/plain-text value.
      6. Save the variable. Open **Deployments**, find the latest Production deployment, select its **⋯** menu, and choose **Redeploy**. Confirm and wait for the deployment to finish.
      7. Open the production website and test **Download Expo app**. It should download `krishibondhu-expo.apk`. For a later APK version, publish a new tag and update this Vercel value.

### Build the separate Kotlin APK

The Kotlin app is a small native Android shell around the same website, so it shares the same accounts and backend without duplicating features.

1. Push the project to GitHub as in Step 4. In the repository's **Code** tab, confirm the default branch contains `.github/workflows/native-android-apk.yml`; GitHub cannot list a workflow that exists only on your computer. Then open **Settings → Secrets and variables → Actions → Variables**.
2. Add a repository variable named `WEB_APP_URL` containing your Vercel HTTPS URL, such as `https://krishibondhu.vercel.app`.
3. Run the Kotlin APK workflow manually to build a test APK:
   1. In the GitHub repository, click the **Actions** tab. If GitHub asks to enable Actions for the repository, enable them.
   2. In the left sidebar, select **All workflows** if needed, then select **Build Kotlin Android APK**.
   3. Click **Run workflow**. Select the branch containing the workflow (usually the default branch), then click the green **Run workflow** button.
   4. Click the new run at the top of the list and wait for it to finish. A green check means it succeeded; if it fails, open the run and inspect the first failed step.
   5. In the completed run's **Artifacts** section, click `krishibondhu-kotlin-apk` to download it. Extract the downloaded ZIP; the APK inside can be installed on an Android device for testing.
   
   This manual run creates a downloadable test artifact. To publish a public release, continue with the tag steps below.
4. To publish a public download, create and push a tag from the VS Code terminal:

   ```powershell
   git tag native-v1.0.0
   git push origin native-v1.0.0
   ```

5. After the workflow finishes, confirm the repository's GitHub Release contains `krishibondhu.apk`. The GitHub repository must be public for unauthenticated downloads.
6. Connect the Kotlin APK download to the website:
   1. On GitHub, open the release created by the `native-v1.0.0` tag and scroll to **Assets**.
   2. Confirm `krishibondhu.apk` is listed. Right-click it and choose **Copy link address**. The direct URL should look like `https://github.com/YOUR-USERNAME/krishibondhu/releases/download/native-v1.0.0/krishibondhu.apk`; it must contain `/releases/download/`, not `/releases/tag/`.
   3. Open your Krishibondhu project in Vercel, then choose **Settings → Environment Variables → Add New**.
   4. Enter `EXPO_PUBLIC_NATIVE_ANDROID_URL` as the **Key** and paste the copied asset URL as the **Value**. The **Note** field is optional. Select **Production** (and **Preview** if needed); this is a public link, not a secret.
   5. Save the variable. Open **Deployments**, find the latest Production deployment, select **⋯ → Redeploy**, and confirm.
   6. After the deployment is ready, test **Download APK** on the website. Update this Vercel value whenever you publish a later APK version.

The Kotlin workflow currently produces a debug-signed APK for direct testing/sideloading, not a Play Store production release. The native APK loads the Vercel website, so its `WEB_APP_URL` must be set to your real deployed domain.

## Common issues

- **“Build Kotlin Android APK” is missing from the Actions sidebar:** Confirm `.github/workflows/native-android-apk.yml` is committed and pushed to the repository's default branch. Also check **Settings → Actions → General** to ensure GitHub Actions are enabled.
- **Kotlin workflow fails at “Set up Android SDK” with “Failed to find package 'tools'”:** Update and push the workflow version that uses `android-actions/setup-android@v4`; the old version requests a removed SDK package. Then rerun the workflow. Node.js runtime deprecation annotations alone are warnings, not the build failure.
- **“Connect Supabase” or configuration errors:** Check the two Supabase public values in `.env`; restart `npx expo start` after editing it.
- **“Email rate limit exceeded” during signup:**
  1. Stop retrying sign-up and wait for Supabase's built-in email limit to reset.
  2. In Supabase, open **Authentication → Users** and check whether the address already has an account. Check its inbox and spam folder before trying again.
  3. For a new test account only, open **Authentication → Sign In / Providers → Email** and temporarily turn off **Confirm email**. Try one test sign-up, then turn email confirmation back on before launch.
  4. For ongoing email confirmations, configure a verified sender and custom SMTP provider in Supabase's **Authentication → Emails → SMTP Settings**. Follow the provider's instructions and check its sending limits; free tiers may be limited.
  5. Supabase Auth changes do not require a Vercel redeploy. Only redeploy when you change Vercel environment variables.
- **Android cannot reach the server:** Set `EXPO_PUBLIC_API_BASE_URL` to the deployed Vercel URL, not `localhost`, and restart/rebuild the app.
- **Admin users or AI check returns an error:** In Vercel, check `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, and (for AI) `GEMINI_API_KEY`; redeploy after changing them.
- **AI quota error:** Gemini's free quota is limited. Try later or review the key and quota in Google AI Studio.
- **Sample prices still appear:** Add a current rate in the admin dashboard. The starter does not connect to a live market-price feed.
- **No weather data:** Weather currently shows Dhaka conditions through Open-Meteo and needs an internet connection.

## Before a public launch

Add a privacy notice and a data-retention policy, check current free-tier limits, and add monitoring/rate limiting for AI requests. AI output is advisory only; confirm crop treatment with a local agriculture professional.
