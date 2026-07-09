import type { ViewProps } from "react-native";

export type GluegunUnityViewProps = ViewProps & {
  visible?: boolean;
};

export type UnityMessage = {
  message: string;
};

export type SendUnityMessage = {
  objectName: string;
  methodName: string;
  message?: string;
};
