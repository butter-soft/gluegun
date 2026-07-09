# 배포

소스와 패키지 빌드 결과만 배포합니다. 생성된 Unity export 또는 앱 소유 Unity 빌드 산출물은 배포하지 않습니다.

## 사전 확인

저장소 root에서 실행합니다:

```bash
pnpm install --frozen-lockfile
pnpm run check
pnpm --filter @bvtter/gluegun pack --dry-run
```

dry run 결과에 포함되어야 합니다:

```text
build/plugin/*.js
build/scripts/*.js
android/src
ios/Gluegun.podspec
ios/UnityFrameworkWrapper/Sources
src
```

dry run 결과에 포함되면 안 됩니다:

```text
unity-export/
unity-build/
examples/expo-host/unity-export/
examples/expo-host/unity-build/
examples/expo-host/android/
examples/expo-host/ios/
```

## 앱 통합 계약

Expo 앱에서는 앱 루트에서 Unity helper command를 실행합니다:

```bash
pnpm exec gluegun patch-unity
pnpm exec gluegun prepare-unity:android
pnpm exec gluegun prepare-unity:ios
```

Unity runtime output은 Unity Technologies 라이선스 조건의 적용을 받으며, `@bvtter/gluegun`이 배포하지 않습니다.
