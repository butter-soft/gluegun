import { requireNativeView } from "expo";
import type { PropsWithChildren } from "react";
import { StyleSheet, View } from "react-native";

import type { GluegunUnityViewProps } from "./Gluegun.types";

const NativeView: React.ComponentType<GluegunUnityViewProps> = requireNativeView("Gluegun");

const GluegunUnityView = ({ children, visible = true }: PropsWithChildren<GluegunUnityViewProps>) => (
  <View
    pointerEvents={visible ? "auto" : "none"}
    style={[StyleSheet.absoluteFill, !visible && styles.hidden]}
  >
    <NativeView style={StyleSheet.absoluteFill} />
    {children}
  </View>
);

const styles = StyleSheet.create({
  hidden: {
    opacity: 0,
  },
});

export default GluegunUnityView;
