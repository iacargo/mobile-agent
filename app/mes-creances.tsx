import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useState } from "react";
import { Modal, Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from "react-native";
import { Button, Text } from "react-native-paper";
import { SafeAreaView } from "react-native-safe-area-context";
import { ScreenHeader } from "@/components/screen-header";
import { StatusBarFrame } from "@/components/status-bar-frame";
import {
  colors,
  EmptyState,
  InitialsAvatar,
  ListCard,
  ListRow,
  RowText,
  Section,
  SegmentedFilter,
  sharedStyles,
  StatusChip,
  SummaryCard,
} from "@/components/ui";
import { debtSeverity, debtSeverityColors } from "@/constants/status-colors";
import { formatAmount, formatDate } from "@/lib/format";
import {
  ClientDebts,
  DEBT_OVERDUE_AFTER_DAYS,
  daysLate,
  debtsOf,
  groupDebtsByClient,
  isOverdue,
} from "@/lib/mock-debts-data";
import { useAppSelector } from "@/store/hooks";

type Filter = "souffrance" | "autres" | "toutes";

export default function MesCreancesScreen() {
  const { cid } = useAppSelector((state) => state.auth);
  const [filter, setFilter] = useState<Filter>("souffrance");
  const [detail, setDetail] = useState<ClientDebts | null>(null);

  // Only the receivables attributed to the connected agent.
  const myDebts = debtsOf(cid);
  const overdueDebts = myDebts.filter((debt) => isOverdue(debt));
  const otherDebts = myDebts.filter((debt) => !isOverdue(debt));

  const groups = groupDebtsByClient(
    filter === "souffrance" ? overdueDebts : filter === "autres" ? otherDebts : myDebts
  );

  const total = myDebts.reduce((sum, debt) => sum + debt.amount, 0);
  const overdueTotal = overdueDebts.reduce((sum, debt) => sum + debt.amount, 0);

  return (
    <SafeAreaView style={sharedStyles.screen} edges={["left", "right"]}>
      <StatusBarFrame />
      <ScrollView contentContainerStyle={sharedStyles.scrollContent}>
        <ScreenHeader title="Mes créances" />

        <View style={sharedStyles.summaryRow}>
          <SummaryCard value={formatAmount(total)} label="Créances totales" />
          <SummaryCard value={formatAmount(overdueTotal)} label="En souffrance" tone="danger" />
        </View>

        <Section>
          <SegmentedFilter
            value={filter}
            onChange={setFilter}
            options={[
              { value: "souffrance", label: "En souffrance", count: overdueDebts.length },
              { value: "autres", label: "Autres", count: otherDebts.length },
              { value: "toutes", label: "Toutes", count: myDebts.length },
            ]}
          />
          <Text style={styles.ruleHint}>
            Une créance est en souffrance à partir de {DEBT_OVERDUE_AFTER_DAYS} jours de retard après l&apos;échéance.
          </Text>
          {groups.length === 0 ? (
            <EmptyState icon="check-circle-outline" label="Aucune créance dans cette catégorie." />
          ) : (
            <ListCard>
              {groups.map((group, index) => {
                const severity = debtSeverityColors[debtSeverity(group.maxDaysLate)];
                const amount = group.debts.reduce((sum, debt) => sum + debt.amount, 0);
                return (
                  <ListRow key={group.client.id} divider={index < groups.length - 1} onPress={() => setDetail(group)}>
                    <InitialsAvatar name={group.client.name} />
                    <RowText
                      title={group.client.name}
                      subtitle={`${group.debts.length} créance${group.debts.length > 1 ? "s" : ""} · ${group.client.zone}`}
                    />
                    <View style={sharedStyles.rowMeta}>
                      <Text style={sharedStyles.rowAmount}>{formatAmount(amount)}</Text>
                      <StatusChip label={`${group.maxDaysLate} j de retard`} color={severity.text} bg={severity.bg} />
                    </View>
                  </ListRow>
                );
              })}
            </ListCard>
          )}
        </Section>
      </ScrollView>

      <DebtDetailModal group={detail} onClose={() => setDetail(null)} />
    </SafeAreaView>
  );
}

function DebtDetailModal({ group, onClose }: { group: ClientDebts | null; onClose: () => void }) {
  const router = useRouter();
  const { height } = useWindowDimensions();

  return (
    <Modal visible={group !== null} animationType="slide" transparent onRequestClose={onClose}>
      <Pressable style={sharedStyles.modalBackdrop} onPress={onClose}>
        <Pressable style={[sharedStyles.modalSheet, { maxHeight: height * 0.8 }]} onPress={() => {}}>
          {group ? (
            <>
              <View style={sharedStyles.modalHeader}>
                <View>
                  <Text style={sharedStyles.modalTitle}>{group.client.name}</Text>
                  <Text style={sharedStyles.modalSubtitle}>
                    {group.client.zone} · {group.client.phone}
                  </Text>
                </View>
                <Pressable onPress={onClose} hitSlop={8}>
                  <MaterialCommunityIcons name="close" size={22} color={colors.textMuted} />
                </Pressable>
              </View>
              <ScrollView style={styles.detailList}>
                {group.debts.map((debt, index) => {
                  const late = daysLate(debt);
                  const overdue = isOverdue(debt);
                  return (
                    <View key={debt.id} style={[styles.detailRow, index < group.debts.length - 1 && styles.detailDivider]}>
                      <View style={styles.detailText}>
                        <Text style={styles.detailTitle}>{debt.reference}</Text>
                        <Text style={styles.detailSubtitle}>
                          Échéance {formatDate(debt.dueDate)} · {late} j de retard
                        </Text>
                      </View>
                      <View style={sharedStyles.rowMeta}>
                        <Text style={sharedStyles.rowAmount}>{formatAmount(debt.amount)}</Text>
                        <StatusChip
                          label={overdue ? "En souffrance" : "Dans les délais"}
                          color={overdue ? colors.danger : colors.textMuted}
                          bg={overdue ? colors.dangerSoft : "#F2F4F7"}
                        />
                      </View>
                    </View>
                  );
                })}
              </ScrollView>
              <Button
                mode="outlined"
                style={styles.detailButton}
                onPress={() => {
                  onClose();
                  router.push({ pathname: "/client/[id]", params: { id: group.client.id } });
                }}
              >
                Voir la fiche client
              </Button>
            </>
          ) : null}
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  ruleHint: {
    color: colors.textMuted,
    fontSize: 12,
    marginBottom: 12,
  },
  detailList: {
    flexGrow: 0,
  },
  detailRow: {
    alignItems: "center",
    flexDirection: "row",
    gap: 12,
    paddingVertical: 12,
  },
  detailDivider: {
    borderBottomColor: colors.divider,
    borderBottomWidth: 1,
  },
  detailText: {
    flex: 1,
  },
  detailTitle: {
    color: colors.text,
    fontSize: 13.5,
    fontWeight: "700",
  },
  detailSubtitle: {
    color: colors.textMuted,
    fontSize: 12.5,
    marginTop: 2,
  },
  detailButton: {
    borderRadius: 10,
    marginBottom: 24,
    marginTop: 12,
  },
});
