import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useMemo, useState } from "react";
import { Pressable, ScrollView, StyleSheet, View } from "react-native";
import { Button, Searchbar, Text } from "react-native-paper";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { ScreenHeader } from "@/components/screen-header";
import { StatusBarFrame } from "@/components/status-bar-frame";
import {
  Banner,
  colors,
  EmptyState,
  InitialsAvatar,
  ListCard,
  ListRow,
  RowText,
  Section,
  sharedStyles,
  StatusChip,
} from "@/components/ui";
import { ParcelView, useParcels } from "@/hooks/use-parcels";
import { formatAmount, formatVolume, matches, newId } from "@/lib/format";
import { allClients, Client } from "@/lib/mock-clients-data";
import { parcelStatusColors, parcelStatusLabels } from "@/lib/mock-parcels-data";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { Basket, basketTransmitted } from "@/store/slices/baskets-slice";
import { pushNotification } from "@/store/slices/notifications-slice";

type Step = "client" | "colis" | "recap" | "done";

/** Simulates the basket API (persist then hand the id to the cash desk). */
function submitBasketMock(basket: Basket) {
  return new Promise<Basket>((resolve) => setTimeout(() => resolve(basket), 700));
}

export default function NouvelleVenteScreen() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { cid } = useAppSelector((state) => state.auth);
  const baskets = useAppSelector((state) => state.baskets.items);
  const parcels = useParcels();

  const [step, setStep] = useState<Step>("client");
  const [query, setQuery] = useState("");
  const [client, setClient] = useState<Client | null>(null);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [lastBasket, setLastBasket] = useState<Basket | null>(null);

  const parcelIdsInBaskets = useMemo(() => new Set(baskets.flatMap((basket) => basket.parcelIds)), [baskets]);

  const clients = useMemo(
    () => allClients.filter((item) => matches(query, item.name, item.phone, item.zone)),
    [query]
  );

  const clientParcels = useMemo(
    () => (client ? parcels.filter((parcel) => parcel.clientId === client.id && parcel.status !== "sorti") : []),
    [client, parcels]
  );

  const selectedParcels = clientParcels.filter((parcel) => selectedIds.includes(parcel.id));
  const total = selectedParcels.reduce((sum, parcel) => sum + parcel.price, 0);

  const reset = () => {
    setStep("client");
    setQuery("");
    setClient(null);
    setSelectedIds([]);
  };

  const pickClient = (item: Client) => {
    setClient(item);
    setSelectedIds([]);
    setStep("colis");
  };

  const toggleParcel = (id: string) => {
    setSelectedIds((current) => (current.includes(id) ? current.filter((item) => item !== id) : [...current, id]));
  };

  const transmit = async () => {
    if (!client || selectedParcels.length === 0) return;
    setSubmitting(true);
    const basket = await submitBasketMock({
      id: newId("PAN"),
      clientId: client.id,
      commercialId: cid,
      parcelIds: selectedParcels.map((parcel) => parcel.id),
      total,
      createdAt: new Date().toISOString(),
      status: "transmis",
    });
    dispatch(basketTransmitted(basket));
    dispatch(
      pushNotification({
        id: `panier-${basket.id}`,
        type: "panier",
        title: "Panier transmis à la caisse",
        description: `${client.name} · ${basket.parcelIds.length} colis · ${formatAmount(basket.total)}. En attente de validation par la caisse.`,
        href: "/mes-ventes",
      })
    );
    setLastBasket(basket);
    setSubmitting(false);
    setStep("done");
  };

  const goBack = () => {
    if (step === "recap") setStep("colis");
    else if (step === "colis") setStep("client");
  };

  return (
    <SafeAreaView style={sharedStyles.screen} edges={["left", "right"]}>
      <StatusBarFrame />
      <ScrollView contentContainerStyle={sharedStyles.scrollContent} keyboardShouldPersistTaps="handled">
        <ScreenHeader title="Nouvelle vente" subtitle={client && step !== "done" ? client.name : undefined} />

        {step !== "done" ? <StepIndicator step={step} onBack={step === "client" ? undefined : goBack} /> : null}

        {step === "client" ? (
          <>
            <Section>
              <Searchbar
                placeholder="Nom, téléphone ou zone du client"
                value={query}
                onChangeText={setQuery}
                style={sharedStyles.searchbar}
                inputStyle={sharedStyles.searchbarInput}
              />
            </Section>
            <Section title="Choisir le client">
              {clients.length === 0 ? (
                <EmptyState label="Aucun client trouvé." />
              ) : (
                <ListCard>
                  {clients.map((item, index) => (
                    <ListRow key={item.id} divider={index < clients.length - 1} onPress={() => pickClient(item)}>
                      <InitialsAvatar name={item.name} />
                      <RowText title={item.name} subtitle={`${item.zone} · ${item.phone}`} />
                      <MaterialCommunityIcons name="chevron-right" size={20} color={colors.textSubtle} />
                    </ListRow>
                  ))}
                </ListCard>
              )}
            </Section>
          </>
        ) : null}

        {step === "colis" && client ? (
          <Section title="Sélectionner les colis">
            {clientParcels.length === 0 ? (
              <EmptyState icon="package-variant" label="Ce client n'a aucun colis disponible à la vente." />
            ) : (
              <ListCard>
                {clientParcels.map((parcel, index) => (
                  <ParcelSelectRow
                    key={parcel.id}
                    parcel={parcel}
                    divider={index < clientParcels.length - 1}
                    selected={selectedIds.includes(parcel.id)}
                    inBasket={parcelIdsInBaskets.has(parcel.id)}
                    onToggle={() => toggleParcel(parcel.id)}
                  />
                ))}
              </ListCard>
            )}
          </Section>
        ) : null}

        {step === "recap" && client ? (
          <>
            <Section title="Récapitulatif">
              <ListCard>
                <ListRow divider>
                  <InitialsAvatar name={client.name} />
                  <RowText title={client.name} subtitle={`${client.zone} · ${client.phone}`} />
                </ListRow>
                {selectedParcels.map((parcel, index) => (
                  <ListRow key={parcel.id} divider={index < selectedParcels.length - 1}>
                    <RowText
                      title={`${parcel.code} · ${parcel.designation}`}
                      subtitle={`${parcel.groupageCode} · x${parcel.quantity} · ${formatVolume(parcel.volume)}`}
                    />
                    <Text style={sharedStyles.rowAmount}>{formatAmount(parcel.price)}</Text>
                  </ListRow>
                ))}
              </ListCard>
            </Section>
            <Section>
              <View style={styles.totalCard}>
                <Text style={styles.totalLabel}>Total estimé</Text>
                <Text style={styles.totalValue}>{formatAmount(total)}</Text>
              </View>
              <Banner
                icon="information-outline"
                label="Le panier est transmis à la caisse, qui vérifie les tarifs et valide la vente. Aucun encaissement sur mobile."
              />
            </Section>
          </>
        ) : null}

        {step === "done" && lastBasket ? (
          <Section>
            <View style={styles.doneCard}>
              <View style={styles.doneIcon}>
                <MaterialCommunityIcons name="check" size={32} color="#FFFFFF" />
              </View>
              <Text style={styles.doneTitle}>Panier transmis à la caisse</Text>
              <Text style={styles.doneText}>
                {lastBasket.parcelIds.length} colis · {formatAmount(lastBasket.total)}
              </Text>
              <Text style={styles.doneRef}>Réf. {lastBasket.id}</Text>
              <Text style={styles.doneText}>
                La vente apparaîtra dans « Mes ventes » une fois validée par la caisse.
              </Text>
            </View>
            <Button mode="contained" style={styles.button} onPress={reset}>
              Nouvelle vente
            </Button>
            <Button mode="outlined" style={styles.button} onPress={() => router.push("/mes-ventes")}>
              Voir mes paniers
            </Button>
          </Section>
        ) : null}
      </ScrollView>

      {step === "colis" ? (
        <BottomBar
          label={`${selectedParcels.length} colis · ${formatAmount(total)}`}
          action="Continuer"
          disabled={selectedParcels.length === 0}
          onPress={() => setStep("recap")}
        />
      ) : null}
      {step === "recap" ? (
        <BottomBar
          label={formatAmount(total)}
          action="Transmettre à la caisse"
          loading={submitting}
          disabled={submitting}
          onPress={transmit}
        />
      ) : null}
    </SafeAreaView>
  );
}

