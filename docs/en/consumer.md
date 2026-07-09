# Expo App Integration

Use app-owned Unity build output paths. Do not copy Unity build outputs into `node_modules/@bvtter/gluegun`.

Default helper script paths are:

```text
unity-export/android
unity-export/ios
unity-build/android
unity-build/ios
```

## App Config

```json
{
  "expo": {
    "plugins": [
      [
        "@bvtter/gluegun",
        {
          "android": {
            "enabled": true,
            "aarPath": "./unity-build/android/unityLibrary-release.aar"
          },
          "ios": {
            "enabled": true,
            "frameworkPath": "./unity-build/ios/UnityFramework.framework",
            "dataPath": "./unity-build/ios/Data"
          }
        }
      ]
    ]
  }
}
```

## Android

Android resolves the Unity AAR during Gradle build. The AAR can be prepared after Expo prebuild, as long as it exists before `expo run:android` or an Android release build.

```text
Unity Android export
→ patch Unity export
→ build unityLibrary-release.aar
→ prepare Unity build outputs into ./unity-build/android
→ expo prebuild/run
```

Default commands:

```bash
pnpm exec gluegun patch-unity
pnpm exec gluegun prepare-unity:android
```

Use explicit paths when your app uses a different layout:

```bash
pnpm exec gluegun patch-unity --android-export unity-export/android
pnpm exec gluegun prepare-unity:android --export unity-export/android --output unity-build/android
```

## iOS

iOS resolves `UnityFramework.framework` and `Data` during CocoaPods install. These build outputs must exist before Expo prebuild because Expo prebuild runs CocoaPods.

```text
Unity iOS export
→ build UnityFramework
→ prepare Unity build outputs into ./unity-build/ios
→ expo prebuild/run
```

Default command:

```bash
pnpm exec gluegun prepare-unity:ios
```

Use explicit paths when your app uses a different layout:

```bash
pnpm exec gluegun prepare-unity:ios --export unity-export/ios --output unity-build/ios
```

If iOS prebuild runs before `UnityFramework.framework` and `Data` exist, CocoaPods will not generate copy phases for them and Unity will not start at runtime.
