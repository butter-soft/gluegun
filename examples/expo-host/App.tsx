import { useEffect, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { StatusBar } from "expo-status-bar";
import {
  GluegunUnityView,
  addUnityMessageListener,
  decodeGluegunMessage,
  encodeGluegunMessage,
  sendUnityMessage,
} from "@bvtter/gluegun";

export default function App() {
  const [message, setMessage] = useState("No Unity message yet");

  const sendMessageToUnity = () => {
    void sendUnityMessage({
      objectName: "GluegunMessageReceiver",
      methodName: "ReceiveMessage",
      message: encodeGluegunMessage({
        id: "host-ping-1",
        type: "host.ping",
        payload: {
          message: "hello from expo-host",
        },
        timestamp: Date.now(),
      }),
    });
  };

  useEffect(() => {
    const subscription = addUnityMessageListener((event) => {
      const unityMessage = decodeGluegunMessage<{ message: string }>(event.message);
      setMessage(`${unityMessage.type}: ${unityMessage.payload?.message ?? ""}`);
    });

    return () => subscription.remove();
  }, []);

  return (
    <View style={styles.container}>
      <GluegunUnityView />
      <View style={styles.overlay}>
        <Pressable style={styles.button} onPress={sendMessageToUnity}>
          <Text style={styles.buttonText}>Send Message To Unity</Text>
        </Pressable>
        <Text style={styles.title}>Gluegun Expo Host</Text>
        <Text style={styles.message}>{message}</Text>
      </View>
      <StatusBar style="light" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000",
  },
  overlay: {
    position: "absolute",
    left: 16,
    right: 16,
    bottom: 48,
    padding: 16,
    borderRadius: 16,
    backgroundColor: "rgba(0, 0, 0, 0.65)",
  },
  button: {
    alignSelf: "flex-start",
    marginBottom: 14,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 999,
    backgroundColor: "#fff",
  },
  buttonText: {
    color: "#000",
    fontSize: 14,
    fontWeight: "700",
  },
  title: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "700",
  },
  message: {
    marginTop: 8,
    color: "#fff",
  },
});
