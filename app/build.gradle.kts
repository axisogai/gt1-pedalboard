plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}
android {
    namespace = "br.axisogai.gt1pedalboard"
    compileSdk = 34
    defaultConfig {
        applicationId = "br.axisogai.gt1pedalboard"
        minSdk = 26
        targetSdk = 34
        versionCode = 1
        versionName = "0.1.0"
    }
    buildTypes {
        getByName("debug") {
            // Instala a versão de teste em paralelo, sem substituir nem apagar dados da instalação normal.
            applicationIdSuffix = ".vectorcheck"
            versionNameSuffix = "-vectorcheck"
        }
    }
    compileOptions { sourceCompatibility = JavaVersion.VERSION_17; targetCompatibility = JavaVersion.VERSION_17 }
    kotlinOptions { jvmTarget = "17" }
}
