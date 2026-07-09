# @bvtter/gluegun

Unity as a Library bridge for Expo apps.

Gluegun provides an Expo native module, config plugin, and CLI helpers for embedding app-owned Unity build outputs in Android and iOS Expo apps.

## Install

```bash
pnpm add @bvtter/gluegun
```

## Expo Config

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

## CLI

Run from the Expo app root:

```bash
pnpm exec gluegun patch-unity
pnpm exec gluegun prepare-unity:android
pnpm exec gluegun prepare-unity:ios
```

Unity build outputs stay in the host app. Do not copy them into `node_modules/@bvtter/gluegun`.

## Documentation

See the repository docs:

- [Expo App Integration](https://github.com/butter-soft/gluegun/blob/main/docs/en/consumer.md)
- [Android](https://github.com/butter-soft/gluegun/blob/main/docs/en/android.md)
- [iOS](https://github.com/butter-soft/gluegun/blob/main/docs/en/ios.md)
- [Message Contract](https://github.com/butter-soft/gluegun/blob/main/docs/en/message-contract.md)
