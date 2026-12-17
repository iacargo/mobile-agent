import { MaterialCommunityIcons } from "@expo/vector-icons";
import { type Href, useRouter } from "expo-router";
import { Pressable, ScrollView, StyleSheet, View } from "react-native";
import { Text } from "react-native-paper";
import { SafeAreaView } from "react-native-safe-area-context";
import { StatusBarFrame } from "@/components/status-bar-frame";
import { ScreenHeader } from "@/components/screen-header";
import { EmptyState } from "@/components/ui";
import { Notification, notificationTypeIcons } from "@/lib/mock-notifications-data";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { markAllRead, markRead } from "@/store/slices/notifications-slice";

export default function NotificationsScreen() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  // The agent's own notifications (scoped by the API once connected).
  const notifications = useAppSelector((state) => state.notifications.items);
  const unreadCount = notifications.filter((item) => !item.read).length;

  const open = (notification: Notification) => {
    dispatch(markRead(notification.id));
    // TODO: drop the cast once /suivi-lome and /dechargement exist (ICMA-35, ICMA-20).
    if (notification.href) router.push(notification.href as Href);
  };

  return (
    <SafeAreaView style={styles.screen} edges={["left", "right"]}>
      <StatusBarFrame />
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <ScreenHeader
          title="Notifications"
          subtitle={unreadCount > 0 ? `${unreadCount} non lue${unreadCount > 1 ? "s" : ""}` : "Tout est lu"}
          right={
            unreadCount > 0 ? (
              <Pressable style={styles.readAllButton} onPress={() => dispatch(markAllRead())}>
                <MaterialCommunityIcons name="check-all" size={16} color="#0F6B64" />
                <Text style={styles.readAllLabel}>Tout lire</Text>
              </Pressable>
            ) : undefined
          }
        />

        <View style={styles.section}>
          {notifications.length === 0 ? (
            <EmptyState icon="bell-off-outline" label="Aucune notification." />
          ) : (
            <View style={styles.listCard}>
              {notifications.map((notification, index) => (
                <Pressable
                  key={notification.id}
                  onPress={() => open(notification)}
                  style={({ pressed }) => [
                    styles.listRow,
                    index < notifications.length - 1 && styles.listRowDivider,
                    !notification.read && styles.unreadRow,
                    pressed && styles.pressedRow,
                  ]}
                >
                  <View style={styles.rowIcon}>
                    <MaterialCommunityIcons
                      name={notificationTypeIcons[notification.type] as never}
                      size={18}
                      color="#0F6B64"
                    />
                  </View>
                  <View style={styles.rowText}>
                    <Text style={styles.rowTitle}>{notification.title}</Text>
                    <Text style={styles.rowDescription}>{notification.description}</Text>
                    <Text style={styles.rowTime}>{notification.time}</Text>
                  </View>
                  {!notification.read && <View style={styles.unreadDot} />}
                  {notification.href ? (
                    <MaterialCommunityIcons name="chevron-right" size={18} color="#98A2B3" />
                  ) : null}
                </Pressable>
              ))}
            </View>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    backgroundColor: "#F6F7F9",
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 24,
  },
  section: {
    paddingHorizontal: 20,
  },
  listCard: {
    backgroundColor: "#FFFFFF",
    borderColor: "#E4E7EC",
    borderRadius: 16,
    borderWidth: 1,
    overflow: "hidden",
  },
  listRow: {
    alignItems: "flex-start",
    flexDirection: "row",
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 13,
  },
  listRowDivider: {
    borderBottomColor: "#EEF0F3",
    borderBottomWidth: 1,
  },
  rowIcon: {
    alignItems: "center",
    backgroundColor: "#E6F4F2",
    borderRadius: 10,
    height: 38,
    justifyContent: "center",
    width: 38,
  },
  rowText: {
    flex: 1,
  },
  rowTitle: {
    color: "#101828",
    fontSize: 13.5,
    fontWeight: "700",
  },
  rowDescription: {
    color: "#667085",
    fontSize: 12.5,
    marginTop: 2,
  },
  rowTime: {
    color: "#98A2B3",
    fontSize: 11,
    marginTop: 4,
  },
  unreadRow: {
    backgroundColor: "#F6FBFA",
  },
  pressedRow: {
    backgroundColor: "#F2F4F7",
  },
  readAllButton: {
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 999,
    flexDirection: "row",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 9,
  },
  readAllLabel: {
    color: "#0F6B64",
    fontSize: 12.5,
    fontWeight: "700",
  },
  unreadDot: {
    backgroundColor: "#0F6B64",
    borderRadius: 999,
    height: 8,
    marginTop: 6,
    width: 8,
  },
});
