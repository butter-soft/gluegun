# Android

Android has been verified with `examples/unity-sender` and `examples/expo-host`, including app-owned `unity-export/android` and `unity-build/android` paths.

## Requirements

- Android `minSdkVersion` 26 or higher
- Unity Android export built as a Unity Library
- `unityLibrary-release.aar` prepared into app-owned `unity-build/android`

When Android integration is enabled, the Gluegun config plugin raises `android.minSdkVersion` to at least 26.

## Export Unity

In Unity Editor, export the Android project to:

```text
examples/expo-host/unity-export/android
```

Expected export shape:

```text
examples/expo-host/unity-export/android/
  unityLibrary/
  launcher/
  settings.gradle
  build.gradle
  gradle.properties
```

## Patch Unity Export

Run from the repository root:

```bash
pnpm --filter expo-host run patch-unity
```

The patch removes app-launcher behavior and adjusts the exported Unity library for embedding.

## Build Unity AAR

Recommended: open the exported Android project in Android Studio:

```text
examples/expo-host/unity-export/android
```

Then run the Gradle task:

```text
unityLibrary > Tasks > build > assembleRelease
```

Expected output:

```text
examples/expo-host/unity-export/android/unityLibrary/build/outputs/aar/unityLibrary-release.aar
```

This repository currently documents the Android Studio flow because the verified Unity `6000.5.0f1` Android export did not include a Gradle wrapper.

## Prepare Unity AARs

Run from the repository root:

```bash
pnpm --filter expo-host run prepare-unity:android
```

This copies:

- required `unityLibrary-release.aar`
- any optional `unityLibrary/libs/*.aar`

Output:

```text
examples/expo-host/unity-build/android/
```

## Run Expo Host

Android resolves the Unity AAR during Gradle build. Preparing the AAR before prebuild is the simplest verified flow, but it only needs to exist before `expo run:android` or a release build.

```bash
pnpm --filter expo-host exec expo prebuild --clean --platform android
pnpm --filter expo-host exec expo run:android
```

Expected result:

```text
unity.ready: hello from unity-sender
unity.pong: hello from expo-host
```

shown in the Expo host overlay.

## Artifact Policy

Do not commit:

```text
examples/expo-host/unity-export/
examples/expo-host/unity-build/
```
