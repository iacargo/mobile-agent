import { StatusBar } from "expo-status-bar";
import { StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export const STATUS_BAR_FRAME_COLOR = "#0F6B64";

/** Fixed band behind the system status bar so scrolling content never slides under it. */
export function StatusBarFrame() {
  const insets = useSafeAreaInsets();

  return (
    <>
      <StatusBar style="light" />
      <View style={[styles.frame, { height: insets.top }]} />
    </>
  );
}

const styles = StyleSheet.create({
  frame: {
    backgroundColor: STATUS_BAR_FRAME_COLOR,
  },
});
