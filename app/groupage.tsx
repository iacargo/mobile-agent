import { useMemo, useState } from "react";
import { ScrollView, View } from "react-native";
import { Searchbar } from "react-native-paper";
import { SafeAreaView } from "react-native-safe-area-context";
import { GroupageRow } from "@/components/groupage-row";
import { ScreenHeader } from "@/components/screen-header";
import { StatusBarFrame } from "@/components/status-bar-frame";
import { colors, EmptyState, ListCard, Section, SegmentedFilter, sharedStyles } from "@/components/ui";
import { useClosedUnloadingIds, useSiteGroupages } from "@/hooks/use-parcels";
import { matches } from "@/lib/format";
import { GroupageState, groupageState, groupageStateLabels } from "@/lib/mock-groupage-data";

type Filter = GroupageState | "tous";

const states: GroupageState[] = ["acheminement", "non_decharge", "decharge"];

export default function GroupageScreen() {
  const closedUnloadingIds = useClosedUnloadingIds();
  const siteGroupages = useSiteGroupages();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("tous");

  // Unpublished groupages (loaded this week) are never exposed on mobile (ICMA-18),
  // and the agent only sees those of their unloading site (ICMA-42).
  const withState = useMemo(
    () =>
      siteGroupages.map((groupage) => ({
        groupage,
        state: groupageState(groupage, closedUnloadingIds),
      })),
    [siteGroupages, closedUnloadingIds]
  );

  const counts = useMemo(() => {
    const result: Record<GroupageState, number> = { acheminement: 0, non_decharge: 0, decharge: 0 };
    for (const item of withState) result[item.state] += 1;
    return result;
  }, [withState]);

  const filtered = withState.filter(
    (item) =>
      (filter === "tous" || item.state === filter) &&
      matches(query, item.groupage.code, item.groupage.containerNumber)
  );

  return (
    <SafeAreaView style={sharedStyles.screen} edges={["left", "right"]}>
      <StatusBarFrame />
      <ScrollView contentContainerStyle={sharedStyles.scrollContent} keyboardShouldPersistTaps="handled">
        <ScreenHeader title="Groupage" />

        <Section>
          <Searchbar
            placeholder="Rechercher un groupage ou un conteneur"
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
              { value: "tous", label: "Tous", count: withState.length },
              ...states.map((state) => ({ value: state, label: groupageStateLabels[state], count: counts[state] })),
            ]}
          />
          {filtered.length === 0 ? (
            <EmptyState label="Aucun groupage trouvé." />
          ) : (
            <ListCard>
              {filtered.map((item, index) => (
                <View
                  key={item.groupage.id}
                  style={
                    index < filtered.length - 1 && { borderBottomColor: colors.divider, borderBottomWidth: 1 }
                  }
                >
                  <GroupageRow groupage={item.groupage} state={item.state} />
                </View>
              ))}
            </ListCard>
          )}
        </Section>
      </ScrollView>
    </SafeAreaView>
  );
}
