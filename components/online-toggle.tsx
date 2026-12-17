import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Pressable, StyleSheet } from "react-native";
import { Text } from "react-native-paper";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { setOnline } from "@/store/slices/unloading-slice";

/** Connectivity pill; tapping it simulates going offline/online until a real network layer exists. */
export function OnlineToggle() {
  const dispatch = useAppDispatch();
  const online = useAppSelector((state) => state.unloading.online);

  return (
    <Pressable
      style={[styles.pill, !online && styles.pillOffline]}
      onPress={() => dispatch(setOnline(!online))}
      hitSlop={6}
    >
      <MaterialCommunityIcons name={online ? "wifi" : "wifi-off"} size={15} color={online ? "#0F6B64" : "#B42318"} />
      <Text style={[styles.label, !online && styles.labelOffline]}>{online ? "En ligne" : "Hors ligne"}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pill: {
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 999,
    flexDirection: "row",
    gap: 5,
    paddingHorizontal: 11,
    paddingVertical: 8,
  },
  pillOffline: {
    backgroundColor: "#FEF3F2",
  },
  label: {
    color: "#0F6B64",
    fontSize: 12,
    fontWeight: "800",
  },
  labelOffline: {
    color: "#B42318",
  },
});
