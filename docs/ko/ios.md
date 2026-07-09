# iOS

iOS는 `examples/unity-sender`와 `examples/expo-host`로 검증되었습니다.

## 요구사항

- iOS deployment target 16.4 이상
- Unity iOS export
- 빌드된 `UnityFramework.framework`
- 준비된 Unity `Data` directory

## Unity Export

Unity Editor에서 iOS project를 다음 경로로 export합니다:

```text
packages/expo/ios/UnityFrameworkWrapper/Export
```

## UnityFramework Build

exported Xcode project를 엽니다:

```text
packages/expo/ios/UnityFrameworkWrapper/Export/Unity-iPhone.xcodeproj
```

빌드 전에 prepare script가 framework를 찾을 수 있도록 Xcode build location을 설정합니다:

1. `File > Project Settings...`를 엽니다.
2. `Derived Data`를 `Project-relative Location`으로 설정합니다.
3. relative path는 `DerivedData`를 사용합니다.

그 다음 `UnityFramework` scheme을 physical iOS device 또는 generic iOS device 대상으로 Release configuration에서 빌드합니다.

prepare script가 기대하는 경로:

```text
packages/expo/ios/UnityFrameworkWrapper/Export/DerivedData/Unity-iPhone/Build/Products/Release-iphoneos/UnityFramework.framework
packages/expo/ios/UnityFrameworkWrapper/Export/Data
```

이 설정은 필수입니다. `prepare-unity:ios`는 `Export/DerivedData` 아래에서 `UnityFramework.framework`를 찾습니다. Xcode가 기본 전역 DerivedData 위치를 사용하면 prepare script가 framework를 찾지 못합니다.

## UnityFramework 준비

iOS는 Expo prebuild 전에 Unity artifact를 준비해야 합니다. Expo prebuild가 CocoaPods install을 실행하고, CocoaPods가 그 시점에 존재하는 `UnityFrameworkWrapper/Unity` 파일을 기준으로 copy phase를 생성하기 때문입니다.

repository root에서 실행합니다:

```bash
pnpm --filter @bvtter/gluegun run prepare-unity:ios
```

출력 위치:

```text
packages/expo/ios/UnityFrameworkWrapper/Unity/UnityFramework.framework
packages/expo/ios/UnityFrameworkWrapper/Unity/Data
```

## Expo Host 실행

```bash
pnpm --filter expo-host exec expo prebuild --clean --platform ios
pnpm --filter expo-host exec expo run:ios -d
```

예상 결과:

```text
unity.ready: hello from unity-sender
```

Expo host overlay에 표시됩니다.

## Artifact 정책

commit하지 않습니다:

```text
packages/expo/ios/UnityFrameworkWrapper/Export/
packages/expo/ios/UnityFrameworkWrapper/Unity/
```

wrapper pod source는 commit합니다:

```text
packages/expo/ios/UnityFrameworkWrapper/Sources/UnityRuntime.swift
packages/expo/ios/UnityFrameworkWrapper/UnityFrameworkWrapper.podspec
```
