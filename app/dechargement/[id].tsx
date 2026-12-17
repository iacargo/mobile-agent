import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useLocalSearchParams } from "expo-router";
import { type ReactNode, useState } from "react";
import { Modal, Pressable, ScrollView, StyleSheet, TextInput, useWindowDimensions, View } from "react-native";
import { Button, Searchbar, Text } from "react-native-paper";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { OnlineToggle } from "@/components/online-toggle";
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
  SummaryCard,
} from "@/components/ui";
import { formatDateTime, formatVolume, matches, newId } from "@/lib/format";
import { allClients } from "@/lib/mock-clients-data";
import { findGroupage } from "@/lib/mock-groupage-data";
import {
  canReopenToday,
  finalStateLabels,
  LineProgress,
  lineProgress,
  proposedFinalState,
  serverCall,
} from "@/lib/unloading";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { pushNotification } from "@/store/slices/notifications-slice";
import {
  FinalLineState,
  operationRecorded,
  pendingOps,
  sessionClosed,
  sessionReopened,
  UnloadingOp,
  UnloadingSession,
} from "@/store/slices/unloading-slice";

const finalStateColors: Record<FinalLineState, { text: string; bg: string }> = {
  complete: { text: colors.success, bg: colors.successSoft },
  partial: { text: colors.warning, bg: colors.warningSoft },
  absent: { text: colors.danger, bg: colors.dangerSoft },
};

