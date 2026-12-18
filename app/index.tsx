import { MaterialCommunityIcons } from "@expo/vector-icons";
import { DrawerActions } from "expo-router/react-navigation";
import { useNavigation, useRouter } from "expo-router";
import type { ReactNode } from "react";
import { Pressable, ScrollView, StyleSheet, View, type StyleProp, type ViewStyle } from "react-native";
import { Text } from "react-native-paper";
import Animated, {
  FadeIn,
  FadeInDown,
  FadeInUp,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { StatusBarFrame } from "@/components/status-bar-frame";
import { formatDate } from "@/lib/format";
import { transitGroupages, transitStateColors, transitStateLabel } from "@/lib/container-tracking";
import { findSite } from "@/lib/mock-sites-data";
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

function formatToday() {
  const label = new Date().toLocaleDateString("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
  return label.charAt(0).toUpperCase() + label.slice(1);
}

function getGreeting() {
  const hour = new Date().getHours();
  return hour < 18 ? "Bonjour" : "Bonsoir";
}

function ScalePressable({
  children,
  style,
  onPress,
}: {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  onPress?: () => void;
}) {
  const scale = useSharedValue(1);
  const animatedStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.get() }] }));

  return (
    <Pressable
      onPress={onPress}
      onPressIn={() => scale.set(withSpring(0.96, { damping: 15, stiffness: 300 }))}
      onPressOut={() => scale.set(withSpring(1, { damping: 12, stiffness: 250 }))}
      style={{ flex: 1 }}
    >
      <Animated.View style={[style, animatedStyle]}>{children}</Animated.View>
    </Pressable>
  );
}

