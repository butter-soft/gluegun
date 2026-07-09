# Publishing

source와 package build output만 publish합니다. generated Unity export 또는 앱 소유 Unity build artifact는 publish하지 않습니다.

## Preflight

repository root에서 실행합니다:

```bash
pnpm install --frozen-lockfile
pnpm run check
pnpm --filter @bvtter/gluegun pack --dry-run
```

dry run에 포함되어야 합니다:

```text
build/plugin/*.js
build/scripts/*.js
android/src
ios/Gluegun.podspec
ios/UnityFrameworkWrapper/Sources
src
```

dry run에 포함되면 안 됩니다:

```text
unity-export/
unity-build/
examples/expo-host/unity-export/
examples/expo-host/unity-build/
examples/expo-host/android/
examples/expo-host/ios/
```

## Consumer Contract

consumer는 Expo app root에서 Unity helper command를 실행합니다:

```bash
pnpm exec gluegun patch-unity
pnpm exec gluegun prepare-unity:android
pnpm exec gluegun prepare-unity:ios
```

Unity runtime output은 Unity Technologies license terms의 적용을 받으며, `@bvtter/gluegun`이 배포하지 않습니다.