export default function UnloadingSessionScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const dispatch = useAppDispatch();
  const { name, roles, permissions } = useAppSelector((state) => state.auth);
  const online = useAppSelector((state) => state.unloading.online);
  const session = useAppSelector((state) => state.unloading.sessions[id]);
  const groupage = findGroupage(id);

  const [query, setQuery] = useState("");
  const [quantityLine, setQuantityLine] = useState<LineProgress | null>(null);
  const [correctionLineId, setCorrectionLineId] = useState<string | null>(null);
  const [completedVisible, setCompletedVisible] = useState(false);
  const [closureVisible, setClosureVisible] = useState(false);

  if (!roles.includes("dechargeur")) {
    return (
      <Shell title="Déchargement">
        <EmptyState icon="lock-outline" label="Réservé aux agents déchargeurs." />
      </Shell>
    );
  }
  if (!groupage || !session) {
    return (
      <Shell title="Déchargement">
        <EmptyState icon="truck-cargo-container" label="Ce conteneur n'a pas de déchargement activé." />
      </Shell>
    );
  }

  const progress = lineProgress(session);
  const remainingLines = progress.filter((item) => !item.complete);
  const completedLines = progress.filter((item) => item.complete);
  const visibleLines = remainingLines.filter((item) =>
    matches(query, item.line.code, item.line.clientName, item.line.baleNumber, item.line.designation)
  );
  const expectedPieces = progress.reduce((sum, item) => sum + item.line.expectedQty, 0);
  const receivedPieces = progress.reduce((sum, item) => sum + item.received, 0);
  const pending = pendingOps(session).length;
  const isActive = session.status === "active";

  const record = (lineId: string, op: UnloadingOp) =>
    dispatch(
      operationRecorded({
        groupageId: id,
        operation: { ...op, id: newId("OP"), lineId, author: name, at: new Date().toISOString(), sync: "pending" },
      })
    );

  const correctionLine = correctionLineId ? session.lines[correctionLineId] : null;

  return (
    <Shell title={groupage.code} subtitle={`Conteneur ${groupage.containerNumber}`}>
      <ScrollView contentContainerStyle={sharedStyles.scrollContent} keyboardShouldPersistTaps="handled">
        <View style={sharedStyles.summaryRow}>
          <SummaryCard value={`${receivedPieces}/${expectedPieces}`} label="Pièces reçues" />
          <SummaryCard value={`${completedLines.length}/${progress.length}`} label="Lignes complètes" />
        </View>

        <Section>
          {!online ? (
            <Banner
              icon="wifi-off"
              tone="warning"
              label="Hors connexion : les saisies sont enregistrées sur le téléphone et seront synchronisées au retour du réseau."
            />
          ) : null}
          {pending > 0 ? (
            <Banner icon="cloud-upload-outline" label={`${pending} saisie(s) en attente de confirmation du serveur.`} />
          ) : null}
          {session.reopenings.length > 0 ? (
            <Banner
              icon="lock-open-variant-outline"
              tone="warning"
              label={`Rouvert le ${formatDateTime(session.reopenings.at(-1)!.at)} par ${session.reopenings.at(-1)!.by} : ${session.reopenings.at(-1)!.reason}`}
            />
          ) : null}
        </Section>

        {isActive ? (
          <>
            <Section>
              <View style={styles.toolbar}>
                <Searchbar
                  placeholder="Client, code colis ou n° de balle"
                  value={query}
                  onChangeText={setQuery}
                  style={[sharedStyles.searchbar, styles.toolbarSearch]}
                  inputStyle={sharedStyles.searchbarInput}
                />
                <Pressable style={styles.completedButton} onPress={() => setCompletedVisible(true)}>
                  <MaterialCommunityIcons name="check-all" size={18} color={colors.success} />
                  <Text style={styles.completedButtonLabel}>{completedLines.length}</Text>
                </Pressable>
              </View>
            </Section>

            <Section title={`Feuille de travail · ${remainingLines.length} restant`}>
              {visibleLines.length === 0 ? (
                <EmptyState
                  icon={remainingLines.length === 0 ? "check-decagram-outline" : "magnify"}
                  label={
                    remainingLines.length === 0
                      ? "Tous les colis attendus ont été reçus. Vous pouvez clôturer."
                      : "Aucun colis ne correspond à la recherche."
                  }
                />
              ) : (
                <ListCard>
                  {visibleLines.map((item, index) => (
                    <WorkLine
                      key={item.line.id}
                      item={item}
                      divider={index < visibleLines.length - 1}
                      onReceiveAll={() => record(item.line.id, { kind: "receive", quantity: item.remaining })}
                      onEnterQuantity={() => setQuantityLine(item)}
                      onCorrect={() => setCorrectionLineId(item.line.id)}
                    />
                  ))}
                </ListCard>
              )}
              <Text style={styles.hint}>
                Un reste n&apos;est jamais considéré comme manquant avant la clôture : le colis peut se trouver plus loin
                dans le conteneur.
              </Text>
            </Section>

            <Section>
              <Button
                mode="contained"
                icon="flag-checkered"
                style={styles.closeButton}
                onPress={() => setClosureVisible(true)}
              >
                Clôturer le déchargement
              </Button>
            </Section>
          </>
        ) : (
          <ClosedSummary session={session} progress={progress} />
        )}

        <CorrectionHistory session={session} />

        {!isActive ? (
          <ReopenSection
            session={session}
            allowed={permissions.reopenUnloading}
            online={online}
            onReopen={async (reason) => {
              const at = await serverCall(online, new Date().toISOString());
              dispatch(sessionReopened({ groupageId: id, by: name, at, reason }));
              dispatch(
                pushNotification({
                  id: `dech-reopen-${id}-${at}`,
                  type: "dechargement",
                  title: "Déchargement rouvert",
                  description: `${groupage.code} a été rouvert par ${name} : ${reason}`,
                  href: "/dechargement",
                })
              );
            }}
          />
        ) : null}
      </ScrollView>

      <QuantityModal
        item={quantityLine}
        onClose={() => setQuantityLine(null)}
        onSubmit={(quantity) => {
          if (quantityLine) record(quantityLine.line.id, { kind: "receive", quantity });
          setQuantityLine(null);
        }}
      />

      <CorrectionModal
        visible={correctionLine !== null}
        line={correctionLine}
        canEditCbm={permissions.editCbm}
        onClose={() => setCorrectionLineId(null)}
        onRecord={(op) => correctionLine && record(correctionLine.id, op)}
      />

      <SheetModal
        visible={completedVisible}
        title={`Colis entièrement déchargés · ${completedLines.length}`}
        onClose={() => setCompletedVisible(false)}
      >
        {completedLines.length === 0 ? (
          <EmptyState icon="package-variant" label="Aucun colis complet pour l'instant." />
        ) : (
          completedLines.map((item) => (
            <View key={item.line.id} style={styles.sheetRow}>
              <MaterialCommunityIcons name="check-circle" size={20} color={colors.success} />
              <RowText
                title={`${item.line.code} · ${item.line.designation}`}
                subtitle={`${item.line.clientName} · Balle ${item.line.baleNumber}`}
                caption={item.pendingQty > 0 ? `${item.pendingQty} pièce(s) en attente de synchro` : undefined}
              />
              <Text style={styles.qty}>
                {item.received}/{item.line.expectedQty}
              </Text>
            </View>
          ))
        )}
      </SheetModal>

      <ClosureModal
        visible={closureVisible}
        progress={progress}
        online={online}
        pending={pending}
        onClose={() => setClosureVisible(false)}
        onConfirm={async (finalStates) => {
          const at = await serverCall(online, new Date().toISOString());
          dispatch(sessionClosed({ groupageId: id, by: name, at, finalStates }));
          dispatch(
            pushNotification({
              id: `dech-end-${id}-${at}`,
              type: "dechargement",
              title: "Déchargement terminé",
              description: `${groupage.code} a été clôturé par ${name}. Le rapport sera généré par le serveur.`,
              href: "/dechargement",
            })
          );
          setClosureVisible(false);
        }}
      />
    </Shell>
  );
}

