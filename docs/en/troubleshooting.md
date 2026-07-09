# Troubleshooting

## Android minSdkVersion Error

Error:

```text
uses-sdk:minSdkVersion 24 cannot be smaller than version 26 declared in library [:unityLibrary-release:]
```

Fix: run Expo prebuild again after enabling the Gluegun config plugin. The plugin raises `android.minSdkVersion` to at least 26 when Android integration is enabled.

## Missing Unity AAR

Error:

```text
Missing Unity AAR input
```

Fix: build the exported Unity library first. Open the exported Android project in Android Studio:

```text
examples/expo-host/unity-export/android
```

Then run:

```text
unityLibrary > Tasks > build > assembleRelease
```

After `unityLibrary-release.aar` is created, run:

```bash
pnpm --filter expo-host run prepare-unity:android
```

## Android Shows Two Launcher Icons

Fix: rebuild the Unity AAR after running the Unity patch. The patch must run after Unity export and before building `unityLibrary-release.aar`:

```bash
pnpm --filter expo-host run patch-unity
```

## iOS Missing UnityFramework.framework

Error from prepare script:

```text
Missing UnityFramework.framework
```

Fix: build the exported `UnityFramework` Xcode scheme in Release for iphoneos, then run:

```bash
pnpm --filter expo-host run prepare-unity:ios
```

## Expo Plugin Cannot Find Build Output

Error:

```text
Cannot find module './build/plugin'
```

Fix: build the config plugin before prebuild:

```bash
pnpm run build:expo-plugin
```

The root check command does this automatically:

```bash
pnpm run check
```

## Generated Artifacts Should Not Be Committed

Ignored paths include:

```text
examples/expo-host/android/
examples/expo-host/ios/
examples/expo-host/unity-export/
examples/expo-host/unity-build/
unity-export/
unity-build/
packages/expo/android/unity-export/
packages/expo/android/unity/
packages/expo/ios/UnityFrameworkWrapper/Export/
packages/expo/ios/UnityFrameworkWrapper/Unity/
packages/expo/build/
```
