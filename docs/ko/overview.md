# 개요

Gluegun은 Expo 앱에서 Unity as a Library를 사용하기 위한 브리지입니다.

산출물은 두 개입니다:

- Unity package: `dev.buttersoft.gluegun`
- Expo package: `@bvtter/gluegun`

Unity package는 Unity에서 native host로 메시지를 보내는 C# API를 제공합니다. Expo package는 Unity를 native view로 호스팅하고 Unity와 JavaScript 사이의 메시지를 전달합니다.

## 저장소 구조

```text
packages/
  unity/  # Unity Package Manager package
  expo/   # Expo native module package

examples/
  unity-sender/  # Unity sample project
  expo-host/     # Expo sample host app

docs/
meta/
```

## 검증된 플랫폼

- Unity Editor: `6000.5.0f1`
- Expo SDK: package peer range는 56/57, example host는 SDK 57 사용
- Android: Unity/Expo 양방향 메시지 검증 완료
- iOS: Unity/Expo 양방향 메시지 검증 완료

## 메시지 계약

Gluegun은 native string API로 메시지를 운반하지만, public message contract는 Gluegun Message Envelope v1입니다. 즉 JSON object를 string으로 직렬화해서 보냅니다.

Unity는 envelope를 보냅니다:

```json
{
  "version": 1,
  "type": "unity.ready",
  "payload": {
    "message": "hello from unity"
  }
}
```

Expo는 직렬화된 envelope를 event로 받습니다:

```ts
addUnityMessageListener((event) => {
  const message = JSON.parse(event.message);
  console.log(message.type, message.payload);
});
```

Expo도 Unity로 envelope를 보냅니다:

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