function Shell({ title, subtitle, children }: { title: string; subtitle?: string; children: ReactNode }) {
  return (
    <SafeAreaView style={sharedStyles.screen} edges={["left", "right"]}>
      <StatusBarFrame />
      <ScreenHeader title={title} subtitle={subtitle} back right={<OnlineToggle />} />
      {children}
    </SafeAreaView>
  );
}

function WorkLine({
  item,
  divider,
  onReceiveAll,
  onEnterQuantity,
  onCorrect,
}: {
  item: LineProgress;
  divider: boolean;
  onReceiveAll: () => void;
  onEnterQuantity: () => void;
  onCorrect: () => void;
}) {
  const { line, received, remaining, pendingQty } = item;
  return (
    <View style={[styles.workLine, divider && styles.divider]}>
      <View style={styles.workHeader}>
        <RowText
          title={`${line.code} · ${line.designation}`}
          subtitle={`${line.clientName} · Balle ${line.baleNumber}`}
          caption={`CBM d'origine ${formatVolume(line.cbmOrigin)}${
            line.cbmCurrent !== line.cbmOrigin ? ` · modifié ${formatVolume(line.cbmCurrent)}` : ""
          }`}
        />
        <View style={sharedStyles.rowMeta}>
          <Text style={styles.qty}>
            {received}/{line.expectedQty}
          </Text>
          <Text style={styles.remaining}>reste {remaining}</Text>
        </View>
      </View>
      <View style={styles.progressTrack}>
        <View style={[styles.progressFill, { width: `${(received / line.expectedQty) * 100}%` }]} />
      </View>
      {pendingQty > 0 ? (
        <StatusChip label={`${pendingQty} en attente de synchro`} color={colors.warning} bg={colors.warningSoft} />
      ) : null}
      <View style={styles.workActions}>
        <Button mode="contained" compact icon="check" onPress={onReceiveAll} style={styles.actionButton}>
          Tout ({remaining})
        </Button>
        <Button mode="outlined" compact icon="numeric" onPress={onEnterQuantity} style={styles.actionButton}>
          Quantité
        </Button>
        <Button mode="text" compact icon="pencil-outline" onPress={onCorrect}>
          Corriger
        </Button>
      </View>
    </View>
  );
}

