# Consumer App Flow

Unity build output은 앱이 소유한 경로에 둡니다. `node_modules/@bvtter/gluegun` 안으로 복사하면 안 됩니다.

helper script 기본 경로:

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

Android는 Gradle build 시점에 Unity AAR을 해석합니다. 따라서 AAR은 Expo prebuild 이후에 준비해도 되지만, `expo run:android` 또는 Android release build 전에는 존재해야 합니다.

```text
Unity Android export
→ patch Unity export
→ build unityLibrary-release.aar
→ prepare Unity build outputs into ./unity-build/android
→ expo prebuild/run
```

기본 명령:

```bash
pnpm exec gluegun patch-unity
pnpm exec gluegun prepare-unity:android
```

앱이 다른 경로 구조를 쓰면 명시적으로 지정합니다:

```bash
pnpm exec gluegun patch-unity --android-export unity-export/android
pnpm exec gluegun prepare-unity:android --export unity-export/android --output unity-build/android
```

## iOS

iOS는 CocoaPods install 시점에 `UnityFramework.framework`와 `Data`를 해석합니다. Expo prebuild가 CocoaPods를 실행하므로, 이 build output들은 Expo prebuild 전에 존재해야 합니다.

```text
Unity iOS export
→ build UnityFramework
→ prepare Unity build outputs into ./unity-build/ios
→ expo prebuild/run
```

기본 명령:

```bash
pnpm exec gluegun prepare-unity:ios
```

앱이 다른 경로 구조를 쓰면 명시적으로 지정합니다:

```bash
pnpm exec gluegun prepare-unity:ios --export unity-export/ios --output unity-build/ios
```

iOS prebuild가 `UnityFramework.framework`와 `Data`보다 먼저 실행되면 CocoaPods copy phase가 생성되지 않아 런타임에 Unity가 시작되지 않을 수 있습니다.
