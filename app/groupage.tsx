import { ScrollView, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { GroupageRow } from "@/components/groupage-row";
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
                style={index < groupages.length - 1 && styles.listRowDivider}
              >
                <GroupageRow groupage={groupage} />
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
  listRowDivider: {
    borderBottomColor: "#EEF0F3",
    borderBottomWidth: 1,
  },
});
