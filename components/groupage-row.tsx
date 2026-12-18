import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useState } from "react";
import { FlatList, Modal, Pressable, StyleSheet, useWindowDimensions, View } from "react-native";
import { Text } from "react-native-paper";
import { formatDate } from "@/lib/format";
import { findPort } from "@/lib/mock-sites-data";
import {
  containerContents,
  ContainerItem,
  Groupage,
  GroupageState,
  groupageStateLabels,
  timelineSteps,
} from "@/lib/mock-groupage-data";

function stepStatus(index: number, currentStep: number) {
  if (index < currentStep) return "done" as const;
  if (index === currentStep) return "current" as const;
  return "upcoming" as const;
}

export function GroupageRow({ groupage, state }: { groupage: Groupage; state: GroupageState }) {
  const [expanded, setExpanded] = useState(false);
  const [contentVisible, setContentVisible] = useState(false);
  const items = containerContents[groupage.id] ?? [];
  const { height: windowHeight } = useWindowDimensions();

  return (
    <View>
      <View style={styles.header}>
        <Pressable style={styles.headerMain} onPress={() => setContentVisible(true)}>
          <View style={styles.rowIcon}>
            <MaterialCommunityIcons name="truck-cargo-container" size={20} color="#0F6B64" />
          </View>
          <View style={styles.rowText}>
            <Text style={styles.rowTitle}>{groupage.code}</Text>
            <Text style={styles.rowSubtitle}>{groupage.containerNumber}</Text>
          </View>
        </Pressable>
        {state !== "acheminement" ? (
          <View style={[styles.stateBadge, state === "decharge" && styles.stateBadgeDone]}>
            <Text style={[styles.stateBadgeLabel, state === "decharge" && styles.stateBadgeLabelDone]}>
              {state === "decharge" ? "Déchargé" : "Arrivé"}
            </Text>
          </View>
        ) : groupage.isStopped ? (
          <View style={styles.stoppedBadge}>
            <MaterialCommunityIcons name="pause-circle-outline" size={14} color="#B54708" />
            <Text style={styles.stoppedBadgeLabel}>À l&apos;arrêt</Text>
          </View>
        ) : (
          <View style={styles.daysBadge}>
            <Text style={styles.daysBadgeLabel}>{groupage.daysUntilArrival} j</Text>
          </View>
        )}
        <Pressable
          style={styles.chevronButton}
          onPress={() => setExpanded((value) => !value)}
        >
          <MaterialCommunityIcons
            name={expanded ? "chevron-up" : "chevron-down"}
            size={20}
            color="#98A2B3"
          />
        </Pressable>
      </View>

      <Modal
        visible={contentVisible}
        animationType="slide"
        transparent
        onRequestClose={() => setContentVisible(false)}
      >
        <Pressable style={styles.modalBackdrop} onPress={() => setContentVisible(false)}>
          <Pressable
            style={[styles.modalSheet, { height: windowHeight * 0.75 }]}
            onPress={() => {}}
          >
            <View style={styles.modalHeader}>
              <View>
                <Text style={styles.modalTitle}>{groupage.code}</Text>
                <Text style={styles.modalSubtitle}>{groupage.containerNumber}</Text>
                <Text style={styles.modalSubtitle}>
                  {groupageStateLabels[state]}
                  {groupage.portArrivedAt
                    ? ` · Arrivé à ${findPort(groupage.arrivalPortId).name} le ${formatDate(groupage.portArrivedAt)}`
                    : ""}
                </Text>
              </View>
              <Pressable onPress={() => setContentVisible(false)}>
                <MaterialCommunityIcons name="close" size={22} color="#667085" />
              </Pressable>
            </View>
            <Text style={styles.modalSectionTitle}>
              Contenu du conteneur &middot; {items.length} colis
            </Text>
            <FlatList
              data={items}
              style={styles.modalList}
              contentContainerStyle={styles.modalListContent}
              keyExtractor={(item) => item.id}
              renderItem={({ item, index }: { item: ContainerItem; index: number }) => (
                <View
                  style={[
                    styles.modalItem,
                    index < items.length - 1 && styles.modalItemDivider,
                  ]}
                >
                  <View style={styles.rowText}>
                    <Text style={styles.rowTitle}>{item.designation}</Text>
                    <Text style={styles.rowSubtitle}>{item.client}</Text>
                  </View>
                  <View style={styles.modalItemMeta}>
                    <Text style={styles.modalQuantity}>x{item.quantity}</Text>
                    <Text style={styles.modalVolume}>{item.volume.toFixed(2)} m³</Text>
                  </View>
                </View>
              )}
            />
          </Pressable>
        </Pressable>
      </Modal>

      {expanded && (
        <View style={styles.timeline}>
          {timelineSteps.map((step, index) => {
            const status = stepStatus(index, groupage.currentStep);
            const isLast = index === timelineSteps.length - 1;
            const isStoppedHere = status === "current" && groupage.isStopped;
            const circleColor = isStoppedHere
              ? "#FFF6E5"
              : status === "upcoming"
                ? "#F2F4F7"
                : status === "current"
                  ? "#E6F4F2"
                  : "#0F6B64";
            const iconColor = isStoppedHere
              ? "#B54708"
              : status === "done"
                ? "#FFFFFF"
                : status === "current"
                  ? "#0F6B64"
                  : "#98A2B3";
            const labelColor = status === "upcoming" ? "#98A2B3" : "#101828";

            return (
              <View key={step.key} style={styles.timelineRow}>
                <View style={styles.timelineTrack}>
                  <View
                    style={[
                      styles.timelineDot,
                      { backgroundColor: circleColor },
                      status === "current" && styles.timelineDotCurrent,
                      isStoppedHere && styles.timelineDotStopped,
                    ]}
                  >
                    <MaterialCommunityIcons
                      name={isStoppedHere ? "pause-circle-outline" : (step.icon as never)}
                      size={14}
                      color={iconColor}
                    />
                  </View>
                  {!isLast && (
                    <View
                      style={[
                        styles.timelineLine,
                        { backgroundColor: status === "done" ? "#0F6B64" : "#E4E7EC" },
                      ]}
                    />
                  )}
                </View>
                <Text
                  style={[
                    styles.timelineLabel,
                    { color: labelColor, fontWeight: status === "current" ? "700" : "500" },
                  ]}
                >
                  {step.label}
                </Text>
              </View>
            );
          })}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    alignItems: "center",
    flexDirection: "row",
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 13,
  },
  headerMain: {
    alignItems: "center",
    flex: 1,
    flexDirection: "row",
    gap: 12,
  },
  rowIcon: {
    alignItems: "center",
    backgroundColor: "#E6F4F2",
    borderRadius: 10,
    height: 38,
    justifyContent: "center",
    width: 38,
  },
  rowText: {
    flex: 1,
  },
  rowTitle: {
    color: "#101828",
    fontSize: 13.5,
    fontWeight: "700",
  },
  rowSubtitle: {
    color: "#667085",
    fontSize: 12.5,
    marginTop: 1,
  },
  daysBadge: {
    backgroundColor: "#FEF3F2",
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  daysBadgeLabel: {
    color: "#B42318",
    fontSize: 12.5,
    fontWeight: "700",
  },
  stoppedBadge: {
    alignItems: "center",
    backgroundColor: "#FFF6E5",
    borderRadius: 999,
    flexDirection: "row",
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  stoppedBadgeLabel: {
    color: "#B54708",
    fontSize: 12.5,
    fontWeight: "700",
  },
  stateBadge: {
    backgroundColor: "#F2F4F7",
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  stateBadgeDone: {
    backgroundColor: "#ECFDF3",
  },
  stateBadgeLabel: {
    color: "#475467",
    fontSize: 12.5,
    fontWeight: "700",
  },
  stateBadgeLabelDone: {
    color: "#067647",
  },
  chevronButton: {
    padding: 4,
  },
  modalBackdrop: {
    backgroundColor: "rgba(16,24,40,0.4)",
    flex: 1,
    justifyContent: "flex-end",
  },
  modalSheet: {
    backgroundColor: "#FFFFFF",
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  modalList: {
    flex: 1,
  },
  modalListContent: {
    paddingBottom: 32,
  },
  modalHeader: {
    alignItems: "flex-start",
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 16,
  },
  modalTitle: {
    color: "#101828",
    fontSize: 16,
    fontWeight: "800",
  },
  modalSubtitle: {
    color: "#667085",
    fontSize: 12.5,
    marginTop: 2,
  },
  modalSectionTitle: {
    color: "#101828",
    fontSize: 13,
    fontWeight: "700",
    marginBottom: 8,
  },
  modalItem: {
    alignItems: "center",
    flexDirection: "row",
    paddingVertical: 12,
  },
  modalItemDivider: {
    borderBottomColor: "#EEF0F3",
    borderBottomWidth: 1,
  },
  modalItemMeta: {
    alignItems: "flex-end",
    gap: 2,
  },
  modalQuantity: {
    color: "#0F6B64",
    fontSize: 13.5,
    fontWeight: "700",
  },
  modalVolume: {
    color: "#667085",
    fontSize: 11.5,
  },
  timeline: {
    backgroundColor: "#FAFBFC",
    paddingBottom: 16,
    paddingHorizontal: 20,
    paddingTop: 4,
  },
  timelineRow: {
    flexDirection: "row",
  },
  timelineTrack: {
    alignItems: "center",
    width: 32,
  },
  timelineDot: {
    alignItems: "center",
    borderRadius: 999,
    height: 28,
    justifyContent: "center",
    width: 28,
  },
  timelineDotCurrent: {
    borderColor: "#0F6B64",
    borderWidth: 2,
  },
  timelineDotStopped: {
    borderColor: "#B54708",
  },
  timelineLine: {
    marginVertical: 2,
    width: 2,
    height: 22,
  },
  timelineLabel: {
    flex: 1,
    fontSize: 13,
    paddingBottom: 16,
    paddingLeft: 10,
    paddingTop: 4,
  },
});
