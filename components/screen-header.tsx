import { MaterialCommunityIcons } from "@expo/vector-icons";
import { DrawerActions } from "expo-router/react-navigation";
import { useNavigation } from "expo-router";
import type { ReactNode } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { Text } from "react-native-paper";
import { STATUS_BAR_FRAME_COLOR } from "@/components/status-bar-frame";

/**
 * Green page header that continues the StatusBarFrame band, so the status bar
 * and the header read as one block (same look as the home hero).
 */
export function ScreenHeader({ title, right }: { title: string; right?: ReactNode }) {
  const navigation = useNavigation();

  return (
    <View style={styles.header}>
      <Pressable
        style={styles.menuButton}
        onPress={() => navigation.dispatch(DrawerActions.openDrawer())}
        hitSlop={8}
      >
        <MaterialCommunityIcons name="menu" size={22} color="#FFFFFF" />
      </Pressable>
      <Text style={styles.title} numberOfLines={1}>
        {title}
      </Text>
      {right ? <View style={styles.right}>{right}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    alignItems: "center",
    backgroundColor: STATUS_BAR_FRAME_COLOR,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
    flexDirection: "row",
    gap: 12,
    marginBottom: 20,
    paddingBottom: 22,
    paddingHorizontal: 20,
    paddingTop: 12,
  },
  menuButton: {
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.14)",
    borderColor: "rgba(255,255,255,0.22)",
    borderRadius: 14,
    borderWidth: 1,
    height: 44,
    justifyContent: "center",
    width: 44,
  },
  title: {
    color: "#FFFFFF",
    flex: 1,
    fontSize: 22,
    fontWeight: "900",
    letterSpacing: -0.3,
  },
  right: {
    flexShrink: 0,
  },
});
