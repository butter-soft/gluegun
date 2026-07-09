# Unity Package

The Unity package lives at:

```text
packages/unity
```

Package identity:

```text
dev.buttersoft.gluegun
```

Runtime namespace:

```text
Buttersoft.Gluegun
```

## Install In A Unity Project

For local development, add the package through Unity Package Manager from disk:

```text
packages/unity/package.json
```

The sample Unity project uses:

```json
{
  "dependencies": {
    "dev.buttersoft.gluegun": "file:../../../packages/unity"
  }
}
```

For Git-based install after publishing tags, use a URL with `path=/packages/unity` and the release tag:

```json
{
  "dependencies": {
    "dev.buttersoft.gluegun": "https://github.com/butter-soft/gluegun.git?path=/packages/unity#v0.1.0"
  }
}
```

Use the same Gluegun version for the Unity package tag and the Expo package whenever possible.

## Public API

```csharp
using Buttersoft.Gluegun;

Gluegun.SendMessage("hello from Unity");
```

Current behavior:

- Editor: writes a debug log.
- Android player: calls `dev.buttersoft.gluegun.UnityToExpoBridge.emitMessage`.
- iOS player: calls the native `sendMessageToReactNative` proxy.

## Files

```text
packages/unity/package.json
packages/unity/Runtime/Buttersoft.Gluegun.asmdef
packages/unity/Runtime/Gluegun.cs
packages/unity/Runtime/AndroidGluegunMessenger.cs
packages/unity/Plugins/iOS/NativeCallProxy.h
packages/unity/Plugins/iOS/NativeCallProxy.mm
```

Unity `.meta` files are committed for package stability.

## Sample

`examples/unity-sender` imports the package and runs `GluegunSmokeTest`.

Expected Editor log:

```text
[Gluegun] Unity -> Expo: {"version":1,"type":"unity.ready","payload":{"message":"hello from unity-sender"}}
```
