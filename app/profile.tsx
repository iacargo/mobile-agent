import { ScrollView, StyleSheet, View } from "react-native";
import { Avatar, RadioButton, Switch, Text } from "react-native-paper";
import { SafeAreaView } from "react-native-safe-area-context";
import { ScreenHeader } from "@/components/screen-header";
import { StatusBarFrame } from "@/components/status-bar-frame";
import { Banner, colors, ListCard, ListRow, RowText, Section, sharedStyles } from "@/components/ui";
import { getInitials } from "@/lib/format";
import { unloadingSites } from "@/lib/mock-sites-data";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { Permissions, Role, setSite, togglePermission, toggleRole } from "@/store/slices/auth-slice";

const roleLabels: { role: Role; label: string; description: string }[] = [
  { role: "commercial", label: "Commercial", description: "Ventes, créances, clients et colis" },
  { role: "dechargeur", label: "Agent déchargeur", description: "Accès au menu Déchargement" },
];

const permissionLabels: { key: keyof Permissions; label: string; description: string }[] = [
  { key: "parcelExit", label: "Sortie de colis", description: "Enregistrer la sortie physique" },
  { key: "editCbm", label: "Modification du CBM", description: "Pendant un déchargement" },
  { key: "reopenUnloading", label: "Réouverture de déchargement", description: "Le jour de la clôture" },
];

export default function ProfileScreen() {
  const dispatch = useAppDispatch();
  const { name, cid, avatarUrl, roles, permissions, siteId } = useAppSelector((state) => state.auth);

  return (
    <SafeAreaView style={sharedStyles.screen} edges={["left", "right"]}>
      <StatusBarFrame />
      <ScrollView contentContainerStyle={sharedStyles.scrollContent}>
        <ScreenHeader title="Profil" back />

        <View style={styles.identity}>
          {avatarUrl ? (
            <Avatar.Image size={88} source={{ uri: avatarUrl }} />
          ) : (
            <Avatar.Text size={88} label={getInitials(name)} />
          )}
          <Text variant="titleLarge" style={styles.name}>
            {name}
          </Text>
          <Text variant="bodyMedium" style={styles.cid}>
            {cid}
          </Text>
        </View>

        <Section>
          <Banner
            icon="flask-outline"
            tone="warning"
            label="Mode démonstration : le site, les rôles et les permissions viendront du serveur une fois l'API connectée."
          />
        </Section>

        <Section title="Site de déchargement">
          <ListCard>
            {unloadingSites.map((site, index) => (
              <ListRow
                key={site.id}
                divider={index < unloadingSites.length - 1}
                onPress={() => {
                  dispatch(setSite(site.id));
                }}
              >
                <RowText title={site.name} subtitle={site.country} />
                <RadioButton
                  value={site.id}
                  status={siteId === site.id ? "checked" : "unchecked"}
                  onPress={() => {
                    dispatch(setSite(site.id));
                  }}
                />
              </ListRow>
            ))}
          </ListCard>
        </Section>

        <Section title="Rôles">
          <ListCard>
            {roleLabels.map((item, index) => (
              <ListRow key={item.role} divider={index < roleLabels.length - 1}>
                <RowText title={item.label} subtitle={item.description} />
                <Switch
                  value={roles.includes(item.role)}
                  onValueChange={() => {
                    dispatch(toggleRole(item.role));
                  }}
                />
              </ListRow>
            ))}
          </ListCard>
        </Section>

        <Section title="Permissions">
          <ListCard>
            {permissionLabels.map((item, index) => (
              <ListRow key={item.key} divider={index < permissionLabels.length - 1}>
                <RowText title={item.label} subtitle={item.description} />
                <Switch
                  value={permissions[item.key]}
                  onValueChange={() => {
                    dispatch(togglePermission(item.key));
                  }}
                />
              </ListRow>
            ))}
          </ListCard>
        </Section>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  identity: {
    alignItems: "center",
    paddingBottom: 20,
  },
  name: {
    color: colors.text,
    fontWeight: "bold",
    marginBottom: 2,
    marginTop: 12,
  },
  cid: {
    color: colors.textMuted,
  },
});
