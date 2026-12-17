import { MaterialCommunityIcons } from "@expo/vector-icons";
import { DrawerActions } from "expo-router/react-navigation";
import { useNavigation } from "expo-router";
import { Pressable, ScrollView, StyleSheet, View } from "react-native";
import { Text } from "react-native-paper";
import { SafeAreaView } from "react-native-safe-area-context";
import { debtSeverity, debtSeverityColors, statusColors } from "@/constants/status-colors";
import {
  clientsToFollowUp,
  colisStatusLabels,
  formatAmount,
  recentColis,
} from "@/lib/mock-dashboard-data";
import { useAppSelector } from "@/store/hooks";

const kpis = [
  {
    key: "en-cours",
    label: "Colis en cours",
    value: "128",
    icon: "truck-outline" as const,
    iconColor: "#0F6B64",
    iconBg: "#E6F4F2",
    trend: "+12%",
    trendColor: "#067647",
    trendBg: "#ECFDF3",
    trendIcon: "trending-up" as const,
  },
  {
    key: "livres",
    label: "Livrés aujourd'hui",
    value: "34",
    icon: "check-circle-outline" as const,
    iconColor: "#17B26A",
    iconBg: "#ECFDF3",
    trend: "+8%",
    trendColor: "#067647",
    trendBg: "#ECFDF3",
    trendIcon: "trending-up" as const,
  },
  {
    key: "clients-retard",
    label: "Clients en retard",
    value: "17",
    icon: "alert-circle-outline" as const,
    iconColor: "#F04438",
    iconBg: "#FEF3F2",
    trend: "-3%",
    trendColor: "#067647",
    trendBg: "#ECFDF3",
    trendIcon: "trending-down" as const,
  },
  {
    key: "dette",
    label: "Dette impayée",
    value: "4,25M FCFA",
    icon: "wallet-outline" as const,
    iconColor: "#B54708",
    iconBg: "#FFF6E5",
    trend: "+5%",
    trendColor: "#B42318",
    trendBg: "#FEF3F2",
    trendIcon: "trending-up" as const,
  },
];

