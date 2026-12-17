import { ScrollView, StyleSheet, View } from "react-native";
import { Text } from "react-native-paper";
import { SafeAreaView } from "react-native-safe-area-context";
import { StatusBarFrame } from "@/components/status-bar-frame";
import { ScreenHeader } from "@/components/screen-header";
import { debtSeverity, debtSeverityColors } from "@/constants/status-colors";
import { allClientDebts, formatAmount } from "@/lib/mock-dashboard-data";

function getInitials(name: string) {
  return name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

export default function MesCreancesScreen() {
  const totalDebt = allClientDebts.reduce((sum, client) => sum + client.amount, 0);

  return (
    <SafeAreaView style={styles.screen} edges={["left", "right"]}>
      <StatusBarFrame />
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <ScreenHeader title="Mes créances" />

        <View style={styles.summaryRow}>
          <View style={styles.summaryCard}>
            <Text style={styles.summaryValue}>{formatAmount(totalDebt)}</Text>
            <Text style={styles.summaryLabel}>Créances totales</Text>
          </View>
          <View style={styles.summaryCard}>
            <Text style={styles.summaryValue}>{allClientDebts.length}</Text>
            <Text style={styles.summaryLabel}>Clients concernés</Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Clients</Text>
          <View style={styles.listCard}>
            {allClientDebts.map((client, index) => {
              const severity = debtSeverityColors[debtSeverity(client.daysLate)];
              return (
                <View
                  key={client.id}
                  style={[
                    styles.listRow,
                    index < allClientDebts.length - 1 && styles.listRowDivider,
                  ]}
                >
                  <View style={styles.rowAvatar}>
                    <Text style={styles.rowAvatarLabel}>{getInitials(client.name)}</Text>
                  </View>
                  <View style={styles.rowText}>
                    <Text style={styles.rowTitle}>{client.name}</Text>
                    <Text style={styles.rowSubtitle}>{client.zone}</Text>
                  </View>
                  <View style={styles.rowMeta}>
                    <Text style={styles.rowAmount}>{formatAmount(client.amount)}</Text>
                    <View style={[styles.statusChip, { backgroundColor: severity.bg }]}>
                      <Text style={[styles.statusChipLabel, { color: severity.text }]}>
                        {client.daysLate} j de retard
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
  rowAvatar: {
    alignItems: "center",
    backgroundColor: "#F2F4F7",
    borderRadius: 999,
    height: 38,
    justifyContent: "center",
    width: 38,
  },
  rowAvatarLabel: {
    color: "#475467",
    fontSize: 12.5,
    fontWeight: "700",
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
