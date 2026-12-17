import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useMemo, useState } from "react";
import { FlatList, Modal, Pressable, ScrollView, StyleSheet, View } from "react-native";
import { useRouter } from "expo-router";
import { Button, Searchbar, Text } from "react-native-paper";
import { SafeAreaView } from "react-native-safe-area-context";
import { StatusBarFrame } from "@/components/status-bar-frame";
import { ScreenHeader } from "@/components/screen-header";
import { EmptyState, sharedStyles } from "@/components/ui";
import { matches } from "@/lib/format";
import { allClients, Client, myClientIds } from "@/lib/mock-clients-data";

function getInitials(name: string) {
  return name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

export default function ClientsScreen() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [selectedIds, setSelectedIds] = useState<string[]>(myClientIds);
  const [pickerVisible, setPickerVisible] = useState(false);
  const [pendingIds, setPendingIds] = useState<Set<string>>(new Set());

  const myClients = useMemo(
    () =>
      allClients.filter(
        (client) => selectedIds.includes(client.id) && matches(query, client.name, client.phone, client.zone)
      ),
    [selectedIds, query]
  );
  const availableClients = useMemo(
    () => allClients.filter((client) => !selectedIds.includes(client.id)),
    [selectedIds]
  );

  const openPicker = () => {
    setPendingIds(new Set());
    setPickerVisible(true);
  };

  const togglePending = (id: string) => {
    setPendingIds((current) => {
      const next = new Set(current);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const confirmSelection = () => {
    setSelectedIds((current) => [...current, ...pendingIds]);
    setPickerVisible(false);
  };

  return (
    <SafeAreaView style={styles.screen} edges={["left", "right"]}>
      <StatusBarFrame />
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <ScreenHeader
          title="Clients"
          right={
            <Pressable style={styles.addButton} onPress={openPicker}>
              <MaterialCommunityIcons name="plus" size={16} color="#0F6B64" />
              <Text style={styles.addButtonLabel}>Ajouter</Text>
            </Pressable>
          }
        />

        <View style={[styles.section, styles.searchSection]}>
          <Searchbar
            placeholder="Nom, téléphone ou zone"
            value={query}
            onChangeText={setQuery}
            style={sharedStyles.searchbar}
            inputStyle={sharedStyles.searchbarInput}
          />
        </View>

        <View style={styles.section}>
          {myClients.length === 0 ? (
            <EmptyState label="Aucun client trouvé." />
          ) : (
            <View style={styles.listCard}>
              {myClients.map((client, index) => (
                <Pressable
                  key={client.id}
                  style={[styles.listRow, index < myClients.length - 1 && styles.listRowDivider]}
                  onPress={() => router.push({ pathname: "/client/[id]", params: { id: client.id } })}
                >
                  <View style={styles.rowAvatar}>
                    <Text style={styles.rowAvatarLabel}>{getInitials(client.name)}</Text>
                  </View>
                  <View style={styles.rowText}>
                    <Text style={styles.rowTitle}>{client.name}</Text>
                    <Text style={styles.rowSubtitle}>
                      {client.zone} · {client.phone}
                    </Text>
                  </View>
                  <MaterialCommunityIcons name="chevron-right" size={20} color="#98A2B3" />
                </Pressable>
              ))}
            </View>
          )}
        </View>
      </ScrollView>

      <Modal
        visible={pickerVisible}
        animationType="slide"
        transparent
        onRequestClose={() => setPickerVisible(false)}
      >
        <Pressable style={styles.modalBackdrop} onPress={() => setPickerVisible(false)}>
          <Pressable style={styles.modalSheet} onPress={() => {}}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Sélectionner des clients</Text>
              <Pressable onPress={() => setPickerVisible(false)}>
                <MaterialCommunityIcons name="close" size={22} color="#667085" />
              </Pressable>
            </View>
            <FlatList
              data={availableClients}
              style={styles.modalList}
              contentContainerStyle={styles.modalListContent}
              keyExtractor={(client) => client.id}
              ListEmptyComponent={
                <Text style={styles.emptyLabel}>Tous les clients de l&apos;annuaire sont déjà dans votre liste.</Text>
              }
              renderItem={({ item, index }: { item: Client; index: number }) => {
                const selected = pendingIds.has(item.id);
                return (
                  <Pressable
                    style={[
                      styles.pickerRow,
                      index < availableClients.length - 1 && styles.listRowDivider,
                    ]}
                    onPress={() => togglePending(item.id)}
                  >
                    <View style={styles.rowAvatar}>
                      <Text style={styles.rowAvatarLabel}>{getInitials(item.name)}</Text>
                    </View>
                    <View style={styles.rowText}>
                      <Text style={styles.rowTitle}>{item.name}</Text>
                      <Text style={styles.rowSubtitle}>
                        {item.zone} · {item.phone}
                      </Text>
                    </View>
                    <MaterialCommunityIcons
                      name={selected ? "checkbox-marked-circle" : "checkbox-blank-circle-outline"}
                      size={22}
                      color={selected ? "#0F6B64" : "#98A2B3"}
                    />
                  </Pressable>
                );
              }}
            />
            <Button
              mode="contained"
              onPress={confirmSelection}
              disabled={pendingIds.size === 0}
              style={styles.submitButton}
            >
              Ajouter {pendingIds.size > 0 ? `(${pendingIds.size})` : ""}
            </Button>
          </Pressable>
        </Pressable>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    backgroundColor: "#F6F7F9",
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 24,
  },
  addButton: {
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 999,
    flexDirection: "row",
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  addButtonLabel: {
    color: "#0F6B64",
    fontSize: 13,
    fontWeight: "700",
  },
  section: {
    paddingHorizontal: 20,
  },
  searchSection: {
    paddingBottom: 16,
  },
  listCard: {
    backgroundColor: "#FFFFFF",
    borderColor: "#E4E7EC",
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
    borderBottomColor: "#EEF0F3",
    borderBottomWidth: 1,
  },
  rowAvatar: {
    alignItems: "center",
    backgroundColor: "#F2F4F7",
    borderRadius: 999,
    height: 38,
    justifyContent: "center",
    width: 38,
  },
  rowAvatarLabel: {
    color: "#475467",
    fontSize: 12.5,
    fontWeight: "700",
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
  modalBackdrop: {
    backgroundColor: "rgba(16,24,40,0.4)",
    flex: 1,
    justifyContent: "flex-end",
  },
  modalSheet: {
    backgroundColor: "#FFFFFF",
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    height: "75%",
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
    color: "#101828",
    fontSize: 16,
    fontWeight: "800",
  },
  modalList: {
    flex: 1,
  },
  modalListContent: {
    paddingBottom: 12,
  },
  pickerRow: {
    alignItems: "center",
    flexDirection: "row",
    gap: 12,
    paddingVertical: 12,
  },
  emptyLabel: {
    color: "#667085",
    fontSize: 13.5,
    paddingVertical: 24,
    textAlign: "center",
  },
  submitButton: {
    borderRadius: 10,
    marginBottom: 16,
    marginTop: 8,
  },
});
