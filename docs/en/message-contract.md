# Message Contract

Gluegun uses string transport, but the public data contract is a JSON object called Gluegun Message Envelope v1.

## Wire Format

Every message sent between Unity and Expo must be a UTF-8 JSON object serialized into the native bridge string parameter.

Required fields:

- `version`: message envelope version. Current value is `1`.
- `type`: routing key for the message.

Optional fields:

- `payload`: JSON object containing message-specific data.
- `id`: unique message id for tracing or request/response flows.
- `replyTo`: original message id when this message is a response.
- `timestamp`: sender-side Unix epoch time in milliseconds. Use for logging and latency checks only.

Canonical shape:

```ts
export type GluegunMessage<TPayload = Record<string, unknown>> = {
  version: 1;
  type: string;
  payload?: TPayload;
  id?: string;
  replyTo?: string;
  timestamp?: number;
};
```

Field names on the wire are camelCase and must stay stable across TypeScript and C#.

## C# Mapping

The C# model should map to the same wire fields:

```csharp
public sealed class GluegunMessage<TPayload>
{
    public int version = 1;
    public string type;
    public TPayload payload;
    public string id;
    public string replyTo;
    public long timestamp;
}
```

`timestamp` uses `0` when absent so Unity serializers that do not support nullable fields can still represent the envelope.

Gluegun core should not depend on a specific Unity JSON package. Unity projects can provide a serializer implementation for the JSON library they already use.

## Expo To Unity

Expo sends the serialized JSON envelope through `sendUnityMessage`:

```ts
await sendUnityMessage({
  objectName: "GluegunMessageReceiver",
  methodName: "ReceiveMessage",
  message: JSON.stringify({
    version: 1,
    id: "msg_001",
    type: "host.ping",
    payload: {
      message: "hello from expo-host",
    },
    timestamp: Date.now(),
  }),
});
```

Unity receives the string on `GluegunMessageReceiver.ReceiveMessage(string)` and deserializes it as `GluegunMessage<TPayload>`.

## Unity To Expo

Unity serializes the same envelope shape and sends it through the native bridge:

```json
{
  "version": 1,
  "id": "msg_002",
  "replyTo": "msg_001",
  "type": "unity.pong",
  "payload": {
    "message": "hello from unity"
  },
  "timestamp": 1780000000123
}
```

Expo receives the serialized envelope as `event.message`:

```ts
const subscription = addUnityMessageListener((event) => {
  const message = JSON.parse(event.message) as GluegunMessage;
  console.log(message.type, message.payload);
});
```

## Native Bridge

Android native bridge:

```text
dev.buttersoft.gluegun.UnityToExpoBridge.emitMessage(String)
UnityPlayer.UnitySendMessage(objectName, methodName, message)
```

iOS native bridge:

```text
sendMessageToReactNative(const char *message)
NativeCallsProtocol.sendMessageToReactNative(_ message: String)
UnityFramework.sendMessageToGO(withName:functionName:message:)
```

The iOS `sendMessageToReactNative` name is kept for compatibility with the existing Unity native proxy.

Bidirectional JSON envelope messaging has been verified on Android and iOS with `examples/unity-sender` and `examples/expo-host`.