const stepLabels: { key: Exclude<Step, "done">; label: string }[] = [
  { key: "client", label: "Client" },
  { key: "colis", label: "Colis" },
  { key: "recap", label: "Récapitulatif" },
];

function StepIndicator({ step, onBack }: { step: Step; onBack?: () => void }) {
  const currentIndex = stepLabels.findIndex((item) => item.key === step);
  return (
    <View style={styles.steps}>
      {onBack ? (
        <Pressable onPress={onBack} hitSlop={8} style={styles.stepBack}>
          <MaterialCommunityIcons name="chevron-left" size={20} color={colors.primary} />
        </Pressable>
      ) : null}
      {stepLabels.map((item, index) => {
        const active = index <= currentIndex;
        return (
          <View key={item.key} style={styles.stepItem}>
            <View style={[styles.stepDot, active && styles.stepDotActive]}>
              <Text style={[styles.stepDotLabel, active && styles.stepDotLabelActive]}>{index + 1}</Text>
            </View>
            <Text style={[styles.stepLabel, active && styles.stepLabelActive]}>{item.label}</Text>
          </View>
        );
      })}
    </View>
  );
}

function ParcelSelectRow({
  parcel,
  divider,
  selected,
  inBasket,
  onToggle,
}: {
  parcel: ParcelView;
  divider: boolean;
  selected: boolean;
  inBasket: boolean;
  onToggle: () => void;
}) {
  const statusColors = parcelStatusColors[parcel.status];
  return (
    <ListRow divider={divider} onPress={inBasket ? undefined : onToggle} style={inBasket && styles.disabledRow}>
      <MaterialCommunityIcons
        name={inBasket ? "basket-outline" : selected ? "checkbox-marked-circle" : "checkbox-blank-circle-outline"}
        size={22}
        color={inBasket ? colors.textSubtle : selected ? colors.primary : colors.textSubtle}
      />
      <RowText
        title={`${parcel.code} · ${parcel.designation}`}
        subtitle={`${parcel.groupageCode} · x${parcel.quantity} · ${formatVolume(parcel.volume)}`}
        caption={inBasket ? "Déjà dans un panier transmis" : undefined}
      />
      <View style={sharedStyles.rowMeta}>
        <Text style={sharedStyles.rowAmount}>{formatAmount(parcel.price)}</Text>
        <StatusChip label={parcelStatusLabels[parcel.status]} color={statusColors.text} bg={statusColors.bg} />
      </View>
    </ListRow>
  );
}