export default function DashboardScreen() {
  const navigation = useNavigation();
  const router = useRouter();
  const { name, siteId } = useAppSelector((state) => state.auth);
  const site = findSite(siteId);
  // Groupages of the agent's site waiting at their port, or being prepared for dispatch (ICMA-34, ICMA-42).
  const portWaiting = transitGroupages(siteId).filter((item) => item.state !== "expedie");

  return (
    <View style={styles.screen}>
      <StatusBarFrame />
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={[styles.hero, { paddingTop: 12 }]}>
          <Animated.View entering={FadeIn.duration(900)} style={[styles.heroBlob, styles.heroBlobLarge]} />
          <Animated.View entering={FadeIn.delay(200).duration(900)} style={[styles.heroBlob, styles.heroBlobSmall]} />

          <Animated.View entering={FadeInDown.duration(450)} style={styles.heroTopBar}>
            <Pressable
              style={styles.menuButton}
              onPress={() => navigation.dispatch(DrawerActions.openDrawer())}
              hitSlop={8}
            >
              <MaterialCommunityIcons name="menu" size={22} color="#FFFFFF" />
            </Pressable>
            <View style={styles.datePill}>
              <MaterialCommunityIcons name="calendar-blank-outline" size={13} color="#D1F0EC" />
              <Text style={styles.dateLabel}>{formatToday()}</Text>
            </View>
          </Animated.View>

          <Animated.Text
            entering={FadeInDown.delay(120).duration(500)}
            style={styles.greeting}
          >
            {getGreeting()} 👋
          </Animated.Text>
          <Animated.Text
            entering={FadeInDown.delay(220).duration(550).springify().damping(16)}
            style={styles.heroName}
            numberOfLines={2}
          >
            {name}
          </Animated.Text>
          <Animated.View entering={FadeInDown.delay(320).duration(500)} style={styles.roleRow}>
            <View style={styles.roleBadge}>
              <MaterialCommunityIcons name="briefcase-outline" size={13} color="#0F6B64" />
              <Text style={styles.roleBadgeLabel}>Commercial</Text>
            </View>
            <View style={styles.zoneRow}>
              <MaterialCommunityIcons name="map-marker-outline" size={14} color="#D1F0EC" />
              <Text style={styles.zoneLabel}>Zone Nord</Text>
            </View>
          </Animated.View>
        </View>

        <View style={styles.kpiGrid}>
          {kpis.map((kpi, index) => (
            <Animated.View
              key={kpi.key}
              entering={FadeInUp.delay(380 + index * 90).duration(500).springify().damping(18)}
              style={styles.kpiCard}
            >
              <View style={styles.kpiCardTop}>
                <View style={[styles.kpiIcon, { backgroundColor: kpi.iconBg }]}>
                  <MaterialCommunityIcons name={kpi.icon} size={18} color={kpi.iconColor} />
                </View>
                <View style={[styles.trendPill, { backgroundColor: kpi.trendBg }]}>
                  <MaterialCommunityIcons name={kpi.trendIcon} size={12} color={kpi.trendColor} />
                  <Text style={[styles.trendLabel, { color: kpi.trendColor }]}>{kpi.trend}</Text>
                </View>
              </View>
              <Text style={styles.kpiValue} numberOfLines={1} adjustsFontSizeToFit>
                {kpi.value}
              </Text>
              <Text style={styles.kpiLabel}>{kpi.label}</Text>
            </Animated.View>
          ))}
        </View>

        <Animated.View entering={FadeInUp.delay(760).duration(450)} style={styles.actionsRow}>
          <ScalePressable style={[styles.actionButton, styles.actionButtonPrimary]}>
            <MaterialCommunityIcons name="package-variant-plus" size={18} color="#FFFFFF" />
            <Text style={styles.actionLabelPrimary}>Ajouter un colis</Text>
          </ScalePressable>
          <ScalePressable style={[styles.actionButton, styles.actionButtonSecondary]}>
            <MaterialCommunityIcons name="cash-plus" size={18} color="#0F6B64" />
            <Text style={styles.actionLabelSecondary}>Enregistrer paiement</Text>
          </ScalePressable>
        </Animated.View>

        <Animated.View entering={FadeInUp.delay(820).duration(500)} style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Au port · vers {site.name}</Text>
            <Pressable style={styles.seeAll} onPress={() => router.push("/suivi-conteneurs")} hitSlop={8}>
              <Text style={styles.seeAllLabel}>Voir tout</Text>
              <MaterialCommunityIcons name="chevron-right" size={14} color="#0F6B64" />
            </Pressable>
          </View>
          <View style={styles.listCard}>
            {portWaiting.length === 0 ? (
              <View style={styles.listRow}>
                <Text style={styles.rowSubtitle}>Aucun groupage en attente au port.</Text>
              </View>
            ) : (
              portWaiting.map((item, index) => {
                const colors = transitStateColors[item.state];
                return (
                  <Pressable
                    key={item.groupage.id}
                    style={[styles.listRow, index < portWaiting.length - 1 && styles.listRowDivider]}
                    onPress={() =>
                      router.push({ pathname: "/suivi-conteneurs", params: { groupage: item.groupage.id } })
                    }
                  >
                    <View style={styles.rowIcon}>
                      <MaterialCommunityIcons name="ferry" size={18} color="#475467" />
                    </View>
                    <View style={styles.rowText}>
                      <Text style={styles.rowTitle}>{item.groupage.code}</Text>
                      <Text style={styles.rowSubtitle}>
                        {item.port.name} · arrivé le {formatDate(item.arrivedAt)} · {item.days} j d&apos;attente
                      </Text>
                    </View>
                    <View style={styles.rowMeta}>
                      <View style={[styles.statusChip, { backgroundColor: colors.bg }]}>
                        <Text style={[styles.statusChipLabel, { color: colors.text }]}>
                          {transitStateLabel(item.state, item.site)}
                        </Text>
                      </View>
                    </View>
                  </Pressable>
                );
              })
            )}
          </View>
        </Animated.View>

        <Animated.View entering={FadeInUp.delay(860).duration(500)} style={styles.section}>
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
        </Animated.View>

        <Animated.View
          entering={FadeInUp.delay(960).duration(500)}
          style={[styles.section, styles.sectionLast]}
        >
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
        </Animated.View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    backgroundColor: "#F6F7F9",
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 32,
  },
  hero: {
    backgroundColor: "#0F6B64",
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
    overflow: "hidden",
    paddingBottom: 64,
    paddingHorizontal: 20,
  },
  heroBlob: {
    borderRadius: 999,
    position: "absolute",
  },
  heroBlobLarge: {
    backgroundColor: "rgba(255,255,255,0.07)",
    height: 220,
    right: -70,
    top: -60,
    width: 220,
  },
  heroBlobSmall: {
    bottom: -40,
    backgroundColor: "rgba(255,255,255,0.06)",
    height: 140,
    left: -50,
    width: 140,
  },
  heroTopBar: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 22,
  },
  menuButton: {
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.14)",
    borderColor: "rgba(255,255,255,0.22)",
    borderRadius: 14,
    borderWidth: 1,
    height: 44,
    justifyContent: "center",
    width: 44,
  },
  datePill: {
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.12)",
    borderRadius: 999,
    flexDirection: "row",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  dateLabel: {
    color: "#E6F4F2",
    fontSize: 12,
    fontWeight: "600",
  },
  greeting: {
    color: "#B7E3DD",
    fontSize: 15,
    fontWeight: "600",
  },
  heroName: {
    color: "#FFFFFF",
    fontSize: 32,
    fontWeight: "900",
    letterSpacing: -0.5,
    lineHeight: 38,
    marginTop: 4,
  },
  roleRow: {
    alignItems: "center",
    flexDirection: "row",
    gap: 12,
    marginTop: 12,
  },
  roleBadge: {
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 999,
    flexDirection: "row",
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  roleBadgeLabel: {
    color: "#0F6B64",
    fontSize: 12,
    fontWeight: "800",
  },
  zoneRow: {
    alignItems: "center",
    flexDirection: "row",
    gap: 4,
  },
  zoneLabel: {
    color: "#D1F0EC",
    fontSize: 13,
    fontWeight: "600",
  },
  kpiGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    marginTop: -44,
    paddingHorizontal: 20,
  },
  kpiCard: {
    backgroundColor: "#FFFFFF",
    borderColor: "#E4E7EC",
    borderRadius: 16,
    borderWidth: 1,
    elevation: 3,
    flexBasis: "47%",
    flexGrow: 1,
    padding: 14,
    shadowColor: "#101828",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.08,
    shadowRadius: 14,
  },
  kpiCardTop: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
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
    marginTop: 12,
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
    borderRadius: 14,
    flexDirection: "row",
    gap: 6,
    justifyContent: "center",
    paddingVertical: 14,
  },
  actionButtonPrimary: {
    backgroundColor: "#0F6B64",
    elevation: 4,
    shadowColor: "#0F6B64",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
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
