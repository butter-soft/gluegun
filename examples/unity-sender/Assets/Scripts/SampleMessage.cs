using System;

namespace Buttersoft.Gluegun.Sample
{
    [Serializable]
    public sealed class HostPingPayload
    {
        public string message;
    }

    [Serializable]
    public sealed class UnityReadyPayload
    {
        public string message;
    }

    [Serializable]
    public sealed class UnityPongPayload
    {
        public string message;
    }
}