function getInitials(name: string) {
  return name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

export default function DashboardScreen() {
  const navigation = useNavigation();
  const { name } = useAppSelector((state) => state.auth);

  return (
    <SafeAreaView style={styles.screen} edges={["top", "left", "right"]}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <Pressable
              style={styles.menuButton}
              onPress={() => navigation.dispatch(DrawerActions.openDrawer())}
            >
              <MaterialCommunityIcons name="menu" size={20} color="#344054" />
            </Pressable>
            <View style={styles.greetingBlock}>
              <Text style={styles.greeting} numberOfLines={1}>
                Bonjour, {name.split(" ")[0]}
              </Text>
              <Text style={styles.subGreeting} numberOfLines={1}>
                Commercial · Zone Nord
              </Text>
            </View>
          </View>
          <View style={styles.avatar}>
            <Text style={styles.avatarLabel}>{getInitials(name)}</Text>
          </View>
        </View>

        <View style={styles.kpiGrid}>
          {kpis.map((kpi) => (
            <View key={kpi.key} style={styles.kpiCard}>
              <View style={[styles.kpiIcon, { backgroundColor: kpi.iconBg }]}>
                <MaterialCommunityIcons name={kpi.icon} size={18} color={kpi.iconColor} />
              </View>
              <Text style={styles.kpiValue}>{kpi.value}</Text>
              <Text style={styles.kpiLabel}>{kpi.label}</Text>
              <View style={[styles.trendPill, { backgroundColor: kpi.trendBg }]}>
                <MaterialCommunityIcons name={kpi.trendIcon} size={12} color={kpi.trendColor} />
                <Text style={[styles.trendLabel, { color: kpi.trendColor }]}>{kpi.trend}</Text>
              </View>
            </View>
          ))}
        </View>

        <View style={styles.actionsRow}>
          <View style={[styles.actionButton, styles.actionButtonPrimary]}>
            <MaterialCommunityIcons name="plus" size={16} color="#FFFFFF" />
            <Text style={styles.actionLabelPrimary}>Ajouter un colis</Text>
          </View>
          <View style={[styles.actionButton, styles.actionButtonSecondary]}>
            <MaterialCommunityIcons name="plus" size={16} color="#0F6B64" />
            <Text style={styles.actionLabelSecondary}>Enregistrer paiement</Text>
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Colis récents</Text>
            <View style={styles.seeAll}>
              <Text style={styles.seeAllLabel}>Voir tout</Text>
              <MaterialCommunityIcons name="chevron-right" size={14} color="#0F6B64" />
            </View>
          </View>
          <View style={styles.listCard}>
            {recentColis.map((colis, index) => {
              const colors = statusColors[colis.status];
              return (
                <View
                  key={colis.id}
                  style={[
                    styles.listRow,
                    index < recentColis.length - 1 && styles.listRowDivider,
                  ]}
                >
                  <View style={styles.rowIcon}>
                    <MaterialCommunityIcons
                      name="package-variant-closed"
                      size={18}
                      color="#475467"
                    />
                  </View>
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
        </View>

        <View style={[styles.section, styles.sectionLast]}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Clients à relancer</Text>
            <View style={styles.seeAll}>
              <Text style={styles.seeAllLabel}>Voir tout</Text>
              <MaterialCommunityIcons name="chevron-right" size={14} color="#0F6B64" />
            </View>
          </View>
          <View style={styles.listCard}>
            {clientsToFollowUp.map((client, index) => {
              const severity = debtSeverityColors[debtSeverity(client.daysLate)];
              return (
                <View
                  key={client.id}
                  style={[
                    styles.listRow,
                    index < clientsToFollowUp.length - 1 && styles.listRowDivider,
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
  header: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 16,
  },
  headerLeft: {
    alignItems: "center",
    flex: 1,
    flexDirection: "row",
    gap: 12,
    marginRight: 12,
  },
  menuButton: {
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderColor: "#E4E7EC",
    borderRadius: 12,
    borderWidth: 1,
    flexShrink: 0,
    height: 44,
    justifyContent: "center",
    width: 44,
  },
  greetingBlock: {
    flexShrink: 1,
  },
  greeting: {
    color: "#101828",
    fontSize: 18,
    fontWeight: "800",
  },
  subGreeting: {
    color: "#667085",
    fontSize: 13,
    marginTop: 2,
  },
  avatar: {
    alignItems: "center",
    backgroundColor: "#0F6B64",
    borderRadius: 999,
    flexShrink: 0,
    height: 44,
    justifyContent: "center",
    width: 44,
  },
  avatarLabel: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "700",
  },
  kpiGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    paddingHorizontal: 20,
  },
  kpiCard: {
    backgroundColor: "#FFFFFF",
    borderColor: "#E4E7EC",
    borderRadius: 16,
    borderWidth: 1,
    flexBasis: "47%",
    flexGrow: 1,
    padding: 14,
  },
  kpiIcon: {
    alignItems: "center",
    borderRadius: 10,
    height: 34,
    justifyContent: "center",
    width: 34,
  },
  kpiValue: {
    color: "#101828",
    fontSize: 22,
    fontWeight: "800",
    marginTop: 10,
  },
  kpiLabel: {
    color: "#667085",
    fontSize: 12.5,
    marginTop: 2,
  },
  trendPill: {
    alignItems: "center",
    alignSelf: "flex-start",
    borderRadius: 999,
    flexDirection: "row",
    gap: 3,
    marginTop: 8,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  trendLabel: {
    fontSize: 11.5,
    fontWeight: "700",
  },
  actionsRow: {
    flexDirection: "row",
    gap: 10,
    paddingHorizontal: 20,
    paddingTop: 18,
  },
  actionButton: {
    alignItems: "center",
    borderRadius: 12,
    flex: 1,
    flexDirection: "row",
    gap: 6,
    justifyContent: "center",
    paddingVertical: 13,
  },
  actionButtonPrimary: {
    backgroundColor: "#0F6B64",
  },
  actionButtonSecondary: {
    backgroundColor: "#FFFFFF",
    borderColor: "#0F6B64",
    borderWidth: 1.5,
  },
  actionLabelPrimary: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "700",
  },
  actionLabelSecondary: {
    color: "#0F6B64",
    fontSize: 13,
    fontWeight: "700",
  },
  section: {
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  sectionLast: {
    paddingBottom: 4,
  },
  sectionHeader: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  sectionTitle: {
    color: "#101828",
    fontSize: 16,
    fontWeight: "800",
  },
  seeAll: {
    alignItems: "center",
    flexDirection: "row",
    gap: 2,
  },
  seeAllLabel: {
    color: "#0F6B64",
    fontSize: 12.5,
    fontWeight: "700",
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
    backgroundColor: "#F2F4F7",
    borderRadius: 10,
    height: 38,
    justifyContent: "center",
    width: 38,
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
  rowTime: {
    color: "#98A2B3",
    fontSize: 10.5,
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
