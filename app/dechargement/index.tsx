import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useState } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import { Button, Text } from "react-native-paper";
import { SafeAreaView } from "react-native-safe-area-context";
import { OnlineToggle } from "@/components/online-toggle";
import { ScreenHeader } from "@/components/screen-header";
import { StatusBarFrame } from "@/components/status-bar-frame";
import { Banner, colors, EmptyState, Section, sharedStyles, StatusChip } from "@/components/ui";
import { formatDateTime, formatVolume } from "@/lib/format";
import { Groupage } from "@/lib/mock-groupage-data";
import { eligibleContainers, lineProgress, packingList, serverCall } from "@/lib/unloading";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { pushNotification } from "@/store/slices/notifications-slice";
import { sessionStarted, UnloadingSession } from "@/store/slices/unloading-slice";

export default function DechargementScreen() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { name, roles, siteId } = useAppSelector((state) => state.auth);
  const { online, sessions } = useAppSelector((state) => state.unloading);
  const [activatingId, setActivatingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  if (!roles.includes("dechargeur")) {
    return (
      <SafeAreaView style={sharedStyles.screen} edges={["left", "right"]}>
        <StatusBarFrame />
        <ScreenHeader title="Déchargement" />
        <EmptyState icon="lock-outline" label="Le menu Déchargement est réservé aux agents déchargeurs." />
      </SafeAreaView>
    );
  }

  const containers = eligibleContainers(sessions, siteId);

  const open = (groupage: Groupage) =>
    router.push({ pathname: "/dechargement/[id]", params: { id: groupage.id } });

  // Activation requires a live server confirmation: never offline (ICMA-22).
  const activate = async (groupage: Groupage) => {
    if (activatingId) return;
    setError(null);
    setActivatingId(groupage.id);
    try {
      const at = await serverCall(online, new Date().toISOString());
      dispatch(sessionStarted({ groupageId: groupage.id, lines: packingList(groupage.id), by: name, at }));
      dispatch(
        pushNotification({
          id: `dech-start-${groupage.id}-${at}`,
          type: "dechargement",
          title: "Déchargement démarré",
          description: `${groupage.code} · conteneur ${groupage.containerNumber}, démarré par ${name}.`,
          href: "/dechargement",
        })
      );
      open(groupage);
    } catch {
      setError("Connexion au serveur requise pour activer un conteneur.");
    } finally {
      setActivatingId(null);
    }
  };

  return (
    <SafeAreaView style={sharedStyles.screen} edges={["left", "right"]}>
      <StatusBarFrame />
      <ScrollView contentContainerStyle={sharedStyles.scrollContent}>
        <ScreenHeader title="Déchargement" subtitle="Conteneurs arrivés" right={<OnlineToggle />} />

        <Section>
          {!online ? (
            <Banner
              icon="wifi-off"
              tone="warning"
              label="Hors connexion : l'activation et la clôture sont impossibles. Les saisies restent possibles dans un déchargement en cours."
            />
          ) : null}
          {error ? <Banner icon="alert-circle-outline" tone="danger" label={error} /> : null}

          {containers.length === 0 ? (
            <EmptyState icon="truck-cargo-container" label="Aucun conteneur arrivé à décharger." />
          ) : (
            containers.map((groupage) => (
              <ContainerCard
                key={groupage.id}
                groupage={groupage}
                session={sessions[groupage.id]}
                activating={activatingId === groupage.id}
                disabled={activatingId !== null || !online}
                onActivate={() => activate(groupage)}
                onOpen={() => open(groupage)}
              />
            ))
          )}
        </Section>
      </ScrollView>
    </SafeAreaView>
  );
}

function ContainerCard({
  groupage,
  session,
  activating,
  disabled,
  onActivate,
  onOpen,
}: {
  groupage: Groupage;
  session?: UnloadingSession;
  activating: boolean;
  disabled: boolean;
  onActivate: () => void;
  onOpen: () => void;
}) {
  const lines = session ? lineProgress(session) : null;
  const expectedLines = session ? session.lineOrder.length : packingList(groupage.id).length;
  const totalCbm = packingList(groupage.id).reduce((sum, line) => sum + line.cbmOrigin, 0);
  const completeLines = lines?.filter((item) => item.complete).length ?? 0;

  const chip = !session
    ? { label: "À décharger", color: colors.textMuted, bg: "#F2F4F7" }
    : session.status === "active"
      ? { label: "En cours", color: colors.warning, bg: colors.warningSoft }
      : { label: "Clôturé", color: colors.success, bg: colors.successSoft };

  return (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <View style={styles.cardIcon}>
          <MaterialCommunityIcons name="truck-cargo-container" size={20} color={colors.primary} />
        </View>
        <View style={styles.cardText}>
          <Text style={styles.cardTitle}>{groupage.code}</Text>
          <Text style={styles.cardSubtitle}>
            {groupage.containerNumber} · {expectedLines} lignes · {formatVolume(totalCbm)}
          </Text>
        </View>
        <StatusChip label={chip.label} color={chip.color} bg={chip.bg} />
      </View>

      {session ? (
        <View style={styles.cardBody}>
          <Text style={styles.meta}>
            Démarré le {formatDateTime(session.startedAt)} par {session.startedBy}
          </Text>
          {session.closedAt && session.status === "closed" ? (
            <Text style={styles.meta}>
              Clôturé le {formatDateTime(session.closedAt)} par {session.closedBy}
            </Text>
          ) : null}
          <View style={styles.progressTrack}>
            <View style={[styles.progressFill, { width: `${(completeLines / Math.max(1, expectedLines)) * 100}%` }]} />
          </View>
          <Text style={styles.meta}>
            {completeLines}/{expectedLines} lignes complètes
          </Text>
        </View>
      ) : null}

      <View style={styles.cardActions}>
        {session ? (
          <Button mode={session.status === "active" ? "contained" : "outlined"} onPress={onOpen} style={styles.button}>
            {session.status === "active" ? "Reprendre" : "Voir le récapitulatif"}
          </Button>
        ) : (
          <Button
            mode="contained"
            icon="play"
            onPress={onActivate}
            loading={activating}
            disabled={disabled}
            style={styles.button}
          >
            Activer le déchargement
          </Button>
        )}
      </View>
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
    padding: 14,
  },
  cardHeader: {
    alignItems: "center",
    flexDirection: "row",
    gap: 12,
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
  },
  cardTitle: {
    color: colors.text,
    fontSize: 14,
    fontWeight: "800",
  },
  cardSubtitle: {
    color: colors.textMuted,
    fontSize: 12,
    marginTop: 2,
  },
  cardBody: {
    gap: 4,
    marginTop: 12,
  },
  meta: {
    color: colors.textMuted,
    fontSize: 12,
  },
  progressTrack: {
    backgroundColor: "#EEF0F3",
    borderRadius: 999,
    height: 6,
    marginVertical: 4,
    overflow: "hidden",
  },
  progressFill: {
    backgroundColor: colors.primary,
    height: 6,
  },
  cardActions: {
    marginTop: 12,
  },
  button: {
    borderRadius: 10,
  },
});
