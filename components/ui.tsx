import { MaterialCommunityIcons } from "@expo/vector-icons";
import type { ReactNode } from "react";
import { Pressable, ScrollView, StyleSheet, View, type StyleProp, type ViewStyle } from "react-native";
import { Text } from "react-native-paper";
import { getInitials } from "@/lib/format";

export const colors = {
  primary: "#0F6B64",
  primarySoft: "#E6F4F2",
  text: "#101828",
  textMuted: "#667085",
  textSubtle: "#98A2B3",
  border: "#E4E7EC",
  divider: "#EEF0F3",
  background: "#F6F7F9",
  danger: "#B42318",
  dangerSoft: "#FEF3F2",
  warning: "#B54708",
  warningSoft: "#FFF6E5",
  success: "#067647",
  successSoft: "#ECFDF3",
} as const;

export function Section({ title, right, children, style }: { title?: string; right?: ReactNode; children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return (
    <View style={[styles.section, style]}>
      {title || right ? (
        <View style={styles.sectionHeader}>
          {title ? <Text style={styles.sectionTitle}>{title}</Text> : <View />}
          {right}
        </View>
      ) : null}
      {children}
    </View>
  );
}

export function ListCard({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.listCard, style]}>{children}</View>;
}

export function ListRow({
  children,
  divider,
  onPress,
  style,
}: {
  children: ReactNode;
  divider?: boolean;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
}) {
  const rowStyle = [styles.listRow, divider && styles.listRowDivider, style];
  if (!onPress) return <View style={rowStyle}>{children}</View>;
  return (
    <Pressable style={({ pressed }) => [rowStyle, pressed && styles.pressed]} onPress={onPress}>
      {children}
    </Pressable>
  );
}

export function RowText({ title, subtitle, caption }: { title: string; subtitle?: string; caption?: string }) {
  return (
    <View style={styles.rowText}>
      <Text style={styles.rowTitle} numberOfLines={1}>
        {title}
      </Text>
      {subtitle ? <Text style={styles.rowSubtitle}>{subtitle}</Text> : null}
      {caption ? <Text style={styles.rowCaption}>{caption}</Text> : null}
    </View>
  );
}

export function InitialsAvatar({ name }: { name: string }) {
  return (
    <View style={styles.avatar}>
      <Text style={styles.avatarLabel}>{getInitials(name)}</Text>
    </View>
  );
}

export function IconBadge({ icon, color = colors.primary, bg = colors.primarySoft }: { icon: string; color?: string; bg?: string }) {
  return (
    <View style={[styles.iconBadge, { backgroundColor: bg }]}>
      <MaterialCommunityIcons name={icon as never} size={18} color={color} />
    </View>
  );
}

export function StatusChip({ label, color, bg }: { label: string; color: string; bg: string }) {
  return (
    <View style={[styles.chip, { backgroundColor: bg }]}>
      <Text style={[styles.chipLabel, { color }]}>{label}</Text>
    </View>
  );
}

export interface SegmentOption<T extends string> {
  value: T;
  label: string;
  count?: number;
}

