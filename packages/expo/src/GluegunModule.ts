import { NativeModule, requireNativeModule } from "expo";

import type { SendUnityMessage, UnityMessage } from "./Gluegun.types";

declare class GluegunModule extends NativeModule<{
  unityMessage: (event: UnityMessage) => void;
}> {
  sendUnityMessage(message: SendUnityMessage): Promise<void>;
}

const module = requireNativeModule<GluegunModule>("Gluegun");

export const sendUnityMessage = (message: SendUnityMessage) =>
  module.sendUnityMessage({ ...message, message: message.message ?? "" });

export const addUnityMessageListener = (listener: (event: UnityMessage) => void) =>
  module.addListener("unityMessage", listener);

export default module;
