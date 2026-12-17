import { MaterialCommunityIcons } from "@expo/vector-icons";
import { DrawerActions } from "expo-router/react-navigation";
import { useNavigation } from "expo-router";
import { Pressable, StyleSheet, View } from "react-native";
import { Text } from "react-native-paper";

export function ScreenHeader({ title }: { title: string }) {
  const navigation = useNavigation();

  return (
    <View style={styles.header}>
      <Pressable
        style={styles.menuButton}
        onPress={() => navigation.dispatch(DrawerActions.openDrawer())}
      >
        <MaterialCommunityIcons name="menu" size={20} color="#344054" />
      </Pressable>
      <Text style={styles.title}>{title}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    alignItems: "center",
    flexDirection: "row",
    gap: 12,
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 16,
  },
  menuButton: {
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderColor: "#E4E7EC",
    borderRadius: 12,
    borderWidth: 1,
    height: 44,
    justifyContent: "center",
    width: 44,
  },
  title: {
    color: "#101828",
    fontSize: 18,
    fontWeight: "800",
  },
});
