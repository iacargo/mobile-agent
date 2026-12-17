import { useMemo, useState } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import { Searchbar, Text } from "react-native-paper";
import { SafeAreaView } from "react-native-safe-area-context";
import { StatusBarFrame } from "@/components/status-bar-frame";
import { ScreenHeader } from "@/components/screen-header";
import { statusColors } from "@/constants/status-colors";
import { allColis, colisStatusLabels } from "@/lib/mock-dashboard-data";

export default function TrouverColisScreen() {
  const [query, setQuery] = useState("");

  const results = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return allColis;
    return allColis.filter(
      (colis) =>
        colis.reference.toLowerCase().includes(normalized) ||
        colis.client.toLowerCase().includes(normalized)
    );
  }, [query]);

  return (
    <SafeAreaView style={styles.screen} edges={["left", "right"]}>
      <StatusBarFrame />
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <ScreenHeader title="Trouver un colis" />

        <View style={styles.section}>
          <Searchbar
            placeholder="Référence ou nom du client"
            value={query}
            onChangeText={setQuery}
            style={styles.searchbar}
            inputStyle={styles.searchbarInput}
          />
        </View>

        <View style={styles.section}>
          {results.length === 0 ? (
            <Text style={styles.emptyLabel}>Aucun colis trouvé.</Text>
          ) : (
            <View style={styles.listCard}>
              {results.map((colis, index) => {
                const colors = statusColors[colis.status];
                return (
                  <View
                    key={colis.id}
                    style={[
                      styles.listRow,
                      index < results.length - 1 && styles.listRowDivider,
                    ]}
                  >
                    <View style={styles.rowText}>
                      <Text style={styles.rowTitle}>{colis.reference}</Text>
                      <Text style={styles.rowSubtitle}>{colis.client}</Text>
                    </View>
                    <View style={styles.rowMeta}>
                      <View style={[styles.statusChip, { backgroundColor: colors.bg }]}>
                        <Text style={[styles.statusChipLabel, { color: colors.text }]}>
                          {colisStatusLabels[colis.status]}
                        </Text>
                      </View>
                      <Text style={styles.rowTime}>{colis.time}</Text>
                    </View>
                  </View>
                );
              })}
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
  rowMeta: {
    alignItems: "flex-end",
    gap: 4,
  },
  rowTime: {
    color: "#98A2B3",
    fontSize: 10.5,
  },
  statusChip: {
    borderRadius: 999,
    paddingHorizontal: 9,
    paddingVertical: 3,
  },
  statusChipLabel: {
    fontSize: 11,
    fontWeight: "700",
  },
  emptyLabel: {
    color: "#667085",
    fontSize: 13.5,
    paddingVertical: 24,
    textAlign: "center",
  },
});
