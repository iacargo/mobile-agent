import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useState } from "react";
import { Modal, Pressable, ScrollView, StyleSheet, View } from "react-native";
import { Button, Text, TextInput } from "react-native-paper";
import { SafeAreaView } from "react-native-safe-area-context";
import { ScreenHeader } from "@/components/screen-header";
import { Client, clients as initialClients } from "@/lib/mock-clients-data";

function getInitials(name: string) {
  return name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

export default function ClientsScreen() {
  const [clients, setClients] = useState<Client[]>(initialClients);
  const [formVisible, setFormVisible] = useState(false);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [zone, setZone] = useState("");

  const resetForm = () => {
    setName("");
    setPhone("");
    setZone("");
  };

  const handleAdd = () => {
    if (!name.trim()) return;
    setClients((current) => [
      { id: String(Date.now()), name: name.trim(), phone: phone.trim(), zone: zone.trim() },
      ...current,
    ]);
    resetForm();
    setFormVisible(false);
  };

  return (
    <SafeAreaView style={styles.screen} edges={["top", "left", "right"]}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <ScreenHeader title="Clients" />
          <Pressable style={styles.addButton} onPress={() => setFormVisible(true)}>
            <MaterialCommunityIcons name="plus" size={16} color="#FFFFFF" />
            <Text style={styles.addButtonLabel}>Ajouter</Text>
          </Pressable>
        </View>

        <View style={styles.section}>
          <View style={styles.listCard}>
            {clients.map((client, index) => (
              <View
                key={client.id}
                style={[styles.listRow, index < clients.length - 1 && styles.listRowDivider]}
              >
                <View style={styles.rowAvatar}>
                  <Text style={styles.rowAvatarLabel}>{getInitials(client.name)}</Text>
                </View>
                <View style={styles.rowText}>
                  <Text style={styles.rowTitle}>{client.name}</Text>
                  <Text style={styles.rowSubtitle}>
                    {client.zone}
                    {client.phone ? ` · ${client.phone}` : ""}
                  </Text>
                </View>
              </View>
            ))}
          </View>
        </View>
      </ScrollView>

      <Modal
        visible={formVisible}
        animationType="slide"
        transparent
        onRequestClose={() => setFormVisible(false)}
      >
        <Pressable style={styles.modalBackdrop} onPress={() => setFormVisible(false)}>
          <Pressable style={styles.modalSheet} onPress={() => {}}>
            <Text style={styles.modalTitle}>Nouveau client</Text>
            <TextInput
              mode="outlined"
              label="Nom"
              value={name}
              onChangeText={setName}
              style={styles.input}
            />
            <TextInput
              mode="outlined"
              label="Téléphone"
              value={phone}
              onChangeText={setPhone}
              keyboardType="phone-pad"
              style={styles.input}
            />
            <TextInput
              mode="outlined"
              label="Zone"
              value={zone}
              onChangeText={setZone}
              style={styles.input}
            />
            <Button mode="contained" onPress={handleAdd} style={styles.submitButton}>
              Enregistrer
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
  header: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
    paddingRight: 20,
  },
  addButton: {
    alignItems: "center",
    backgroundColor: "#0F6B64",
    borderRadius: 10,
    flexDirection: "row",
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  addButtonLabel: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "700",
  },
  section: {
    paddingHorizontal: 20,
    paddingTop: 4,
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
    gap: 12,
    paddingBottom: 32,
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  modalTitle: {
    color: "#101828",
    fontSize: 16,
    fontWeight: "800",
    marginBottom: 4,
  },
  input: {
    backgroundColor: "#FFFFFF",
  },
  submitButton: {
    borderRadius: 10,
    marginTop: 8,
  },
});