function BottomBar({
  label,
  action,
  disabled,
  loading,
  onPress,
}: {
  label: string;
  action: string;
  disabled?: boolean;
  loading?: boolean;
  onPress: () => void;
}) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.bottomBar, { paddingBottom: insets.bottom + 12 }]}>
      <Text style={styles.bottomLabel}>{label}</Text>
      <Button mode="contained" onPress={onPress} disabled={disabled} loading={loading} style={styles.bottomButton}>
        {action}
      </Button>
    </View>
  );
}

const styles = StyleSheet.create({
  steps: {
    alignItems: "center",
    flexDirection: "row",
    gap: 16,
    paddingBottom: 16,
    paddingHorizontal: 20,
  },
  stepBack: {
    marginRight: -8,
  },
  stepItem: {
    alignItems: "center",
    flexDirection: "row",
    gap: 6,
  },
  stepDot: {
    alignItems: "center",
    backgroundColor: "#E4E7EC",
    borderRadius: 999,
    height: 22,
    justifyContent: "center",
    width: 22,
  },
  stepDotActive: {
    backgroundColor: colors.primary,
  },
  stepDotLabel: {
    color: colors.textMuted,
    fontSize: 11,
    fontWeight: "800",
  },
  stepDotLabelActive: {
    color: "#FFFFFF",
  },
  stepLabel: {
    color: colors.textSubtle,
    fontSize: 12.5,
    fontWeight: "600",
  },
  stepLabelActive: {
    color: colors.text,
  },
  disabledRow: {
    opacity: 0.55,
  },
  totalCard: {
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderColor: colors.border,
    borderRadius: 16,
    borderWidth: 1,
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 12,
    padding: 16,
  },
  totalLabel: {
    color: colors.textMuted,
    fontSize: 13.5,
    fontWeight: "600",
  },
  totalValue: {
    color: colors.text,
    fontSize: 20,
    fontWeight: "900",
  },
  doneCard: {
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderColor: colors.border,
    borderRadius: 20,
    borderWidth: 1,
    gap: 6,
    marginBottom: 16,
    padding: 24,
  },
  doneIcon: {
    alignItems: "center",
    backgroundColor: colors.primary,
    borderRadius: 999,
    height: 60,
    justifyContent: "center",
    marginBottom: 8,
    width: 60,
  },
  doneTitle: {
    color: colors.text,
    fontSize: 18,
    fontWeight: "800",
  },
  doneText: {
    color: colors.textMuted,
    fontSize: 13.5,
    textAlign: "center",
  },
  doneRef: {
    color: colors.primary,
    fontSize: 12.5,
    fontWeight: "700",
  },
  button: {
    borderRadius: 10,
    marginBottom: 10,
  },
  bottomBar: {
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderTopColor: colors.border,
    borderTopWidth: 1,
    flexDirection: "row",
    gap: 12,
    paddingHorizontal: 20,
    paddingTop: 12,
  },
  bottomLabel: {
    color: colors.text,
    flex: 1,
    fontSize: 14,
    fontWeight: "800",
  },
  bottomButton: {
    borderRadius: 10,
  },
});
