import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useLocalSearchParams } from "expo-router";
import { useMemo, useState } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import { Text } from "react-native-paper";
import { SafeAreaView } from "react-native-safe-area-context";
import { ScreenHeader } from "@/components/screen-header";
import { StatusBarFrame } from "@/components/status-bar-frame";
import {
  colors,
  EmptyState,
  ListCard,
  ListRow,
  RowText,
  Section,
  SegmentedFilter,
  sharedStyles,
  StatusChip,
  SummaryCard,
} from "@/components/ui";
import { useParcels } from "@/hooks/use-parcels";
import { formatAmount, formatDate, formatVolume, getInitials } from "@/lib/format";
import { allClients } from "@/lib/mock-clients-data";
import { debtsOf, isOverdue } from "@/lib/mock-debts-data";
import {
  ParcelCategory,
  parcelCategory,
  parcelCategoryLabels,
  parcelStatusColors,
  parcelStatusLabels,
} from "@/lib/mock-parcels-data";
import { useAppSelector } from "@/store/hooks";

const categories: ParcelCategory[] = ["acheminement", "non_sorti", "sorti"];

export default function ClientSheetScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { cid } = useAppSelector((state) => state.auth);
  const parcels = useParcels();
  const [category, setCategory] = useState<ParcelCategory>("non_sorti");

  const client = allClients.find((item) => item.id === id);

  const clientParcels = useMemo(() => parcels.filter((parcel) => parcel.clientId === id), [parcels, id]);
  const counts = useMemo(() => {
    const result: Record<ParcelCategory, number> = { acheminement: 0, non_sorti: 0, sorti: 0 };
    for (const parcel of clientParcels) result[parcelCategory(parcel.status)] += 1;
    return result;
  }, [clientParcels]);
  const visibleParcels = clientParcels.filter((parcel) => parcelCategory(parcel.status) === category);

  // Only this agent's receivables for the client.
  const clientDebts = debtsOf(cid).filter((debt) => debt.clientId === id);
  const debtTotal = clientDebts.reduce((sum, debt) => sum + debt.amount, 0);
  const overdueTotal = clientDebts.filter((debt) => isOverdue(debt)).reduce((sum, debt) => sum + debt.amount, 0);

  if (!client) {
    return (
      <SafeAreaView style={sharedStyles.screen} edges={["left", "right"]}>
        <StatusBarFrame />
        <ScreenHeader title="Client" back />
        <EmptyState icon="account-question-outline" label="Client introuvable." />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={sharedStyles.screen} edges={["left", "right"]}>
      <StatusBarFrame />
      <ScrollView contentContainerStyle={sharedStyles.scrollContent}>
        <ScreenHeader title={client.name} subtitle={client.zone} back />

        <Section>
          <View style={styles.identityCard}>
            <View style={styles.avatar}>
              <Text style={styles.avatarLabel}>{getInitials(client.name)}</Text>
            </View>
            <View style={styles.identityText}>
              <InfoLine icon="phone-outline" label={client.phone} />
              <InfoLine icon="map-marker-outline" label={client.zone} />
              <InfoLine icon="identifier" label={`Client n° ${client.id}`} />
            </View>
          </View>
        </Section>

        <View style={sharedStyles.summaryRow}>
          <SummaryCard value={formatAmount(debtTotal)} label="Créances" />
          <SummaryCard
            value={formatAmount(overdueTotal)}
            label="En souffrance"
            tone={overdueTotal > 0 ? "danger" : undefined}
          />
        </View>

        <Section title={`Colis · ${clientParcels.length}`}>
          <SegmentedFilter
            value={category}
            onChange={setCategory}
            options={categories.map((value) => ({ value, label: parcelCategoryLabels[value], count: counts[value] }))}
          />
          {visibleParcels.length === 0 ? (
            <EmptyState icon="package-variant" label="Aucun colis dans cette catégorie." />
          ) : (
            <ListCard>
              {visibleParcels.map((parcel, index) => {
                const statusColors = parcelStatusColors[parcel.status];
                return (
                  <ListRow key={parcel.id} divider={index < visibleParcels.length - 1}>
                    <RowText
                      title={`${parcel.code} · ${parcel.designation}`}
                      subtitle={`${parcel.groupageCode} · x${parcel.quantity} · ${formatVolume(parcel.volume)}`}
                      caption={parcel.exitedAt ? `Sorti le ${formatDate(parcel.exitedAt)}` : undefined}
                    />
                    <StatusChip
                      label={parcelStatusLabels[parcel.status]}
                      color={statusColors.text}
                      bg={statusColors.bg}
                    />
                  </ListRow>
                );
              })}
            </ListCard>
          )}
        </Section>
      </ScrollView>
    </SafeAreaView>
  );
}

function InfoLine({ icon, label }: { icon: string; label: string }) {
  return (
    <View style={styles.infoLine}>
      <MaterialCommunityIcons name={icon as never} size={15} color={colors.textMuted} />
      <Text style={styles.infoLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  identityCard: {
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderColor: colors.border,
    borderRadius: 16,
    borderWidth: 1,
    flexDirection: "row",
    gap: 16,
    padding: 16,
  },
  avatar: {
    alignItems: "center",
    backgroundColor: colors.primarySoft,
    borderRadius: 999,
    height: 56,
    justifyContent: "center",
    width: 56,
  },
  avatarLabel: {
    color: colors.primary,
    fontSize: 18,
    fontWeight: "800",
  },
  identityText: {
    flex: 1,
    gap: 6,
  },
  infoLine: {
    alignItems: "center",
    flexDirection: "row",
    gap: 8,
  },
  infoLabel: {
    color: colors.text,
    fontSize: 13.5,
  },
});
