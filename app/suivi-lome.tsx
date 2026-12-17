import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { type ReactNode, useState } from "react";
import { Pressable, ScrollView, StyleSheet, View } from "react-native";
import { Searchbar, Text } from "react-native-paper";
import { SafeAreaView } from "react-native-safe-area-context";
import { ScreenHeader } from "@/components/screen-header";
import { StatusBarFrame } from "@/components/status-bar-frame";
import {
  Banner,
  colors,
  EmptyState,
  ListRow,
  RowText,
  Section,
  SegmentedFilter,
  sharedStyles,
  StatusChip,
  SummaryCard,
} from "@/components/ui";
import { useParcels } from "@/hooks/use-parcels";
import { formatDate, formatVolume, matches } from "@/lib/format";
import { LomeGroupage, lomeGroupages, lomeStateColors, lomeStateLabels } from "@/lib/lome";

type Filter = "en_attente" | "expedies" | "tous";

export default function SuiviLomeScreen() {
  const router = useRouter();
  const { groupage: focusGroupageId } = useLocalSearchParams<{ groupage?: string }>();
  const parcels = useParcels();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("en_attente");
  const [expandedId, setExpandedId] = useState<string | null>(focusGroupageId ?? null);

  const all = lomeGroupages();
  const waiting = all.filter((item) => item.state !== "expedie");
  const shipped = all.filter((item) => item.state === "expedie");
  const waitingParcelCount = parcels.filter((parcel) =>
    waiting.some((item) => item.groupage.id === parcel.groupageId)
  ).length;
  const longestWait = waiting.reduce((max, item) => Math.max(max, item.days), 0);

  const searching = query.trim().length >= 2;

  const visible = (filter === "en_attente" ? waiting : filter === "expedies" ? shipped : all)
    .map((item) => {
      const groupageParcels = parcels.filter((parcel) => parcel.groupageId === item.groupage.id);
      const groupageMatches = matches(query, item.groupage.code, item.groupage.containerNumber);
      const matchingParcels =
        !searching || groupageMatches
          ? groupageParcels
          : groupageParcels.filter((parcel) => matches(query, parcel.code, parcel.clientName, parcel.baleNumber));
      return { item, parcels: matchingParcels };
    })
    .filter((entry) => !searching || entry.parcels.length > 0);

  return (
    <SafeAreaView style={sharedStyles.screen} edges={["left", "right"]}>
      <StatusBarFrame />
      <ScrollView contentContainerStyle={sharedStyles.scrollContent} keyboardShouldPersistTaps="handled">
        <ScreenHeader title="Suivi Lomé" subtitle="Colis arrivés au port de Lomé" />

        <View style={sharedStyles.summaryRow}>
          <SummaryCard value={String(waitingParcelCount)} label="Colis en attente à Lomé" />
          <SummaryCard
            value={`${longestWait} j`}
            label="Plus longue attente"
            tone={longestWait >= 7 ? "danger" : longestWait >= 3 ? "warning" : undefined}
          />
        </View>

        <Section>
          <Searchbar
            placeholder="Groupage, code colis ou client"
            value={query}
            onChangeText={setQuery}
            style={sharedStyles.searchbar}
            inputStyle={sharedStyles.searchbarInput}
          />
        </Section>

        <Section>
          <SegmentedFilter
            value={filter}
            onChange={setFilter}
            options={[
              { value: "en_attente", label: "En attente de départ", count: waiting.length },
              { value: "expedies", label: "Expédiés vers Ouaga", count: shipped.length },
              { value: "tous", label: "Tous", count: all.length },
            ]}
          />
          {visible.length === 0 ? (
            <EmptyState icon="ferry" label="Aucun groupage dans cette catégorie." />
          ) : (
            visible.map(({ item, parcels: groupageParcels }) => (
              <LomeGroupageCard
                key={item.groupage.id}
                item={item}
                parcelCount={groupageParcels.length}
                expanded={searching || expandedId === item.groupage.id}
                onToggle={() => setExpandedId((current) => (current === item.groupage.id ? null : item.groupage.id))}
              >
                {groupageParcels.map((parcel, index) => (
                  <ListRow
                    key={parcel.id}
                    divider={index < groupageParcels.length - 1}
                    onPress={() => router.push({ pathname: "/client/[id]", params: { id: parcel.clientId } })}
                  >
                    <RowText
                      title={`${parcel.code} · ${parcel.designation}`}
                      subtitle={`${parcel.clientName} · x${parcel.quantity} · ${formatVolume(parcel.volume)}`}
                    />
                    <MaterialCommunityIcons name="chevron-right" size={18} color={colors.textSubtle} />
                  </ListRow>
                ))}
              </LomeGroupageCard>
            ))
          )}
          <Banner
            icon="map-marker-path"
            label="Le suivi en temps réel Lomé → Ouagadougou sera ajouté ultérieurement. Les durées sont calculées à partir des dates enregistrées."
          />
        </Section>
      </ScrollView>
    </SafeAreaView>
  );
}

