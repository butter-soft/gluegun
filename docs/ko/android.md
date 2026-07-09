# Android

Android는 `examples/unity-sender`와 `examples/expo-host`로 검증되었습니다.

## 요구사항

- Android `minSdkVersion` 26 이상
- Unity Android export를 Unity Library로 빌드
- `unityLibrary-release.aar`를 `packages/expo/android/unity`로 준비

Android integration이 켜져 있으면 Gluegun config plugin이 `android.minSdkVersion`을 최소 26으로 올립니다.

## Unity Export

Unity Editor에서 Android project를 다음 경로로 export합니다:

```text
packages/expo/android/unity-export
```

예상 export 구조:

```text
packages/expo/android/unity-export/
  unityLibrary/
  launcher/
  settings.gradle
  build.gradle
  gradle.properties
```

## Unity Export Patch

repository root에서 실행합니다:

```bash
pnpm --filter @bvtter/gluegun run patch-unity
```

patch는 app launcher 동작을 제거하고 exported Unity library를 embedding에 맞게 조정합니다.

## Unity AAR Build

권장 방식: exported Android project를 Android Studio로 엽니다:

```text
packages/expo/android/unity-export
```

그 다음 Gradle task를 실행합니다:

```text
unityLibrary > Tasks > build > assembleRelease
```

예상 output:

```text
packages/expo/android/unity-export/unityLibrary/build/outputs/aar/unityLibrary-release.aar
```

현재 문서는 Android Studio 흐름만 다룹니다. 검증에 사용한 Unity `6000.5.0f1` Android export에는 Gradle wrapper가 포함되지 않았습니다.

## Unity AAR 준비

repository root에서 실행합니다:

```bash
pnpm --filter @bvtter/gluegun run prepare-unity:android
```

복사 대상:

- 필수 `unityLibrary-release.aar`
- optional `unityLibrary/libs/*.aar`

출력 위치:

```text
packages/expo/android/unity/
```

## Expo Host 실행

Android는 Gradle build 시점에 AAR을 해석하므로 Expo prebuild 이후에 Unity artifact를 준비해도 됩니다.

```bash
pnpm --filter expo-host exec expo prebuild --clean --platform android
pnpm --filter expo-host exec expo run:android
```

예상 결과:

```text
unity.ready: hello from unity-sender
```

Expo host overlay에 표시됩니다.

## Artifact 정책

commit하지 않습니다:

```text
packages/expo/android/unity-export/
packages/expo/android/unity/
```
