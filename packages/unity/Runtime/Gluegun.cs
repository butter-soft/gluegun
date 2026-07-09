using System;
using UnityEngine;

namespace Buttersoft.Gluegun
{
    public static class Gluegun
    {
        private static IGluegunJsonSerializer jsonSerializer;

        public static void SetJsonSerializer(IGluegunJsonSerializer serializer)
        {
            jsonSerializer = serializer ?? throw new ArgumentNullException(nameof(serializer));
        }

        public static string Serialize<T>(T value)
        {
            return GetJsonSerializer().Serialize(value);
        }

        public static T Deserialize<T>(string json)
        {
            return GetJsonSerializer().Deserialize<T>(json);
        }

        public static void SendMessage(string message)
        {
            GluegunPlatformMessenger.Send(message);
        }

        public static void Send<TPayload>(GluegunMessage<TPayload> message)
        {
            SendMessage(Serialize(message));
        }

        public static GluegunMessage<TPayload> Parse<TPayload>(string json)
        {
            return Deserialize<GluegunMessage<TPayload>>(json);
        }

        private static IGluegunJsonSerializer GetJsonSerializer()
        {
            if (jsonSerializer == null)
            {
                throw new InvalidOperationException(
                    "JSON serializer not configured. Call Gluegun.SetJsonSerializer(...) before using typed message APIs."
                );
            }

            return jsonSerializer;
        }
    }
}
