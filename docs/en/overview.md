# Overview

Gluegun is a Unity as a Library bridge for Expo apps.

It has two deliverables:

- Unity package: `dev.buttersoft.gluegun`
- Expo package: `@bvtter/gluegun`

The Unity package provides a small C# API for sending messages from Unity to the native host. The Expo package hosts Unity as a native view and forwards messages between Unity and JavaScript.

## Repository Layout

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

## Verified Platforms

- Unity Editor: `6000.5.0f1`
- Expo SDK: 56 and 57 package peer range, example host uses SDK 57
- Android: bidirectional Unity/Expo messages verified
- iOS: bidirectional Unity/Expo messages verified

## Message Contract

Gluegun carries messages through native string APIs, but the public message contract is Gluegun Message Envelope v1: a JSON object serialized as a string.

Unity sends an envelope:

```json
{
  "version": 1,
  "type": "unity.ready",
  "payload": {
    "message": "hello from unity"
  }
}
```

Expo receives the serialized envelope as an event:

```ts
addUnityMessageListener((event) => {
  const message = JSON.parse(event.message);
  console.log(message.type, message.payload);
});
```

Expo sends an envelope back into Unity:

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
