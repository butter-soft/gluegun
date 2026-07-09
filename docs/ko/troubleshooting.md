# Troubleshooting

## Android minSdkVersion Error

Error:

```text
uses-sdk:minSdkVersion 24 cannot be smaller than version 26 declared in library [:unityLibrary-release:]
```

해결: Gluegun config plugin을 켠 뒤 Expo prebuild를 다시 실행합니다. Android integration이 켜져 있으면 plugin이 `android.minSdkVersion`을 최소 26으로 올립니다.

## Missing Unity AAR

Error:

```text
Missing Unity AAR input
```

해결: exported Unity library를 먼저 빌드합니다. exported Android project를 Android Studio로 엽니다:

```text
examples/expo-host/unity-export/android
```

그 다음 실행합니다:

```text
unityLibrary > Tasks > build > assembleRelease
```

`unityLibrary-release.aar`가 생성된 뒤 실행합니다:

```bash
pnpm --filter expo-host run prepare-unity:android
```

## Android Launcher Icon이 2개 보임

해결: Unity patch를 실행한 뒤 Unity AAR을 다시 빌드합니다. patch는 Unity export 이후, `unityLibrary-release.aar` 빌드 전에 실행해야 합니다:

```bash
pnpm --filter expo-host run patch-unity
```

## iOS Missing UnityFramework.framework

prepare script error:

```text
Missing UnityFramework.framework
```

해결: exported `UnityFramework` Xcode scheme을 Release for iphoneos로 빌드한 뒤 실행합니다:

```bash
pnpm --filter expo-host run prepare-unity:ios
```

## Expo Plugin Cannot Find Build Output

Error:

```text
Cannot find module './build/plugin'
```

해결: prebuild 전에 config plugin을 빌드합니다:

```bash
pnpm run build:expo-plugin
```

root check command는 이를 자동으로 실행합니다:

```bash
pnpm run check
```

## Generated Artifacts Should Not Be Committed

ignore 대상 경로:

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
