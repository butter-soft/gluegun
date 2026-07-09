# Expo Module

The Expo package lives at:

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

## Install In An Expo App

For workspace development:

```json
{
  "dependencies": {
    "@bvtter/gluegun": "workspace:*"
  }
}
```

Add the config plugin:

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

When Android integration is enabled, the config plugin raises `android.minSdkVersion` to at least 26 because Unity as a Library requires it.

## JavaScript API

```tsx
import {
  GluegunUnityView,
  addUnityMessageListener,
  sendUnityMessage,
} from "@bvtter/gluegun";
```

Render Unity:

```tsx
<GluegunUnityView />
```

Listen for Unity messages:

```ts
const subscription = addUnityMessageListener((event) => {
  console.log(event.message);
});

subscription.remove();
```

Send a message into Unity:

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

The Unity sample receives this with `GluegunMessageReceiver`. Bidirectional JSON envelope messaging has been verified on Android and iOS.

## Plugin Build

The config plugin is written in TypeScript and compiled to JavaScript for Expo CLI runtime loading.

```bash
pnpm run build:expo-plugin
```

The generated `packages/expo/build` directory is ignored and should be regenerated before prebuild or publish.
