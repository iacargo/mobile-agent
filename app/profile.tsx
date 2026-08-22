import { StyleSheet, View } from "react-native";
import { Avatar, Text } from "react-native-paper";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAppSelector } from "@/store/hooks";

function getInitials(name: string) {
  return name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

export default function ProfileScreen() {
  const { name, cid, avatarUrl } = useAppSelector((state) => state.auth);

  return (
    <SafeAreaView style={styles.container} edges={["bottom", "left", "right"]}>
      <View style={styles.content}>
        {avatarUrl ? (
          <Avatar.Image size={96} source={{ uri: avatarUrl }} />
        ) : (
          <Avatar.Text size={96} label={getInitials(name)} />
        )}
        <Text variant="titleLarge" style={styles.name}>
          {name}
        </Text>
        <Text variant="bodyMedium">{cid}</Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    alignItems: "center",
    flex: 1,
    justifyContent: "center",
  },
  name: {
    fontWeight: "bold",
    marginBottom: 4,
    marginTop: 16,
  },
});
