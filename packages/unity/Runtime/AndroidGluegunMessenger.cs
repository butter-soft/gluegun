using UnityEngine;

namespace Buttersoft.Gluegun
{
    internal static class AndroidGluegunMessenger
    {
        private const string BridgeClassName = "dev.buttersoft.gluegun.UnityToExpoBridge";

        public static void Send(string payload)
        {
#if UNITY_ANDROID && !UNITY_EDITOR
            try
            {
                using var bridge = new AndroidJavaClass(BridgeClassName);
                bridge.CallStatic("emitMessage", payload);
            }
            catch (System.Exception ex)
            {
                Debug.unityLogger.LogWarning("Gluegun", $"emitMessage failed (Android): {ex.Message}");
            }
#else
            Debug.Log($"[Gluegun] Android stub payload={payload}");
#endif
        }
    }
}
