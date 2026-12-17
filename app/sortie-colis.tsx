import { MaterialCommunityIcons } from "@expo/vector-icons";
import { type ComponentRef, useRef, useState } from "react";
import { ScrollView, StyleSheet, TextInput, View } from "react-native";
import { Button, Text } from "react-native-paper";
import { SafeAreaView } from "react-native-safe-area-context";
import { ScreenHeader } from "@/components/screen-header";
import { StatusBarFrame } from "@/components/status-bar-frame";
import {
  Banner,
  colors,
  EmptyState,
  ListCard,
  ListRow,
  RowText,
  Section,
  sharedStyles,
  StatusChip,
} from "@/components/ui";
import { ParcelView, useParcels } from "@/hooks/use-parcels";
import { formatAmount, formatDateTime, formatVolume, normalize } from "@/lib/format";
import { parcelStatusColors, parcelStatusLabels } from "@/lib/mock-parcels-data";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { recordExit } from "@/store/slices/parcels-slice";

/** Why a scanned parcel cannot exit, or null when it can. */
function exitBlocker(parcel: ParcelView): string | null {
  if (parcel.status === "sorti") return "Ce colis est déjà sorti.";
  if (parcel.status !== "decharge") return "Ce colis n'est pas encore déchargé : sa sortie est impossible.";
  return null;
}