function SheetModal({
  visible,
  title,
  subtitle,
  onClose,
  children,
  footer,
}: {
  visible: boolean;
  title: string;
  subtitle?: string;
  onClose: () => void;
  children: ReactNode;
  footer?: ReactNode;
}) {
  const { height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <Pressable style={sharedStyles.modalBackdrop} onPress={onClose}>
        <Pressable
          style={[sharedStyles.modalSheet, { maxHeight: height * 0.85, paddingBottom: insets.bottom + 16 }]}
          onPress={() => {}}
        >
          <View style={sharedStyles.modalHeader}>
            <View style={styles.flex}>
              <Text style={sharedStyles.modalTitle}>{title}</Text>
              {subtitle ? <Text style={sharedStyles.modalSubtitle}>{subtitle}</Text> : null}
            </View>
            <Pressable onPress={onClose} hitSlop={8}>
              <MaterialCommunityIcons name="close" size={22} color={colors.textMuted} />
            </Pressable>
          </View>
          <ScrollView style={styles.sheetScroll} keyboardShouldPersistTaps="handled">
            {children}
          </ScrollView>
          {footer}
        </Pressable>
      </Pressable>
    </Modal>
  );
}

function QuantityModal({
  item,
  onClose,
  onSubmit,
}: {
  item: LineProgress | null;
  onClose: () => void;
  onSubmit: (quantity: number) => void;
}) {
  const [value, setValue] = useState("");
  const quantity = Number(value);
  const valid = item !== null && Number.isInteger(quantity) && quantity > 0 && quantity <= item.remaining;

  const close = () => {
    setValue("");
    onClose();
  };

  return (
    <SheetModal
      visible={item !== null}
      title="Quantité sortie du conteneur"
      subtitle={item ? `${item.line.code} · reçu ${item.received}/${item.line.expectedQty}` : undefined}
      onClose={close}
      footer={
        <Button
          mode="contained"
          disabled={!valid}
          style={styles.closeButton}
          onPress={() => {
            setValue("");
            onSubmit(quantity);
          }}
        >
          Enregistrer {valid ? `${quantity} pièce(s)` : ""}
        </Button>
      }
    >
      <TextInput
        style={styles.input}
        value={value}
        onChangeText={(text) => setValue(text.replace(/[^0-9]/g, ""))}
        keyboardType="number-pad"
        placeholder={item ? `1 à ${item.remaining}` : ""}
        placeholderTextColor={colors.textSubtle}
        autoFocus
      />
      {item && value !== "" && !valid ? (
        <Text style={styles.error}>La quantité doit être comprise entre 1 et {item.remaining} (reste à recevoir).</Text>
      ) : null}
      <Text style={styles.hint}>Chaque saisie s&apos;ajoute au cumul ; elle ne peut pas dépasser la quantité attendue.</Text>
    </SheetModal>
  );
}

