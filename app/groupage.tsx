import { useMemo, useState } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import { Searchbar, Text } from "react-native-paper";
import { SafeAreaView } from "react-native-safe-area-context";
import { StatusBarFrame } from "@/components/status-bar-frame";
import { GroupageRow } from "@/components/groupage-row";
import { ScreenHeader } from "@/components/screen-header";
import { groupages } from "@/lib/mock-groupage-data";

export default function GroupageScreen() {
  const [query, setQuery] = useState("");

  const filteredGroupages = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return groupages;
    return groupages.filter(
      (groupage) =>
        groupage.code.toLowerCase().includes(normalized) ||
        groupage.containerNumber.toLowerCase().includes(normalized)
    );
  }, [query]);

  return (
    <SafeAreaView style={styles.screen} edges={["left", "right"]}>
      <StatusBarFrame />
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <ScreenHeader title="Groupage" />

        <View style={styles.section}>
          <Searchbar
            placeholder="Rechercher un groupage ou un conteneur"
            value={query}
            onChangeText={setQuery}
            style={styles.searchbar}
            inputStyle={styles.searchbarInput}
          />
        </View>

        <View style={styles.section}>
          {filteredGroupages.length === 0 ? (
            <Text style={styles.emptyLabel}>Aucun groupage trouvé.</Text>
          ) : (
            <View style={styles.listCard}>
              {filteredGroupages.map((groupage, index) => (
                <View
                  key={groupage.id}
                  style={index < filteredGroupages.length - 1 && styles.listRowDivider}
                >
                  <GroupageRow groupage={groupage} />
                </View>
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
    paddingBottom: 16,
  },
  searchbar: {
    backgroundColor: "#FFFFFF",
    borderColor: "#E4E7EC",
    borderRadius: 12,
    borderWidth: 1,
    elevation: 0,
  },
  searchbarInput: {
    fontSize: 14,
    minHeight: 0,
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
  emptyLabel: {
    color: "#667085",
    fontSize: 13.5,
    textAlign: "center",
    paddingVertical: 24,
  },
});
