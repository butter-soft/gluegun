# Publishing

Publish only source and package build outputs. Do not publish generated Unity exports or app-owned Unity build artifacts.

## Preflight

Run from the repository root:

```bash
pnpm install --frozen-lockfile
pnpm run check
pnpm --filter @bvtter/gluegun pack --dry-run
```

The dry run must include:

```text
build/plugin/*.js
build/scripts/*.js
android/src
ios/Gluegun.podspec
ios/UnityFrameworkWrapper/Sources
src
```

The dry run must not include:

```text
unity-export/
unity-build/
examples/expo-host/unity-export/
examples/expo-host/unity-build/
examples/expo-host/android/
examples/expo-host/ios/
```

## Consumer Contract

Consumers run Unity helper commands from their Expo app root:

```bash
pnpm exec gluegun patch-unity
pnpm exec gluegun prepare-unity:android
pnpm exec gluegun prepare-unity:ios
```

Unity runtime outputs remain subject to Unity Technologies licensing terms and are not distributed by `@bvtter/gluegun`.
