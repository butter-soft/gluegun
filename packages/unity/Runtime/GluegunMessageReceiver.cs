using System;
using UnityEngine;
using UnityEngine.Events;

namespace Buttersoft.Gluegun
{
    public sealed class GluegunMessageReceiver : MonoBehaviour
    {
        public event Action<string> MessageReceived;

        [SerializeField] private UnityEvent<string> onMessageReceived = new();

        public void ReceiveMessage(string message)
        {
            MessageReceived?.Invoke(message);
            onMessageReceived.Invoke(message);
        }
    }
}
