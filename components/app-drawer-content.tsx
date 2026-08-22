import { Pressable, StyleSheet, View } from "react-native";
import {
  DrawerContentComponentProps,
  DrawerContentScrollView,
  DrawerItemList,
} from "@react-navigation/drawer";
import { useRouter } from "expo-router";
import { Avatar, Button, Text, useTheme } from "react-native-paper";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { logout } from "@/store/slices/auth-slice";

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
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { name, cid, avatarUrl } = useAppSelector((state) => state.auth);

  const goToProfile = () => {
    router.push("/profile");
    props.navigation.closeDrawer();
  };

  return (
    <View style={styles.container}>
      <View
        style={[
          styles.banner,
          { backgroundColor: theme.colors.primary, paddingTop: insets.top + 16 },
        ]}
      >
        <Pressable style={styles.profileRow} onPress={goToProfile}>
          {avatarUrl ? (
            <Avatar.Image size={48} source={{ uri: avatarUrl }} />
          ) : (
            <Avatar.Text size={48} label={getInitials(name)} />
          )}
          <View style={styles.profileText}>
            <Text
              variant="titleMedium"
              style={[styles.name, { color: theme.colors.onPrimary }]}
            >
              {name}
            </Text>
            <Text
              variant="bodySmall"
              style={{ color: theme.colors.onPrimary, opacity: 0.8 }}
            >
              {cid}
            </Text>
          </View>
          <Text
            variant="titleLarge"
            style={{ color: theme.colors.onPrimary }}
          >
            {">"}
          </Text>
        </Pressable>
      </View>
      <DrawerContentScrollView {...props}>
        <DrawerItemList {...props} />
      </DrawerContentScrollView>
      <View
        style={[styles.footer, { paddingBottom: insets.bottom + 8 }]}
      >
        <Button
          icon="logout"
          mode="text"
          textColor={theme.colors.error}
          contentStyle={styles.logoutButtonContent}
          onPress={() => dispatch(logout())}
        >
          Déconnexion
        </Button>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  banner: {
    paddingBottom: 16,
    paddingHorizontal: 16,
  },
  profileRow: {
    alignItems: "center",
    flexDirection: "row",
  },
  profileText: {
    flex: 1,
    marginLeft: 12,
  },
  name: {
    fontWeight: "bold",
  },
  footer: {
    paddingHorizontal: 8,
    paddingTop: 8,
  },
  logoutButtonContent: {
    justifyContent: "flex-start",
  },
});
