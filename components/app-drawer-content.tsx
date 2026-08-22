import { StyleSheet, View } from "react-native";
import {
  DrawerContentComponentProps,
  DrawerContentScrollView,
  DrawerItemList,
} from "@react-navigation/drawer";
import { Avatar, Button, Divider, Text, useTheme } from "react-native-paper";
import { SafeAreaView } from "react-native-safe-area-context";

const currentUser = {
  name: "Jean Dupont",
  cid: "CID-004821",
  avatarUrl: undefined as string | undefined,
};

function getInitials(name: string) {
  return name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

export function AppDrawerContent(props: DrawerContentComponentProps) {
  const theme = useTheme();

  return (
    <SafeAreaView style={styles.container} edges={["top", "bottom", "left"]}>
      <DrawerContentScrollView {...props} contentContainerStyle={styles.scrollContent}>
        <View style={styles.profile}>
          {currentUser.avatarUrl ? (
            <Avatar.Image size={64} source={{ uri: currentUser.avatarUrl }} />
          ) : (
            <Avatar.Text size={64} label={getInitials(currentUser.name)} />
          )}
          <Text variant="titleMedium" style={styles.name}>
            {currentUser.name}
          </Text>
          <Text
            variant="bodySmall"
            style={[styles.cid, { color: theme.colors.onSurfaceVariant }]}
          >
            {currentUser.cid}
          </Text>
        </View>
        <Divider />
        <DrawerItemList {...props} />
      </DrawerContentScrollView>
      <Divider />
      <Button
        style={styles.logoutButton}
        contentStyle={styles.logoutButtonContent}
        icon="logout"
        mode="text"
        onPress={() => {
          // TODO: wire to auth/logout logic
        }}
      >
        Déconnexion
      </Button>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingTop: 0,
  },
  profile: {
    alignItems: "flex-start",
    paddingHorizontal: 16,
    paddingVertical: 20,
  },
  name: {
    fontWeight: "bold",
    marginTop: 12,
  },
  cid: {
    marginTop: 2,
  },
  logoutButton: {
    margin: 8,
  },
  logoutButtonContent: {
    justifyContent: "flex-start",
  },
});
