import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useMemo, useState } from "react";
import { ScrollView } from "react-native";
import { Searchbar } from "react-native-paper";
import { SafeAreaView } from "react-native-safe-area-context";
import { ScreenHeader } from "@/components/screen-header";
import { StatusBarFrame } from "@/components/status-bar-frame";
import {
  colors,
  EmptyState,
  IconBadge,
  ListCard,
  ListRow,
  RowText,
  Section,
  sharedStyles,
  StatusChip,
} from "@/components/ui";
import { useParcels } from "@/hooks/use-parcels";
import { formatDate, formatVolume, matches } from "@/lib/format";
import { parcelStatusColors, parcelStatusLabels } from "@/lib/mock-parcels-data";

const MAX_RESULTS = 50;

export default function TrouverColisScreen() {
  const router = useRouter();
  const parcels = useParcels();
  const [query, setQuery] = useState("");

  const results = useMemo(() => {
    if (query.trim().length < 2) return [];
    return parcels.filter((parcel) => matches(query, parcel.code, parcel.baleNumber, parcel.clientName));
  }, [parcels, query]);

  return (
    <SafeAreaView style={sharedStyles.screen} edges={["left", "right"]}>
      <StatusBarFrame />
      <ScrollView contentContainerStyle={sharedStyles.scrollContent} keyboardShouldPersistTaps="handled">
        <ScreenHeader title="Trouver un colis" />

        <Section>
          <Searchbar
            placeholder="Code colis, n° de balle ou nom du client"
            value={query}
            onChangeText={setQuery}
            autoCapitalize="characters"
            style={sharedStyles.searchbar}
            inputStyle={sharedStyles.searchbarInput}
          />
        </Section>

        <Section title={query.trim().length >= 2 ? `${results.length} résultat${results.length > 1 ? "s" : ""}` : undefined}>
          {query.trim().length < 2 ? (
            <EmptyState icon="package-variant-closed" label="Saisissez au moins 2 caractères pour rechercher un colis." />
          ) : results.length === 0 ? (
            <EmptyState label="Aucun colis trouvé." />
          ) : (
            <ListCard>
              {results.slice(0, MAX_RESULTS).map((parcel, index, list) => {
                const statusColors = parcelStatusColors[parcel.status];
                return (
                  <ListRow
                    key={parcel.id}
                    divider={index < list.length - 1}
                    onPress={() => router.push({ pathname: "/client/[id]", params: { id: parcel.clientId } })}
                  >
                    <IconBadge icon="package-variant-closed" color="#475467" bg="#F2F4F7" />
                    <RowText
                      title={`${parcel.code} · ${parcel.designation}`}
                      subtitle={`${parcel.clientName} · ${parcel.groupageCode}`}
                      caption={
                        parcel.exitedAt
                          ? `Sorti le ${formatDate(parcel.exitedAt)}`
                          : `Balle ${parcel.baleNumber} · x${parcel.quantity} · ${formatVolume(parcel.volume)}`
                      }
                    />
                    <StatusChip
                      label={parcelStatusLabels[parcel.status]}
                      color={statusColors.text}
                      bg={statusColors.bg}
                    />
                    <MaterialCommunityIcons name="chevron-right" size={18} color={colors.textSubtle} />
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
