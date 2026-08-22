import { MaterialCommunityIcons } from "@expo/vector-icons";
import { ScrollView, StyleSheet, View } from "react-native";
import { Text } from "react-native-paper";
import { SafeAreaView } from "react-native-safe-area-context";
import { ScreenHeader } from "@/components/screen-header";
import { groupages } from "@/lib/mock-groupage-data";

export default function GroupageScreen() {
  return (
    <SafeAreaView style={styles.screen} edges={["top", "left", "right"]}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <ScreenHeader title="Groupage" />

        <View style={styles.section}>
          <View style={styles.listCard}>
            {groupages.map((groupage, index) => (
              <View
                key={groupage.id}
                style={[
                  styles.listRow,
                  index < groupages.length - 1 && styles.listRowDivider,
                ]}
              >
                <View style={styles.rowIcon}>
                  <MaterialCommunityIcons
                    name="truck-cargo-container"
                    size={20}
                    color="#0F6B64"
                  />
                </View>
                <View style={styles.rowText}>
                  <Text style={styles.rowTitle}>{groupage.code}</Text>
                  <Text style={styles.rowSubtitle}>{groupage.containerNumber}</Text>
                </View>
                <View style={styles.daysBadge}>
                  <Text style={styles.daysBadgeLabel}>{groupage.daysUntilArrival} j</Text>
                </View>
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
    alignItems: "center",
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
  rowSubtitle: {
    color: "#667085",
    fontSize: 12.5,
    marginTop: 1,
  },
  daysBadge: {
    backgroundColor: "#FEF3F2",
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  daysBadgeLabel: {
    color: "#B42318",
    fontSize: 12.5,
    fontWeight: "700",
  },
});