function CorrectionModal({
  visible,
  line,
  canEditCbm,
  onClose,
  onRecord,
}: {
  visible: boolean;
  line: UnloadingSession["lines"][string] | null;
  canEditCbm: boolean;
  onClose: () => void;
  onRecord: (op: UnloadingOp) => void;
}) {
  const [bale, setBale] = useState("");
  const [clientQuery, setClientQuery] = useState("");
  const [cbm, setCbm] = useState("");

  const close = () => {
    setBale("");
    setClientQuery("");
    setCbm("");
    onClose();
  };

  if (!line) return null;

  const clients = clientQuery.trim().length >= 2 ? allClients.filter((client) => matches(clientQuery, client.name)) : [];
  const cbmValue = Number(cbm.replace(",", "."));
  const cbmValid = cbm !== "" && Number.isFinite(cbmValue) && cbmValue > 0 && cbmValue !== line.cbmCurrent;

  return (
    <SheetModal visible={visible} title="Corriger le colis" subtitle={`${line.code} · ${line.designation}`} onClose={close}>
      <Text style={styles.fieldLabel}>Numéro de balle (actuel : {line.baleNumber})</Text>
      <View style={styles.fieldRow}>
        <TextInput
          style={[styles.input, styles.flex]}
          value={bale}
          onChangeText={setBale}
          autoCapitalize="characters"
          placeholder="Nouveau numéro de balle"
          placeholderTextColor={colors.textSubtle}
        />
        <Button
          mode="contained"
          disabled={!bale.trim() || bale.trim() === line.baleNumber}
          onPress={() => {
            onRecord({ kind: "bale", previous: line.baleNumber, value: bale.trim() });
            setBale("");
          }}
        >
          OK
        </Button>
      </View>

      <Text style={styles.fieldLabel}>Client attribué (actuel : {line.clientName})</Text>
      <TextInput
        style={styles.input}
        value={clientQuery}
        onChangeText={setClientQuery}
        placeholder="Rechercher le bon client"
        placeholderTextColor={colors.textSubtle}
      />
      {clients.map((client) => (
        <Pressable
          key={client.id}
          style={styles.clientOption}
          disabled={client.id === line.clientId}
          onPress={() => {
            onRecord({
              kind: "client",
              previous: { id: line.clientId, name: line.clientName },
              value: { id: client.id, name: client.name },
            });
            setClientQuery("");
          }}
        >
          <Text style={[styles.clientOptionLabel, client.id === line.clientId && styles.muted]}>{client.name}</Text>
          <Text style={styles.muted}>{client.zone}</Text>
        </Pressable>
      ))}

      <Text style={styles.fieldLabel}>
        CBM · origine {formatVolume(line.cbmOrigin)}
        {line.cbmCurrent !== line.cbmOrigin ? ` · actuel ${formatVolume(line.cbmCurrent)}` : ""}
      </Text>
      {canEditCbm ? (
        <View style={styles.fieldRow}>
          <TextInput
            style={[styles.input, styles.flex]}
            value={cbm}
            onChangeText={setCbm}
            keyboardType="decimal-pad"
            placeholder="Nouveau CBM (m³)"
            placeholderTextColor={colors.textSubtle}
          />
          <Button
            mode="contained"
            disabled={!cbmValid}
            onPress={() => {
              onRecord({ kind: "cbm", previous: line.cbmCurrent, value: Math.round(cbmValue * 100) / 100 });
              setCbm("");
            }}
          >
            OK
          </Button>
        </View>
      ) : (
        <Banner
          icon="lock-outline"
          label="Le CBM d'origine est conservé. Sa modification exige une permission spécifique."
        />
      )}
      <Text style={styles.hint}>
        Chaque correction est tracée (ancienne et nouvelle valeur, auteur, date). Les corrections de balle ou de client
        ne modifient jamais le CBM.
      </Text>
    </SheetModal>
  );
}

