import { MaterialCommunityIcons } from "@expo/vector-icons";
import { ScrollView, StyleSheet, View } from "react-native";
import { Text } from "react-native-paper";
import { SafeAreaView } from "react-native-safe-area-context";
import { StatusBarFrame } from "@/components/status-bar-frame";
import { ScreenHeader } from "@/components/screen-header";
import { notifications, notificationTypeIcons } from "@/lib/mock-notifications-data";

export default function NotificationsScreen() {
  return (
    <SafeAreaView style={styles.screen} edges={["left", "right"]}>
      <StatusBarFrame />
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <ScreenHeader title="Notifications" />

        <View style={styles.section}>
          <View style={styles.listCard}>
            {notifications.map((notification, index) => (
              <View
                key={notification.id}
                style={[
                  styles.listRow,
                  index < notifications.length - 1 && styles.listRowDivider,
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
              </View>
            ))}
          </View>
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
  unreadDot: {
    backgroundColor: "#0F6B64",
    borderRadius: 999,
    height: 8,
    marginTop: 6,
    width: 8,
  },
});