export default function SortieColisScreen() {
  const dispatch = useAppDispatch();
  const { name, permissions } = useAppSelector((state) => state.auth);
  const exits = useAppSelector((state) => state.parcels.exits);
  const parcels = useParcels();
  const inputRef = useRef<ComponentRef<typeof TextInput>>(null);

  const [code, setCode] = useState("");
  const [scannedId, setScannedId] = useState<string | null>(null);
  const [notFound, setNotFound] = useState<string | null>(null);
  const [sessionExits, setSessionExits] = useState<string[]>([]);

  const scanned = parcels.find((parcel) => parcel.id === scannedId) ?? null;

  if (!permissions.parcelExit) {
    return (
      <SafeAreaView style={sharedStyles.screen} edges={["left", "right"]}>
        <StatusBarFrame />
        <ScreenHeader title="Sortie de colis" />
        <EmptyState icon="lock-outline" label="Vous n'avez pas la permission d'enregistrer la sortie des colis." />
      </SafeAreaView>
    );
  }

  // A hardware scanner acts as a keyboard: it types the code then sends "Enter".
  const lookup = (value: string) => {
    const needle = normalize(value).replace(/^#/, "");
    if (!needle) return;
    const match = parcels.find(
      (parcel) => normalize(parcel.code) === needle || normalize(parcel.baleNumber) === needle
    );
    setScannedId(match?.id ?? null);
    setNotFound(match ? null : value.trim());
    setCode("");
  };

  const confirmExit = () => {
    if (!scanned || exitBlocker(scanned)) return;
    dispatch(recordExit({ parcelId: scanned.id, at: new Date().toISOString(), by: name }));
    setSessionExits((current) => [scanned.id, ...current]);
    setScannedId(null);
    inputRef.current?.focus();
  };

  const blocker = scanned ? exitBlocker(scanned) : null;
  const sessionParcels = sessionExits
    .map((id) => parcels.find((parcel) => parcel.id === id))
    .filter((parcel): parcel is ParcelView => Boolean(parcel));

  return (
    <SafeAreaView style={sharedStyles.screen} edges={["left", "right"]}>
      <StatusBarFrame />
      <ScrollView contentContainerStyle={sharedStyles.scrollContent} keyboardShouldPersistTaps="handled">
        <ScreenHeader title="Sortie de colis" subtitle="Scanner puis confirmer la sortie physique" />

        <Section>
          <View style={styles.scanBox}>
            <MaterialCommunityIcons name="barcode-scan" size={22} color={colors.primary} />
            <TextInput
              ref={inputRef}
              style={styles.scanInput}
              value={code}
              onChangeText={setCode}
              onSubmitEditing={() => lookup(code)}
              placeholder="Scanner ou saisir le code colis"
              placeholderTextColor={colors.textSubtle}
              autoCapitalize="characters"
              autoCorrect={false}
              autoFocus
              returnKeyType="search"
              blurOnSubmit={false}
            />
            <Button mode="contained" compact onPress={() => lookup(code)} disabled={!code.trim()}>
              OK
            </Button>
          </View>
        </Section>

        {notFound ? (
          <Section>
            <Banner icon="alert-circle-outline" tone="danger" label={`Aucun colis trouvé pour « ${notFound} ».`} />
          </Section>
        ) : null}

        {scanned ? (
          <Section title="Colis scanné">
            <View style={styles.detailCard}>
              <View style={styles.detailHeader}>
                <View style={styles.detailTitleBlock}>
                  <Text style={styles.detailCode}>{scanned.code}</Text>
                  <Text style={styles.detailDesignation}>{scanned.designation}</Text>
                </View>
                <StatusChip
                  label={parcelStatusLabels[scanned.status]}
                  color={parcelStatusColors[scanned.status].text}
                  bg={parcelStatusColors[scanned.status].bg}
                />
              </View>
              <Detail label="Client" value={scanned.clientName} />
              <Detail label="Groupage" value={scanned.groupageCode} />
              <Detail label="Balle" value={scanned.baleNumber} />
              <Detail label="Quantité" value={`x${scanned.quantity}`} />
              <Detail label="Volume" value={formatVolume(scanned.volume)} />
              <Detail label="Valeur" value={formatAmount(scanned.price)} />
              {exits[scanned.id] ? (
                <Detail
                  label="Sortie"
                  value={`${formatDateTime(exits[scanned.id].at)} par ${exits[scanned.id].by}`}
                />
              ) : null}
            </View>
            {blocker ? (
              <Banner icon="block-helper" tone="warning" label={blocker} />
            ) : (
              <Button mode="contained" icon="exit-run" style={styles.confirmButton} onPress={confirmExit}>
                Confirmer la sortie physique
              </Button>
            )}
            <Button mode="text" onPress={() => setScannedId(null)}>
              Annuler
            </Button>
          </Section>
        ) : null}

        {sessionParcels.length > 0 ? (
          <Section title={`Sorties de cette session · ${sessionParcels.length}`}>
            <ListCard>
              {sessionParcels.map((parcel, index) => (
                <ListRow key={parcel.id} divider={index < sessionParcels.length - 1}>
                  <MaterialCommunityIcons name="check-circle" size={20} color={colors.success} />
                  <RowText
                    title={`${parcel.code} · ${parcel.designation}`}
                    subtitle={parcel.clientName}
                    caption={exits[parcel.id] ? formatDateTime(exits[parcel.id].at) : undefined}
                  />
                </ListRow>
              ))}
            </ListCard>
          </Section>
        ) : null}

        {!scanned && sessionParcels.length === 0 && !notFound ? (
          <EmptyState icon="barcode-scan" label="Scannez un colis déchargé pour enregistrer sa sortie." />
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.detailLine}>
      <Text style={styles.detailLabel}>{label}</Text>
      <Text style={styles.detailValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  scanBox: {
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderColor: colors.primary,
    borderRadius: 14,
    borderWidth: 1.5,
    flexDirection: "row",
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  scanInput: {
    color: colors.text,
    flex: 1,
    fontSize: 16,
    fontWeight: "700",
    letterSpacing: 0.5,
    paddingVertical: 8,
  },
  detailCard: {
    backgroundColor: "#FFFFFF",
    borderColor: colors.border,
    borderRadius: 16,
    borderWidth: 1,
    gap: 8,
    marginBottom: 12,
    padding: 16,
  },
  detailHeader: {
    alignItems: "flex-start",
    flexDirection: "row",
    gap: 12,
    marginBottom: 4,
  },
  detailTitleBlock: {
    flex: 1,
  },
  detailCode: {
    color: colors.text,
    fontSize: 18,
    fontWeight: "900",
  },
  detailDesignation: {
    color: colors.textMuted,
    fontSize: 13.5,
    marginTop: 2,
  },
  detailLine: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  detailLabel: {
    color: colors.textMuted,
    fontSize: 13,
  },
  detailValue: {
    color: colors.text,
    flexShrink: 1,
    fontSize: 13,
    fontWeight: "700",
    textAlign: "right",
  },
  confirmButton: {
    borderRadius: 10,
    marginBottom: 4,
  },
});