function ClosureModal({
  visible,
  progress,
  online,
  pending,
  onClose,
  onConfirm,
}: {
  visible: boolean;
  progress: LineProgress[];
  online: boolean;
  pending: number;
  onClose: () => void;
  onConfirm: (finalStates: Record<string, FinalLineState>) => Promise<void>;
}) {
  const [confirmedIds, setConfirmedIds] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const incomplete = progress.filter((item) => !item.complete);
  const allConfirmed = incomplete.every((item) => confirmedIds.includes(item.line.id));
  const expected = progress.reduce((sum, item) => sum + item.line.expectedQty, 0);
  const received = progress.reduce((sum, item) => sum + item.received, 0);
  const cbmOrigin = progress.reduce((sum, item) => sum + item.line.cbmOrigin, 0);
  const cbmComplete = progress.filter((item) => item.complete).reduce((sum, item) => sum + item.line.cbmCurrent, 0);
  const partialCount = incomplete.filter((item) => item.received > 0).length;

  const blockers = [
    !online ? "Connexion au serveur requise pour clôturer." : null,
    pending > 0 ? `${pending} saisie(s) pas encore confirmée(s) par le serveur.` : null,
    !allConfirmed ? "Confirmez l'état de chaque colis incomplet." : null,
  ].filter((item): item is string => item !== null);

  const close = () => {
    setConfirmedIds([]);
    setError(null);
    onClose();
  };

  const submit = async () => {
    setSubmitting(true);
    setError(null);
    try {
      await onConfirm(Object.fromEntries(progress.map((item) => [item.line.id, proposedFinalState(item)])));
      setConfirmedIds([]);
    } catch {
      setError("La clôture a échoué : connexion au serveur requise.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SheetModal
      visible={visible}
      title="Clôturer le déchargement"
      subtitle="Les écarts deviennent définitifs à la clôture."
      onClose={close}
      footer={
        <View>
          {blockers.map((blocker) => (
            <Text key={blocker} style={styles.error}>
              • {blocker}
            </Text>
          ))}
          {error ? <Text style={styles.error}>{error}</Text> : null}
          <Button
            mode="contained"
            icon="flag-checkered"
            disabled={blockers.length > 0 || submitting}
            loading={submitting}
            style={styles.closeButton}
            onPress={submit}
          >
            Valider la clôture
          </Button>
        </View>
      }
    >
      <View style={styles.recapGrid}>
        <Recap label="Pièces attendues" value={String(expected)} />
        <Recap label="Pièces reçues" value={String(received)} />
        <Recap label="Pièces manquantes" value={String(expected - received)} tone={expected > received ? "danger" : undefined} />
        <Recap label="Colis complets" value={`${progress.length - incomplete.length}/${progress.length}`} />
        <Recap label="Partiels" value={String(partialCount)} />
        <Recap label="Absents" value={String(incomplete.length - partialCount)} />
      </View>
      <Text style={styles.fieldLabel}>CBM</Text>
      <Text style={styles.hint}>
        Déclaré à l&apos;origine : {formatVolume(cbmOrigin)} · associé aux colis complets : {formatVolume(cbmComplete)}.
        Le CBM des colis partiels n&apos;est pas établi (aucun prorata, aucune mesure).
      </Text>
      <Text style={styles.hint}>Appareils participants : 1/1 · synchronisation {pending === 0 ? "confirmée" : "en cours"}.</Text>

      {incomplete.length > 0 ? (
        <>
          <Text style={styles.fieldLabel}>Colis incomplets à confirmer · {incomplete.length}</Text>
          {incomplete.map((item) => {
            const state = proposedFinalState(item);
            const confirmed = confirmedIds.includes(item.line.id);
            return (
              <Pressable
                key={item.line.id}
                style={styles.sheetRow}
                onPress={() =>
                  setConfirmedIds((current) =>
                    confirmed ? current.filter((value) => value !== item.line.id) : [...current, item.line.id]
                  )
                }
              >
                <MaterialCommunityIcons
                  name={confirmed ? "checkbox-marked" : "checkbox-blank-outline"}
                  size={22}
                  color={confirmed ? colors.primary : colors.textSubtle}
                />
                <RowText
                  title={`${item.line.code} · ${item.line.clientName}`}
                  subtitle={`Reçu ${item.received}/${item.line.expectedQty} · manquant ${item.remaining}`}
                />
                <StatusChip
                  label={finalStateLabels[state]}
                  color={finalStateColors[state].text}
                  bg={finalStateColors[state].bg}
                />
              </Pressable>
            );
          })}
          <Pressable
            onPress={() => setConfirmedIds(allConfirmed ? [] : incomplete.map((item) => item.line.id))}
            style={styles.selectAll}
          >
            <Text style={styles.link}>{allConfirmed ? "Tout décocher" : "Tout confirmer"}</Text>
          </Pressable>
        </>
      ) : (
        <Banner icon="check-decagram-outline" label="Tous les colis sont complets." />
      )}
    </SheetModal>
  );
}

function Recap({ label, value, tone }: { label: string; value: string; tone?: "danger" }) {
  return (
    <View style={styles.recapCell}>
      <Text style={[styles.recapValue, tone === "danger" && { color: colors.danger }]}>{value}</Text>
      <Text style={styles.recapLabel}>{label}</Text>
    </View>
  );
}

function ClosedSummary({ session, progress }: { session: UnloadingSession; progress: LineProgress[] }) {
  const states = session.finalStates ?? {};
  const counts: Record<FinalLineState, number> = { complete: 0, partial: 0, absent: 0 };
  for (const item of progress) counts[states[item.line.id] ?? proposedFinalState(item)] += 1;
  const gaps = progress.filter((item) => (states[item.line.id] ?? "complete") !== "complete");

  return (
    <>
      <Section>
        <Banner
          icon="flag-checkered"
          label={`Clôturé le ${formatDateTime(session.closedAt!)} par ${session.closedBy}. Le rapport PDF est généré et diffusé par le serveur.`}
        />
        <View style={styles.recapGrid}>
          <Recap label="Complets" value={String(counts.complete)} />
          <Recap label="Partiels" value={String(counts.partial)} />
          <Recap label="Absents" value={String(counts.absent)} tone={counts.absent > 0 ? "danger" : undefined} />
        </View>
      </Section>
      {gaps.length > 0 ? (
        <Section title={`Écarts définitifs · ${gaps.length}`}>
          <ListCard>
            {gaps.map((item, index) => {
              const state = states[item.line.id];
              return (
                <ListRow key={item.line.id} divider={index < gaps.length - 1}>
                  <RowText
                    title={`${item.line.code} · ${item.line.designation}`}
                    subtitle={`${item.line.clientName} · reçu ${item.received}/${item.line.expectedQty}`}
                  />
                  <StatusChip
                    label={finalStateLabels[state]}
                    color={finalStateColors[state].text}
                    bg={finalStateColors[state].bg}
                  />
                </ListRow>
              );
            })}
          </ListCard>
        </Section>
      ) : null}
    </>
  );
}

function CorrectionHistory({ session }: { session: UnloadingSession }) {
  const corrections = session.operations.filter((op) => op.kind !== "receive").reverse();
  if (corrections.length === 0) return null;

  const describe = (op: UnloadingSession["operations"][number]) => {
    switch (op.kind) {
      case "bale":
        return `Balle ${op.previous} → ${op.value}`;
      case "client":
        return `Client ${op.previous.name} → ${op.value.name}`;
      case "cbm":
        return `CBM ${formatVolume(op.previous)} → ${formatVolume(op.value)}`;
      default:
        return "";
    }
  };

  return (
    <Section title={`Historique des corrections · ${corrections.length}`}>
      <ListCard>
        {corrections.map((op, index) => (
          <ListRow key={op.id} divider={index < corrections.length - 1}>
            <RowText
              title={`${session.lines[op.lineId]?.code ?? op.lineId} · ${describe(op)}`}
              subtitle={`${op.author} · ${formatDateTime(op.at)}`}
            />
            {op.sync === "pending" ? (
              <StatusChip label="En attente" color={colors.warning} bg={colors.warningSoft} />
            ) : null}
          </ListRow>
        ))}
      </ListCard>
    </Section>
  );
}

function ReopenSection({
  session,
  allowed,
  online,
  onReopen,
}: {
  session: UnloadingSession;
  allowed: boolean;
  online: boolean;
  onReopen: (reason: string) => Promise<void>;
}) {
  const [reason, setReason] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const sameDay = canReopenToday(session);

  if (!allowed || !sameDay) {
    return (
      <Section>
        <Text style={styles.hint}>
          {!sameDay
            ? "La réouverture n'est possible que le jour de la clôture."
            : "La réouverture exceptionnelle exige une permission spécifique."}
        </Text>
      </Section>
    );
  }

  return (
    <Section title="Réouverture exceptionnelle">
      <TextInput
        style={[styles.input, styles.multiline]}
        value={reason}
        onChangeText={setReason}
        placeholder="Motif de la réouverture (obligatoire)"
        placeholderTextColor={colors.textSubtle}
        multiline
      />
      {!online ? <Text style={styles.error}>Connexion au serveur requise.</Text> : null}
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <Button
        mode="outlined"
        icon="lock-open-variant-outline"
        disabled={!online || reason.trim().length < 5 || submitting}
        loading={submitting}
        style={styles.closeButton}
        onPress={async () => {
          setSubmitting(true);
          setError(null);
          try {
            await onReopen(reason.trim());
            setReason("");
          } catch {
            setError("La réouverture a échoué : connexion au serveur requise.");
          } finally {
            setSubmitting(false);
          }
        }}
      >
        Rouvrir le déchargement
      </Button>
    </Section>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  toolbar: {
    alignItems: "center",
    flexDirection: "row",
    gap: 10,
  },
  toolbarSearch: {
    flex: 1,
  },
  completedButton: {
    alignItems: "center",
    backgroundColor: colors.successSoft,
    borderRadius: 12,
    flexDirection: "row",
    gap: 4,
    height: 52,
    justifyContent: "center",
    paddingHorizontal: 12,
  },
  completedButtonLabel: {
    color: colors.success,
    fontSize: 14,
    fontWeight: "800",
  },
  workLine: {
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  divider: {
    borderBottomColor: colors.divider,
    borderBottomWidth: 1,
  },
  workHeader: {
    alignItems: "center",
    flexDirection: "row",
    gap: 12,
  },
  workActions: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  actionButton: {
    borderRadius: 8,
  },
  qty: {
    color: colors.text,
    fontSize: 15,
    fontWeight: "900",
  },
  remaining: {
    color: colors.textMuted,
    fontSize: 11.5,
  },
  progressTrack: {
    backgroundColor: "#EEF0F3",
    borderRadius: 999,
    height: 6,
    overflow: "hidden",
  },
  progressFill: {
    backgroundColor: colors.primary,
    height: 6,
  },
  hint: {
    color: colors.textMuted,
    fontSize: 12,
    lineHeight: 17,
    marginTop: 8,
  },
  closeButton: {
    borderRadius: 10,
    marginTop: 12,
  },
  sheetScroll: {
    flexGrow: 0,
  },
  sheetRow: {
    alignItems: "center",
    borderBottomColor: colors.divider,
    borderBottomWidth: 1,
    flexDirection: "row",
    gap: 12,
    paddingVertical: 10,
  },
  input: {
    backgroundColor: "#FFFFFF",
    borderColor: colors.border,
    borderRadius: 10,
    borderWidth: 1,
    color: colors.text,
    fontSize: 15,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  multiline: {
    minHeight: 70,
    textAlignVertical: "top",
  },
  error: {
    color: colors.danger,
    fontSize: 12.5,
    marginTop: 6,
  },
  fieldLabel: {
    color: colors.text,
    fontSize: 13,
    fontWeight: "800",
    marginBottom: 6,
    marginTop: 16,
  },
  fieldRow: {
    alignItems: "center",
    flexDirection: "row",
    gap: 8,
  },
  clientOption: {
    borderBottomColor: colors.divider,
    borderBottomWidth: 1,
    paddingVertical: 10,
  },
  clientOptionLabel: {
    color: colors.text,
    fontSize: 13.5,
    fontWeight: "700",
  },
  muted: {
    color: colors.textSubtle,
    fontSize: 12,
  },
  recapGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 4,
  },
  recapCell: {
    backgroundColor: "#F9FAFB",
    borderRadius: 12,
    flexBasis: "31%",
    flexGrow: 1,
    padding: 10,
  },
  recapValue: {
    color: colors.text,
    fontSize: 17,
    fontWeight: "900",
  },
  recapLabel: {
    color: colors.textMuted,
    fontSize: 11,
    marginTop: 2,
  },
  selectAll: {
    paddingVertical: 12,
  },
  link: {
    color: colors.primary,
    fontSize: 13,
    fontWeight: "700",
  },
});
