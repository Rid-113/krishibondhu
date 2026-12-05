plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

val webAppUrl = providers.gradleProperty("krishibondhuWebUrl")
    .orElse("https://krishibondhu.vercel.app")
    .get()
    .trimEnd('/')
require(webAppUrl.startsWith("https://")) {
    "krishibondhuWebUrl must be an HTTPS website URL."
}

android {
    namespace = "com.krishibondhu.nativeapp"
    compileSdk = 35

    defaultConfig {
        applicationId = "com.krishibondhu.nativeapp"
        minSdk = 24
        targetSdk = 35
        versionCode = 1
        versionName = "1.0.0"
        buildConfigField("String", "WEB_APP_URL", "\"$webAppUrl\"")
    }

    buildFeatures {
        buildConfig = true
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    kotlinOptions {
        jvmTarget = "17"
    }
}
