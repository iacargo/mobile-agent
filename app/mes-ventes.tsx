import { useCallback, useState } from "react";
import { RefreshControl, ScrollView, View } from "react-native";
import { Text } from "react-native-paper";
import { SafeAreaView } from "react-native-safe-area-context";
import { ScreenHeader } from "@/components/screen-header";
import { StatusBarFrame } from "@/components/status-bar-frame";
import {
  Banner,
  colors,
  EmptyState,
  IconBadge,
  ListCard,
  ListRow,
  RowText,
  Section,
  sharedStyles,
  StatusChip,
  SummaryCard,
} from "@/components/ui";
import { saleStatusColors } from "@/constants/status-colors";
import { formatAmount, formatDateTime } from "@/lib/format";
import { allClients } from "@/lib/mock-clients-data";
import { saleStatusLabels, salesOf } from "@/lib/mock-sales-data";
import { useAppSelector } from "@/store/hooks";

export default function MesVentesScreen() {
  const { cid } = useAppSelector((state) => state.auth);
  const baskets = useAppSelector((state) => state.baskets.items).filter((basket) => basket.commercialId === cid);
  // Only sales validated by the cash desk and attributed to this agent.
  const sales = salesOf(cid);
  const totalAmount = sales.reduce((sum, sale) => sum + sale.amount, 0);

  const [refreshing, setRefreshing] = useState(false);
  const onRefresh = useCallback(() => {
    // Mock refresh: the sales API will be called here.
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 600);
  }, []);

  return (
    <SafeAreaView style={sharedStyles.screen} edges={["left", "right"]}>
      <StatusBarFrame />
      <ScrollView
        contentContainerStyle={sharedStyles.scrollContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
      >
        <ScreenHeader title="Mes ventes" />

        <View style={sharedStyles.summaryRow}>
          <SummaryCard value={formatAmount(totalAmount)} label="Ventes validées" />
          <SummaryCard value={String(sales.length)} label="Nombre de ventes" />
        </View>

        {baskets.length > 0 ? (
          <Section title="Paniers en attente de la caisse">
            <ListCard>
              {baskets.map((basket, index) => {
                const client = allClients.find((item) => item.id === basket.clientId);
                return (
                  <ListRow key={basket.id} divider={index < baskets.length - 1}>
                    <IconBadge icon="basket-outline" color={colors.warning} bg={colors.warningSoft} />
                    <RowText
                      title={client?.name ?? "Client inconnu"}
                      subtitle={`${basket.parcelIds.length} colis · ${formatDateTime(basket.createdAt)}`}
                      caption={basket.id}
                    />
                    <View style={sharedStyles.rowMeta}>
                      <Text style={sharedStyles.rowAmount}>{formatAmount(basket.total)}</Text>
                      <StatusChip label="Transmis" color={colors.warning} bg={colors.warningSoft} />
                    </View>
                  </ListRow>
                );
              })}
            </ListCard>
            <View style={{ marginTop: 12 }}>
              <Banner
                icon="information-outline"
                label="Un panier devient une vente uniquement après validation par la caisse."
              />
            </View>
          </Section>
        ) : null}

        <Section title="Ventes validées">
          {sales.length === 0 ? (
            <EmptyState icon="cash-remove" label="Aucune vente validée pour le moment." />
          ) : (
            <ListCard>
              {sales.map((sale, index) => {
                const statusColors = saleStatusColors[sale.status];
                return (
                  <ListRow key={sale.id} divider={index < sales.length - 1}>
                    <RowText title={sale.client} subtitle={sale.date} />
                    <View style={sharedStyles.rowMeta}>
                      <Text style={sharedStyles.rowAmount}>{formatAmount(sale.amount)}</Text>
                      <StatusChip
                        label={saleStatusLabels[sale.status]}
                        color={statusColors.text}
                        bg={statusColors.bg}
                      />
                    </View>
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
