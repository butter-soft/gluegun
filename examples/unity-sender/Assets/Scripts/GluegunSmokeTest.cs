using Buttersoft.Gluegun;
using Buttersoft.Gluegun.Sample;
using UnityEngine;

public sealed class GluegunSmokeTest : MonoBehaviour
{
    private void Awake()
    {
        Gluegun.SetJsonSerializer(new JsonUtilityGluegunSerializer());
    }

    private void Start()
    {
        Gluegun.Send(new GluegunMessage<UnityReadyPayload>
        {
            type = "unity.ready",
            payload = new UnityReadyPayload
            {
                message = "hello from unity-sender"
            }
        });
    }

    public void OnExpoMessage(string rawJson)
    {
        Debug.Log($"[Gluegun] Expo -> Unity: {rawJson}");

        var message = Gluegun.Parse<HostPingPayload>(rawJson);

        Gluegun.Send(new GluegunMessage<UnityPongPayload>
        {
            type = "unity.pong",
            replyTo = message.id,
            payload = new UnityPongPayload
            {
                message = message.payload.message
            }
        });
    }
}