function LomeGroupageCard({
  item,
  parcelCount,
  expanded,
  onToggle,
  children,
}: {
  item: LomeGroupage;
  parcelCount: number;
  expanded: boolean;
  onToggle: () => void;
  children: ReactNode;
}) {
  const stateColors = lomeStateColors[item.state];
  return (
    <View style={styles.card}>
      <Pressable style={styles.cardHeader} onPress={onToggle}>
        <View style={styles.cardIcon}>
          <MaterialCommunityIcons name="truck-cargo-container" size={20} color={colors.primary} />
        </View>
        <View style={styles.cardText}>
          <Text style={styles.cardTitle}>{item.groupage.code}</Text>
          <Text style={styles.cardSubtitle}>
            Arrivé le {formatDate(item.arrivedAt)}
            {item.departedAt ? ` · parti le ${formatDate(item.departedAt)}` : ""}
          </Text>
          <View style={styles.cardChips}>
            <StatusChip label={lomeStateLabels[item.state]} color={stateColors.text} bg={stateColors.bg} />
            <Text style={styles.cardCount}>{parcelCount} colis</Text>
          </View>
        </View>
        <View style={styles.days}>
          <Text style={styles.daysValue}>{item.days}</Text>
          <Text style={styles.daysLabel}>{item.state === "expedie" ? "j à Lomé" : "j d'attente"}</Text>
        </View>
        <MaterialCommunityIcons name={expanded ? "chevron-up" : "chevron-down"} size={20} color={colors.textSubtle} />
      </Pressable>
      {expanded ? <View style={styles.cardBody}>{children}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#FFFFFF",
    borderColor: colors.border,
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 12,
    overflow: "hidden",
  },
  cardHeader: {
    alignItems: "center",
    flexDirection: "row",
    gap: 12,
    padding: 14,
  },
  cardIcon: {
    alignItems: "center",
    backgroundColor: colors.primarySoft,
    borderRadius: 10,
    height: 38,
    justifyContent: "center",
    width: 38,
  },
  cardText: {
    flex: 1,
    gap: 2,
  },
  cardTitle: {
    color: colors.text,
    fontSize: 14,
    fontWeight: "800",
  },
  cardSubtitle: {
    color: colors.textMuted,
    fontSize: 12,
  },
  cardChips: {
    alignItems: "center",
    flexDirection: "row",
    gap: 8,
    marginTop: 4,
  },
  cardCount: {
    color: colors.textMuted,
    fontSize: 12,
    fontWeight: "600",
  },
  days: {
    alignItems: "center",
    minWidth: 52,
  },
  daysValue: {
    color: colors.text,
    fontSize: 20,
    fontWeight: "900",
  },
  daysLabel: {
    color: colors.textMuted,
    fontSize: 10.5,
  },
  cardBody: {
    borderTopColor: colors.divider,
    borderTopWidth: 1,
  },
});
