using Buttersoft.Gluegun;
using UnityEngine;

namespace Buttersoft.Gluegun.Sample
{
    public sealed class JsonUtilityGluegunSerializer : IGluegunJsonSerializer
    {
        public string Serialize<T>(T value)
        {
            return JsonUtility.ToJson(value);
        }

        public T Deserialize<T>(string json)
        {
            return JsonUtility.FromJson<T>(json);
        }
    }
}
