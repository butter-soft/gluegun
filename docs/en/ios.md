# iOS

iOS has been verified with `examples/unity-sender` and `examples/expo-host`.

## Requirements

- iOS deployment target 16.4 or higher
- Unity iOS export
- built `UnityFramework.framework`
- prepared Unity `Data` directory

## Export Unity

In Unity Editor, export the iOS project to:

```text
packages/expo/ios/UnityFrameworkWrapper/Export
```

## Build UnityFramework

Open the exported Xcode project:

```text
packages/expo/ios/UnityFrameworkWrapper/Export/Unity-iPhone.xcodeproj
```

Before building, set the Xcode build location so the prepare script can find the framework:

1. Open `File > Project Settings...`.
2. Set `Derived Data` to `Project-relative Location`.
3. Use `DerivedData` as the relative path.

Then build the `UnityFramework` scheme for a physical iOS device or generic iOS device in Release configuration.

The prepare script expects:

```text
packages/expo/ios/UnityFrameworkWrapper/Export/DerivedData/Unity-iPhone/Build/Products/Release-iphoneos/UnityFramework.framework
packages/expo/ios/UnityFrameworkWrapper/Export/Data
```

This setting is required because `prepare-unity:ios` looks for `UnityFramework.framework` under `Export/DerivedData`. If Xcode uses its default global DerivedData location, the prepare script will not find the framework.

## Prepare UnityFramework

iOS must prepare Unity artifacts before Expo prebuild. Expo prebuild runs CocoaPods, and CocoaPods generates copy phases from files present in `UnityFrameworkWrapper/Unity` at install time.

Run from the repository root:

```bash
pnpm --filter @bvtter/gluegun run prepare-unity:ios
```

Output:

```text
packages/expo/ios/UnityFrameworkWrapper/Unity/UnityFramework.framework
packages/expo/ios/UnityFrameworkWrapper/Unity/Data
```

## Run Expo Host

```bash
pnpm --filter expo-host exec expo prebuild --clean --platform ios
pnpm --filter expo-host exec expo run:ios -d
```

Expected result:

```text
unity.ready: hello from unity-sender
```

shown in the Expo host overlay.

## Artifact Policy

Do not commit:

```text
packages/expo/ios/UnityFrameworkWrapper/Export/
packages/expo/ios/UnityFrameworkWrapper/Unity/
```

Commit the wrapper pod source:

```text
packages/expo/ios/UnityFrameworkWrapper/Sources/UnityRuntime.swift
packages/expo/ios/UnityFrameworkWrapper/UnityFrameworkWrapper.podspec
```
