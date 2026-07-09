using System.Runtime.InteropServices;
using UnityEngine;

namespace Buttersoft.Gluegun
{
    internal static class GluegunPlatformMessenger
    {
#if UNITY_IOS && !UNITY_EDITOR
        [DllImport("__Internal")]
        private static extern void sendMessageToReactNative(string message);
#endif

        public static void Send(string message)
        {
#if UNITY_ANDROID && !UNITY_EDITOR
            AndroidGluegunMessenger.Send(message);
#elif UNITY_IOS && !UNITY_EDITOR
            sendMessageToReactNative(message);
#else
            Debug.Log($"[Gluegun] Unity -> Expo: {message}");
#endif
        }
    }
}
