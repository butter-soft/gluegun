# Gluegun

Unity as a Library bridge for Expo apps.

Gluegun is split into two deliverables:

- `packages/unity`: Unity Package Manager package, `dev.buttersoft.gluegun`
- `packages/expo`: Expo native module package, `@bvtter/gluegun`

Unity build outputs are owned by the host app. Gluegun does not publish or commit generated Unity exports, AARs, `UnityFramework.framework`, or Unity `Data` output.

## Consumer Quick Start

Install the Expo package in an Expo app:

```bash
pnpm add @bvtter/gluegun
```

Add the config plugin with app-owned Unity build output paths:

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

Prepare Unity outputs from the Expo app root:

```bash
pnpm exec gluegun patch-unity
pnpm exec gluegun prepare-unity:android
pnpm exec gluegun prepare-unity:ios
```

See [Consumer App Flow](docs/en/consumer.md) for the full Android and iOS order.

## Repository Layout

```text
packages/
  unity/  # Unity runtime package
  expo/   # Expo native module package

examples/
  unity-sender/  # Unity sample project
  expo-host/     # Expo sample host app

docs/            # English and Korean documentation
meta/            # Planning and extraction notes
```

## Docs

English:

- [Overview](docs/en/overview.md)
- [Unity Package](docs/en/unity-package.md)
- [Expo Module](docs/en/expo-module.md)
- [Android](docs/en/android.md)
- [iOS](docs/en/ios.md)
- [Message Contract](docs/en/message-contract.md)
- [Consumer App Flow](docs/en/consumer.md)
- [Publishing](docs/en/publishing.md)
- [Troubleshooting](docs/en/troubleshooting.md)

Korean:

- [개요](docs/ko/overview.md)
- [Unity Package](docs/ko/unity-package.md)
- [Expo Module](docs/ko/expo-module.md)
- [Android](docs/ko/android.md)
- [iOS](docs/ko/ios.md)
- [메시지 계약](docs/ko/message-contract.md)
- [Consumer App Flow](docs/ko/consumer.md)
- [Publishing](docs/ko/publishing.md)
- [Troubleshooting](docs/ko/troubleshooting.md)

## Development

Use mise for tool versions:

```bash
mise install
pnpm install
```

Check the Expo package TypeScript surface:

```bash
pnpm run check
```

## Unity Sample

Open `examples/unity-sender` with Unity `6000.5.0f1`.

The sample imports the local Unity package:

```json
"dev.buttersoft.gluegun": "file:/Users/hachi/Works/gluegun/packages/unity"
```

Play the sample scene and confirm the Unity Console logs:

```text
[Gluegun] Unity -> Expo: {"version":1,"type":"unity.ready","payload":{"message":"hello from unity-sender"}}
```

## Android Verification

When Android integration is enabled, the Gluegun config plugin raises `android.minSdkVersion` to at least 26 because the exported Unity library requires it.

The verified Android flow for `examples/expo-host` is:

```bash
pnpm --filter expo-host run patch-unity
pnpm --filter expo-host run prepare-unity:android
pnpm --filter expo-host exec expo prebuild --clean --platform android
pnpm --filter expo-host exec expo run:android
```

`examples/expo-host` has verified bidirectional messaging on Android:

- Unity to Expo: `unity.ready: hello from unity-sender`
- Expo to Unity to Expo: `unity.pong: hello from expo-host`

## iOS Verification

The verified iOS flow for `examples/expo-host` is:

```bash
pnpm --filter expo-host run prepare-unity:ios
pnpm --filter expo-host exec expo prebuild --clean --platform ios
pnpm --filter expo-host exec expo run:ios -d
```

Important order difference:

- Android can prepare Unity build outputs after Expo prebuild because Gradle resolves the AAR at build time.
- iOS must prepare Unity build outputs before Expo prebuild because Expo prebuild runs CocoaPods, and CocoaPods generates copy phases from files present in `unity-build/ios` at install time.

`examples/expo-host` has verified bidirectional messaging on iOS:

- Unity to Expo: `unity.ready: hello from unity-sender`
- Expo to Unity to Expo: `unity.pong: hello from expo-host`

## Current Status

- Unity package skeleton compiles in the Unity sample project.
- Unity sample sends Gluegun Message Envelope v1 successfully.
- Expo native module source has been extracted from the prototype and renamed to Gluegun.
- Expo package and Expo host TypeScript checks pass.
- Android native runtime integration has been verified with bidirectional JSON envelope sample messages.
- iOS native runtime integration has been verified with bidirectional JSON envelope sample messages.
- App-owned Unity export/build output paths have been verified for both Android and iOS.
