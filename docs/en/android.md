# Android

Android has been verified with `examples/unity-sender` and `examples/expo-host`.

## Requirements

- Android `minSdkVersion` 26 or higher
- Unity Android export built as a Unity Library
- `unityLibrary-release.aar` prepared into `packages/expo/android/unity`

When Android integration is enabled, the Gluegun config plugin raises `android.minSdkVersion` to at least 26.

## Export Unity

In Unity Editor, export the Android project to:

```text
packages/expo/android/unity-export
```

Expected export shape:

```text
packages/expo/android/unity-export/
  unityLibrary/
  launcher/
  settings.gradle
  build.gradle
  gradle.properties
```

## Patch Unity Export

Run from the repository root:

```bash
pnpm --filter @bvtter/gluegun run patch-unity
```

The patch removes app-launcher behavior and adjusts the exported Unity library for embedding.

## Build Unity AAR

Recommended: open the exported Android project in Android Studio:

```text
packages/expo/android/unity-export
```

Then run the Gradle task:

```text
unityLibrary > Tasks > build > assembleRelease
```

Expected output:

```text
packages/expo/android/unity-export/unityLibrary/build/outputs/aar/unityLibrary-release.aar
```

This repository currently documents the Android Studio flow because the verified Unity `6000.5.0f1` Android export did not include a Gradle wrapper.

## Prepare Unity AARs

Run from the repository root:

```bash
pnpm --filter @bvtter/gluegun run prepare-unity:android
```

This copies:

- required `unityLibrary-release.aar`
- any optional `unityLibrary/libs/*.aar`

Output:

```text
packages/expo/android/unity/
```

## Run Expo Host

Android can prepare Unity artifacts after Expo prebuild because Gradle resolves the AAR at build time.

```bash
pnpm --filter expo-host exec expo prebuild --clean --platform android
pnpm --filter expo-host exec expo run:android
```

Expected result:

```text
unity.ready: hello from unity-sender
```

shown in the Expo host overlay.

## Artifact Policy

Do not commit:

```text
packages/expo/android/unity-export/
packages/expo/android/unity/
```
