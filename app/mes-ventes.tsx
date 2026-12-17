import { ScrollView, StyleSheet, View } from "react-native";
import { Text } from "react-native-paper";
import { SafeAreaView } from "react-native-safe-area-context";
import { StatusBarFrame } from "@/components/status-bar-frame";
import { ScreenHeader } from "@/components/screen-header";
import { saleStatusColors } from "@/constants/status-colors";
import { formatAmount } from "@/lib/mock-dashboard-data";
import { saleStatusLabels, sales } from "@/lib/mock-sales-data";

export default function MesVentesScreen() {
  const totalAmount = sales.reduce((sum, sale) => sum + sale.amount, 0);

  return (
    <SafeAreaView style={styles.screen} edges={["left", "right"]}>
      <StatusBarFrame />
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <ScreenHeader title="Mes ventes" />

        <View style={styles.summaryRow}>
          <View style={styles.summaryCard}>
            <Text style={styles.summaryValue}>{formatAmount(totalAmount)}</Text>
            <Text style={styles.summaryLabel}>Ventes du mois</Text>
          </View>
          <View style={styles.summaryCard}>
            <Text style={styles.summaryValue}>{sales.length}</Text>
            <Text style={styles.summaryLabel}>Nombre de ventes</Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Historique</Text>
          <View style={styles.listCard}>
            {sales.map((sale, index) => {
              const colors = saleStatusColors[sale.status];
              return (
                <View
                  key={sale.id}
                  style={[styles.listRow, index < sales.length - 1 && styles.listRowDivider]}
                >
                  <View style={styles.rowText}>
                    <Text style={styles.rowTitle}>{sale.client}</Text>
                    <Text style={styles.rowSubtitle}>{sale.date}</Text>
                  </View>
                  <View style={styles.rowMeta}>
                    <Text style={styles.rowAmount}>{formatAmount(sale.amount)}</Text>
                    <View style={[styles.statusChip, { backgroundColor: colors.bg }]}>
                      <Text style={[styles.statusChipLabel, { color: colors.text }]}>
                        {saleStatusLabels[sale.status]}
                      </Text>
                    </View>
                  </View>
                </View>
              );
            })}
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
  summaryRow: {
    flexDirection: "row",
    gap: 12,
    paddingHorizontal: 20,
  },
  summaryCard: {
    backgroundColor: "#FFFFFF",
    borderColor: "#E4E7EC",
    borderRadius: 16,
    borderWidth: 1,
    flex: 1,
    padding: 16,
  },
  summaryValue: {
    color: "#101828",
    fontSize: 20,
    fontWeight: "800",
  },
  summaryLabel: {
    color: "#667085",
    fontSize: 12.5,
    marginTop: 4,
  },
  section: {
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  sectionTitle: {
    color: "#101828",
    fontSize: 16,
    fontWeight: "800",
    marginBottom: 10,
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
  rowAmount: {
    color: "#101828",
    fontSize: 13.5,
    fontWeight: "700",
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
});
