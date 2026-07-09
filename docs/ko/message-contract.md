# 메시지 계약

Gluegun은 string transport를 사용하지만, public data contract는 Gluegun Message Envelope v1이라는 JSON object입니다.

## Wire Format

Unity와 Expo 사이의 모든 메시지는 UTF-8 JSON object를 native bridge string parameter로 직렬화해서 보냅니다.

필수 필드:

- `version`: message envelope version. 현재 값은 `1`입니다.
- `type`: message routing key입니다.

선택 필드:

- `payload`: message-specific data를 담는 JSON object입니다.
- `id`: tracing 또는 request/response flow를 위한 unique message id입니다.
- `replyTo`: response message가 원본 message id를 가리킬 때 사용합니다.
- `timestamp`: sender 기준 Unix epoch milliseconds입니다. logging과 latency 확인 용도로만 사용합니다.

표준 형태:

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

Wire field name은 camelCase이며 TypeScript와 C# 사이에서 안정적으로 유지해야 합니다.

## C# Mapping

C# model은 같은 wire field에 1대1로 매핑됩니다:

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

`timestamp`는 nullable field를 지원하지 않는 Unity serializer에서도 envelope를 표현할 수 있도록, 없을 때 `0`을 사용합니다.

Gluegun core는 특정 Unity JSON package에 의존하지 않습니다. Unity project는 이미 사용하는 JSON library에 맞는 serializer 구현체를 제공할 수 있습니다.

## Expo To Unity

Expo는 직렬화된 JSON envelope를 `sendUnityMessage`로 보냅니다:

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

Unity는 `GluegunMessageReceiver.ReceiveMessage(string)`에서 string을 받고 `GluegunMessage<TPayload>`로 역직렬화합니다.

## Unity To Expo

Unity도 같은 envelope shape을 직렬화해서 native bridge로 보냅니다:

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

Expo는 직렬화된 envelope를 `event.message`로 받습니다:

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

iOS `sendMessageToReactNative` 이름은 기존 Unity native proxy와의 호환성을 위해 유지합니다.

Bidirectional JSON envelope messaging은 `examples/unity-sender`와 `examples/expo-host`로 Android/iOS 모두 검증되었습니다.
