using System;

namespace Buttersoft.Gluegun
{
    [Serializable]
    public sealed class GluegunMessage<TPayload>
    {
        public int version = 1;
        public string type;
        public TPayload payload;
        public string id;
        public string replyTo;
        public long timestamp;
    }
}
