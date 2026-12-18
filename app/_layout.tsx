import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Drawer } from "expo-router/drawer";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { useColorScheme } from "react-native";
import { PaperProvider } from "react-native-paper";
import { Provider as ReduxProvider } from "react-redux";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { AppDrawerContent } from "@/components/app-drawer-content";
import { OverdueDebtAlert } from "@/components/overdue-debt-alert";
import { UnloadingMockSync } from "@/components/unloading-mock-sync";
import { paperDarkTheme, paperLightTheme } from "@/constants/paper-theme";
import { useDrawerWidth } from "@/hooks/use-drawer-width";
import { store } from "@/store";
import { useAppSelector } from "@/store/hooks";

const hidden = { display: "none" } as const;

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const paperTheme = colorScheme === "dark" ? paperDarkTheme : paperLightTheme;

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <ReduxProvider store={store}>
          <PaperProvider theme={paperTheme}>
            <AppNavigator />
            <OverdueDebtAlert />
            <UnloadingMockSync />
          </PaperProvider>
        </ReduxProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

/** Drawer menu; entries depend on the agent's roles and permissions. */
function AppNavigator() {
  const colorScheme = useColorScheme();
  const paperTheme = colorScheme === "dark" ? paperDarkTheme : paperLightTheme;
  const drawerWidth = useDrawerWidth();
  const { permissions, roles } = useAppSelector((state) => state.auth);

  return (
    <Drawer
      screenOptions={{
        headerShown: false,
        drawerStyle: { width: drawerWidth },
        drawerType: "front",
        drawerActiveTintColor: "#101828",
        drawerInactiveTintColor: "#101828",
        drawerActiveBackgroundColor: paperTheme.colors.primaryContainer,
        drawerItemStyle: { borderRadius: 12, marginHorizontal: 8 },
        drawerLabelStyle: { fontWeight: "600" },
      }}
      drawerContent={(props) => <AppDrawerContent {...props} />}
    >
      <Drawer.Screen
        name="index"
        options={{
          title: "Accueil",
          drawerIcon: ({ color, size }) => (
            <MaterialCommunityIcons name="home-variant-outline" color={color as string} size={size} />
          ),
        }}
      />
      <Drawer.Screen
        name="nouvelle-vente"
        options={{
          title: "Nouvelle vente",
          drawerIcon: ({ color, size }) => (
            <MaterialCommunityIcons name="basket-plus-outline" color={color as string} size={size} />
          ),
        }}
      />
      <Drawer.Screen
        name="mes-ventes"
        options={{
          title: "Mes ventes",
          drawerIcon: ({ color, size }) => (
            <MaterialCommunityIcons name="chart-line" color={color as string} size={size} />
          ),
        }}
      />
      <Drawer.Screen
        name="mes-creances"
        options={{
          title: "Mes créances",
          drawerIcon: ({ color, size }) => (
            <MaterialCommunityIcons name="cash-multiple" color={color as string} size={size} />
          ),
        }}
      />
      <Drawer.Screen
        name="groupage"
        options={{
          title: "Groupage",
          drawerIcon: ({ color, size }) => (
            <MaterialCommunityIcons name="archive-outline" color={color as string} size={size} />
          ),
        }}
      />
      <Drawer.Screen
        name="trouver-colis"
        options={{
          title: "Trouver un colis",
          drawerIcon: ({ color, size }) => (
            <MaterialCommunityIcons name="magnify" color={color as string} size={size} />
          ),
        }}
      />
      <Drawer.Screen
        name="suivi-conteneurs"
        options={{
          title: "Suivi de conteneurs",
          drawerIcon: ({ color, size }) => (
            <MaterialCommunityIcons name="ferry" color={color as string} size={size} />
          ),
        }}
      />
      <Drawer.Screen
        name="clients"
        options={{
          title: "Clients",
          drawerIcon: ({ color, size }) => (
            <MaterialCommunityIcons name="account-group-outline" color={color as string} size={size} />
          ),
        }}
      />
      <Drawer.Screen
        name="notifications"
        options={{
          title: "Notifications",
          drawerIcon: ({ color, size }) => (
            <MaterialCommunityIcons name="bell-outline" color={color as string} size={size} />
          ),
        }}
      />
      <Drawer.Screen
        name="sortie-colis"
        options={{
          title: "Sortie de colis",
          ...(permissions.parcelExit ? {} : { drawerItemStyle: hidden }),
          drawerIcon: ({ color, size }) => (
            <MaterialCommunityIcons name="barcode-scan" color={color as string} size={size} />
          ),
        }}
      />
      <Drawer.Screen
        name="dechargement/index"
        options={{
          title: "Déchargement",
          ...(roles.includes("dechargeur") ? {} : { drawerItemStyle: hidden }),
          drawerIcon: ({ color, size }) => <MaterialCommunityIcons name="dolly" color={color as string} size={size} />,
        }}
      />
      <Drawer.Screen name="dechargement/[id]" options={{ title: "Déchargement", drawerItemStyle: hidden }} />
      <Drawer.Screen name="client/[id]" options={{ title: "Fiche client", drawerItemStyle: hidden }} />
      <Drawer.Screen
        name="profile"
        options={{
          title: "Profil",
          drawerItemStyle: hidden,
        }}
      />
    </Drawer>
  );
}
