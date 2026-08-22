import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { Text } from "react-native-paper";
import { Groupage, timelineSteps } from "@/lib/mock-groupage-data";

function stepStatus(index: number, currentStep: number) {
  if (index < currentStep) return "done" as const;
  if (index === currentStep) return "current" as const;
  return "upcoming" as const;
}

export function GroupageRow({ groupage }: { groupage: Groupage }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <View>
      <Pressable style={styles.header} onPress={() => setExpanded((value) => !value)}>
        <View style={styles.rowIcon}>
          <MaterialCommunityIcons name="truck-cargo-container" size={20} color="#0F6B64" />
        </View>
        <View style={styles.rowText}>
          <Text style={styles.rowTitle}>{groupage.code}</Text>
          <Text style={styles.rowSubtitle}>{groupage.containerNumber}</Text>
        </View>
        {groupage.isStopped ? (
          <View style={styles.stoppedBadge}>
            <MaterialCommunityIcons name="pause-circle-outline" size={14} color="#B54708" />
            <Text style={styles.stoppedBadgeLabel}>À l&apos;arrêt</Text>
          </View>
        ) : (
          <View style={styles.daysBadge}>
            <Text style={styles.daysBadgeLabel}>{groupage.daysUntilArrival} j</Text>
          </View>
        )}
        <MaterialCommunityIcons
          name={expanded ? "chevron-up" : "chevron-down"}
          size={20}
          color="#98A2B3"
          style={styles.chevron}
        />
      </Pressable>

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
  chevron: {
    marginLeft: 2,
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
