import { Platform, Pressable, StyleSheet, View } from "react-native";
import {
  DrawerContentComponentProps,
  DrawerContentScrollView,
  DrawerItemList,
} from "@react-navigation/drawer";
import { useRouter } from "expo-router";
import { Avatar, Divider, Icon, Text, useTheme } from "react-native-paper";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { logout } from "@/store/slices/auth-slice";

const HEADER_COLOR = "#0F6B64";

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
          styles.header,
          { backgroundColor: HEADER_COLOR, paddingTop: insets.top + 16 },
        ]}
      />
      <Pressable
        style={[
          styles.profileCard,
          {
            backgroundColor: theme.colors.surface,
            shadowColor: theme.colors.shadow,
          },
        ]}
        onPress={goToProfile}
      >
        {avatarUrl ? (
          <Avatar.Image size={56} source={{ uri: avatarUrl }} />
        ) : (
          <Avatar.Text
            size={56}
            label={getInitials(name)}
            style={{ backgroundColor: theme.colors.primaryContainer }}
            labelStyle={{ color: theme.colors.onPrimaryContainer }}
          />
        )}
        <View style={styles.profileText}>
          <Text style={styles.name}>{name}</Text>
          <Text
            variant="bodySmall"
            style={{ color: theme.colors.onSurfaceVariant }}
          >
            {cid}
          </Text>
        </View>
        <Icon source="chevron-right" size={22} color={theme.colors.onSurfaceVariant} />
      </Pressable>

      <DrawerContentScrollView
        {...props}
        contentContainerStyle={styles.scrollContent}
      >
        <DrawerItemList {...props} />
      </DrawerContentScrollView>

      <Divider />
      <Pressable
        style={[styles.logoutRow, { paddingBottom: insets.bottom + 12 }]}
        onPress={() => dispatch(logout())}
      >
        <Icon source="logout" size={22} color={theme.colors.error} />
        <Text style={[styles.logoutLabel, { color: theme.colors.error }]}>
          Déconnexion
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: "#F6F7F9",
    flex: 1,
  },
  header: {
    height: 96,
  },
  profileCard: {
    alignItems: "center",
    borderRadius: 20,
    elevation: 4,
    flexDirection: "row",
    marginHorizontal: 16,
    marginTop: -40,
    padding: 16,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: Platform.OS === "ios" ? 0.15 : 0,
    shadowRadius: 8,
  },
  profileText: {
    flex: 1,
    marginLeft: 12,
  },
  name: {
    color: "#101828",
    fontSize: 16,
    fontWeight: "bold",
  },
  scrollContent: {
    paddingTop: 16,
  },
  logoutRow: {
    alignItems: "center",
    flexDirection: "row",
    gap: 12,
    paddingHorizontal: 24,
    paddingTop: 16,
  },
  logoutLabel: {
    fontSize: 15,
    fontWeight: "600",
  },
});
