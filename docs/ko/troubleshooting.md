# 문제 해결

## Android minSdkVersion 오류

Error:

```text
uses-sdk:minSdkVersion 24 cannot be smaller than version 26 declared in library [:unityLibrary-release:]
```

해결: Gluegun config plugin을 켠 뒤 Expo prebuild를 다시 실행합니다. Android integration이 켜져 있으면 plugin이 `android.minSdkVersion`을 최소 26으로 올립니다.

## Unity AAR을 찾을 수 없음

Error:

```text
Missing Unity AAR input
```

해결: export된 Unity library를 먼저 빌드합니다. export된 Android project를 Android Studio로 엽니다:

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

## Android 런처 아이콘이 2개 보임

해결: Unity patch를 실행한 뒤 Unity AAR을 다시 빌드합니다. patch는 Unity export 이후, `unityLibrary-release.aar` 빌드 전에 실행해야 합니다:

```bash
pnpm --filter expo-host run patch-unity
```

## iOS UnityFramework.framework를 찾을 수 없음

prepare script 오류:

```text
Missing UnityFramework.framework
```

해결: export된 `UnityFramework` Xcode scheme을 Release for iphoneos로 빌드한 뒤 실행합니다:

```bash
pnpm --filter expo-host run prepare-unity:ios
```

## Expo 플러그인이 빌드 결과를 찾을 수 없음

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

## 생성된 산출물은 커밋하지 않음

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
