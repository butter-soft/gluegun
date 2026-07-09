# Expo Module

Expo package 위치:

```text
packages/expo
```

Package identity:

```text
@bvtter/gluegun
```

Native module name:

```text
Gluegun
```

JavaScript view component:

```text
GluegunUnityView
```

## Expo App에 설치

workspace 개발에서는 다음 dependency를 사용합니다:

```json
{
  "dependencies": {
    "@bvtter/gluegun": "workspace:*"
  }
}
```

config plugin을 추가합니다:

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

Android integration이 켜져 있으면 config plugin이 `android.minSdkVersion`을 최소 26으로 올립니다. Unity as a Library가 이를 요구하기 때문입니다.

## JavaScript API

```tsx
import {
  GluegunUnityView,
  addUnityMessageListener,
  sendUnityMessage,
} from "@bvtter/gluegun";
```

Unity 렌더링:

```tsx
<GluegunUnityView />
```

Unity 메시지 수신:

```ts
const subscription = addUnityMessageListener((event) => {
  console.log(event.message);
});

subscription.remove();
```

Unity로 메시지 전송:

```ts
await sendUnityMessage({
  objectName: "GluegunMessageReceiver",
  methodName: "ReceiveMessage",
  message: JSON.stringify({
    version: 1,
    type: "host.ping",
    payload: {
      message: "hello from expo-host",
    },
  }),
});
```

Unity sample은 `GluegunMessageReceiver`로 이 메시지를 받습니다. Bidirectional JSON envelope messaging은 Android/iOS 모두 검증되었습니다.

## Plugin Build

config plugin은 TypeScript로 작성하고, Expo CLI runtime loading을 위해 JavaScript로 컴파일합니다.

```bash
pnpm run build:expo-plugin
```

생성되는 `packages/expo/build` 디렉토리는 ignore 대상입니다. prebuild 또는 publish 전에 다시 생성합니다.
