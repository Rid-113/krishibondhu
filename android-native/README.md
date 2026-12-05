# Krishibondhu Kotlin Android app

This is a separate native Android launcher app. It opens the Krishibondhu website in Android WebView, so the website and APK share the same Supabase accounts, news, market prices, farmer guides, and crop-check service. The WebView supports persistent web storage, HTTPS-only navigation, Android back navigation, and the website's image upload flow.

## Build and publish the APK

The repository's GitHub Actions workflow builds an installable debug-signed APK; this signing mode is suitable for testing and direct sideloading, not a Google Play production release.

1. Deploy the website to Vercel and copy its HTTPS URL.
2. In GitHub, open **Settings → Secrets and variables → Actions → Variables** and add a repository variable named `WEB_APP_URL` containing the website URL (for example `https://krishibondhu.vercel.app`).
3. Push this project to GitHub.
4. Open **Actions → Build Kotlin Android APK → Run workflow** to create a test APK artifact. Download `krishibondhu.apk` from the completed workflow.
5. To publish a downloadable GitHub Release, create and push a tag:

   ```powershell
   git tag native-v1.0.0
   git push origin native-v1.0.0
   ```

   The workflow attaches `krishibondhu.apk` to the release. The repository must be public if visitors should download the APK without signing into GitHub.
6. Copy the public release asset URL, usually `https://github.com/OWNER/REPOSITORY/releases/latest/download/krishibondhu.apk`, into Vercel's `EXPO_PUBLIC_NATIVE_ANDROID_URL` environment variable. Redeploy the website.

For local builds, install Android Studio and Android SDK 35, install Gradle 8.11.1 and JDK 17, then from the repository root run:

```powershell
gradle --no-daemon -p android-native :app:assembleDebug "-PkrishibondhuWebUrl=https://YOUR-PROJECT.vercel.app"
```

The APK is created at `android-native\app\build\outputs\apk\debug\app-debug.apk`.

The default app URL is only a fallback. Always set `WEB_APP_URL` to the actual HTTPS deployment before publishing a build.
