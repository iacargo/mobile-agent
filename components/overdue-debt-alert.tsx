import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useEffect, useState } from "react";
import { Modal, ScrollView, StyleSheet, View } from "react-native";
import { Button, Text } from "react-native-paper";
import { colors, InitialsAvatar } from "@/components/ui";
import { businessDayKey, formatAmount } from "@/lib/format";
import { becameOverdueToday, ClientDebts, debtsOf, groupDebtsByClient } from "@/lib/mock-debts-data";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { acknowledgeOverdue } from "@/store/slices/alerts-slice";

/** The alert cannot be dismissed before this delay (ICMA-19). */
const MIN_DISPLAY_SECONDS = 5;

export const OVERDUE_ALERT_MESSAGE =
  "Les clients suivants ont des créances en souffrance. Veuillez prendre vos dispositions pour leur recouvrement.";

/**
 * Internal daily alert shown when the app opens, listing the agent's clients
 * whose receivables become overdue today. No push, no weekly summary. Debts
 * already acknowledged today are not shown again; debts that become overdue
 * later the same day would be.
 */
export function OverdueDebtAlert() {
  const dispatch = useAppDispatch();
  const { cid } = useAppSelector((state) => state.auth);
  const { overdueAckDay, overdueAckDebtIds } = useAppSelector((state) => state.alerts);

  const today = businessDayKey();
  const acknowledged = overdueAckDay === today ? overdueAckDebtIds : [];
  const newDebts = debtsOf(cid).filter((debt) => becameOverdueToday(debt) && !acknowledged.includes(debt.id));
  const groups = groupDebtsByClient(newDebts);

  const acknowledge = () =>
    dispatch(acknowledgeOverdue({ day: today, debtIds: newDebts.map((debt) => debt.id) }));

  return (
    <Modal visible={groups.length > 0} transparent animationType="fade" onRequestClose={() => {}}>
      <View style={styles.backdrop}>
        {groups.length > 0 ? (
          <AlertCard key={newDebts.map((debt) => debt.id).join(",")} groups={groups} onAcknowledge={acknowledge} />
        ) : null}
      </View>
    </Modal>
  );
}

function AlertCard({ groups, onAcknowledge }: { groups: ClientDebts[]; onAcknowledge: () => void }) {
  // Remounted (key) for each new set of debts, so the countdown always restarts at 5 s.
  const [secondsLeft, setSecondsLeft] = useState(MIN_DISPLAY_SECONDS);

  useEffect(() => {
    const timer = setInterval(() => setSecondsLeft((value) => Math.max(0, value - 1)), 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <View style={styles.card}>
      <View style={styles.icon}>
        <MaterialCommunityIcons name="alert-circle-outline" size={30} color={colors.danger} />
      </View>
      <Text style={styles.title}>Créances en souffrance</Text>
      <Text style={styles.message}>{OVERDUE_ALERT_MESSAGE}</Text>

      <ScrollView style={styles.list}>
        {groups.map((group) => (
          <View key={group.client.id} style={styles.row}>
            <InitialsAvatar name={group.client.name} />
            <View style={styles.rowText}>
              <Text style={styles.rowTitle}>{group.client.name}</Text>
              <Text style={styles.rowSubtitle}>
                {group.debts.length} créance{group.debts.length > 1 ? "s" : ""} · {group.client.phone}
              </Text>
            </View>
            <Text style={styles.rowAmount}>{formatAmount(group.total)}</Text>
          </View>
        ))}
      </ScrollView>

      <Button mode="contained" onPress={onAcknowledge} disabled={secondsLeft > 0} style={styles.button}>
        {secondsLeft > 0 ? `Fermer (${secondsLeft})` : "J'ai compris"}
      </Button>
    </View>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    alignItems: "center",
    backgroundColor: "rgba(16,24,40,0.55)",
    flex: 1,
    justifyContent: "center",
    padding: 24,
  },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 24,
    maxHeight: "80%",
    padding: 24,
    width: "100%",
  },
  icon: {
    alignItems: "center",
    alignSelf: "center",
    backgroundColor: colors.dangerSoft,
    borderRadius: 999,
    height: 56,
    justifyContent: "center",
    marginBottom: 12,
    width: 56,
  },
  title: {
    color: colors.text,
    fontSize: 18,
    fontWeight: "800",
    textAlign: "center",
  },
  message: {
    color: colors.textMuted,
    fontSize: 13.5,
    lineHeight: 19,
    marginBottom: 16,
    marginTop: 8,
    textAlign: "center",
  },
  list: {
    flexGrow: 0,
  },
  row: {
    alignItems: "center",
    borderTopColor: colors.divider,
    borderTopWidth: 1,
    flexDirection: "row",
    gap: 12,
    paddingVertical: 10,
  },
  rowText: {
    flex: 1,
  },
  rowTitle: {
    color: colors.text,
    fontSize: 13.5,
    fontWeight: "700",
  },
  rowSubtitle: {
    color: colors.textMuted,
    fontSize: 12,
    marginTop: 1,
  },
  rowAmount: {
    color: colors.danger,
    fontSize: 13.5,
    fontWeight: "800",
  },
  button: {
    borderRadius: 10,
    marginTop: 16,
  },
});
