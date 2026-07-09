# Unity 패키지

Unity 패키지 위치:

```text
packages/unity
```

패키지 ID:

```text
dev.buttersoft.gluegun
```

Runtime namespace:

```text
Buttersoft.Gluegun
```

## Unity 프로젝트에 설치

로컬 개발에서는 Unity Package Manager에서 disk package로 추가합니다:

```text
packages/unity/package.json
```

sample Unity project는 다음 dependency를 사용합니다:

```json
{
  "dependencies": {
    "dev.buttersoft.gluegun": "file:../../../packages/unity"
  }
}
```

태그 배포 후에는 `path=/packages/unity`와 release tag를 포함한 Git URL로 설치할 수 있습니다:

```json
{
  "dependencies": {
    "dev.buttersoft.gluegun": "https://github.com/butter-soft/gluegun.git?path=/packages/unity#v0.1.0"
  }
}
```

가능하면 Unity 패키지 tag와 Expo 패키지에 같은 Gluegun 버전을 사용합니다.

## Public API

```csharp
using Buttersoft.Gluegun;

Gluegun.SendMessage("hello from Unity");
```

현재 동작:

- Editor: debug log 출력
- Android player: `dev.buttersoft.gluegun.UnityToExpoBridge.emitMessage` 호출
- iOS player: native `sendMessageToReactNative` proxy 호출

## 파일

```text
packages/unity/package.json
packages/unity/Runtime/Buttersoft.Gluegun.asmdef
packages/unity/Runtime/Gluegun.cs
packages/unity/Runtime/AndroidGluegunMessenger.cs
packages/unity/Plugins/iOS/NativeCallProxy.h
packages/unity/Plugins/iOS/NativeCallProxy.mm
```

Unity `.meta` 파일은 패키지 안정성을 위해 commit합니다.

## 샘플

`examples/unity-sender`는 package를 import하고 `GluegunSmokeTest`를 실행합니다.

예상 Editor log:

```text
[Gluegun] Unity -> Expo: {"version":1,"type":"unity.ready","payload":{"message":"hello from unity-sender"}}
```