export function SegmentedFilter<T extends string>({
  options,
  value,
  onChange,
}: {
  options: SegmentOption<T>[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.segments}>
      {options.map((option) => {
        const active = option.value === value;
        return (
          <Pressable
            key={option.value}
            style={[styles.segment, active && styles.segmentActive]}
            onPress={() => onChange(option.value)}
          >
            <Text style={[styles.segmentLabel, active && styles.segmentLabelActive]}>
              {option.label}
              {option.count !== undefined ? ` · ${option.count}` : ""}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

export function SummaryCard({ value, label, tone }: { value: string; label: string; tone?: "danger" | "warning" }) {
  const color = tone === "danger" ? colors.danger : tone === "warning" ? colors.warning : colors.text;
  return (
    <View style={styles.summaryCard}>
      <Text style={[styles.summaryValue, { color }]} numberOfLines={1} adjustsFontSizeToFit>
        {value}
      </Text>
      <Text style={styles.summaryLabel}>{label}</Text>
    </View>
  );
}

export function EmptyState({ icon = "magnify", label }: { icon?: string; label: string }) {
  return (
    <View style={styles.empty}>
      <MaterialCommunityIcons name={icon as never} size={28} color={colors.textSubtle} />
      <Text style={styles.emptyLabel}>{label}</Text>
    </View>
  );
}

export function Banner({ icon, label, tone = "info" }: { icon: string; label: string; tone?: "info" | "warning" | "danger" }) {
  const palette =
    tone === "danger"
      ? { color: colors.danger, bg: colors.dangerSoft }
      : tone === "warning"
        ? { color: colors.warning, bg: colors.warningSoft }
        : { color: colors.primary, bg: colors.primarySoft };
  return (
    <View style={[styles.banner, { backgroundColor: palette.bg }]}>
      <MaterialCommunityIcons name={icon as never} size={18} color={palette.color} />
      <Text style={[styles.bannerLabel, { color: palette.color }]}>{label}</Text>
    </View>
  );
}

export const sharedStyles = StyleSheet.create({
  screen: {
    backgroundColor: colors.background,
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 32,
  },
  searchbar: {
    backgroundColor: "#FFFFFF",
    borderColor: colors.border,
    borderRadius: 12,
    borderWidth: 1,
    elevation: 0,
  },
  searchbarInput: {
    fontSize: 14,
    minHeight: 0,
  },
  summaryRow: {
    flexDirection: "row",
    gap: 12,
    paddingHorizontal: 20,
    paddingBottom: 16,
  },
  rowMeta: {
    alignItems: "flex-end",
    gap: 4,
  },
  rowAmount: {
    color: colors.text,
    fontSize: 13.5,
    fontWeight: "700",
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
  modalHeader: {
    alignItems: "flex-start",
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  modalTitle: {
    color: colors.text,
    fontSize: 16,
    fontWeight: "800",
  },
  modalSubtitle: {
    color: colors.textMuted,
    fontSize: 12.5,
    marginTop: 2,
  },
});

const styles = StyleSheet.create({
  section: {
    paddingBottom: 16,
    paddingHorizontal: 20,
  },
  sectionHeader: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  sectionTitle: {
    color: colors.text,
    fontSize: 16,
    fontWeight: "800",
  },
  listCard: {
    backgroundColor: "#FFFFFF",
    borderColor: colors.border,
    borderRadius: 16,
    borderWidth: 1,
    overflow: "hidden",
  },
  listRow: {
    alignItems: "center",
    flexDirection: "row",
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 13,
  },
  listRowDivider: {
    borderBottomColor: colors.divider,
    borderBottomWidth: 1,
  },
  pressed: {
    backgroundColor: "#F9FAFB",
  },
  rowText: {
    flex: 1,
  },
  rowTitle: {
    color: colors.text,
    fontSize: 13.5,
    fontWeight: "700",
  },
  rowSubtitle: {
    color: colors.textMuted,
    fontSize: 12.5,
    marginTop: 1,
  },
  rowCaption: {
    color: colors.textSubtle,
    fontSize: 11,
    marginTop: 3,
  },
  avatar: {
    alignItems: "center",
    backgroundColor: "#F2F4F7",
    borderRadius: 999,
    height: 38,
    justifyContent: "center",
    width: 38,
  },
  avatarLabel: {
    color: "#475467",
    fontSize: 12.5,
    fontWeight: "700",
  },
  iconBadge: {
    alignItems: "center",
    borderRadius: 10,
    height: 38,
    justifyContent: "center",
    width: 38,
  },
  chip: {
    borderRadius: 999,
    paddingHorizontal: 9,
    paddingVertical: 3,
  },
  chipLabel: {
    fontSize: 11,
    fontWeight: "700",
  },
  segments: {
    gap: 8,
    paddingBottom: 12,
  },
  segment: {
    backgroundColor: "#FFFFFF",
    borderColor: colors.border,
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  segmentActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  segmentLabel: {
    color: "#344054",
    fontSize: 12.5,
    fontWeight: "700",
  },
  segmentLabelActive: {
    color: "#FFFFFF",
  },
  summaryCard: {
    backgroundColor: "#FFFFFF",
    borderColor: colors.border,
    borderRadius: 16,
    borderWidth: 1,
    flex: 1,
    padding: 16,
  },
  summaryValue: {
    fontSize: 20,
    fontWeight: "800",
  },
  summaryLabel: {
    color: colors.textMuted,
    fontSize: 12.5,
    marginTop: 4,
  },
  empty: {
    alignItems: "center",
    gap: 8,
    paddingVertical: 28,
  },
  emptyLabel: {
    color: colors.textMuted,
    fontSize: 13.5,
    textAlign: "center",
  },
  banner: {
    alignItems: "center",
    borderRadius: 12,
    flexDirection: "row",
    gap: 10,
    marginBottom: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  bannerLabel: {
    flex: 1,
    fontSize: 12.5,
    fontWeight: "600",
  },
});
