import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Drawer } from "expo-router/drawer";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { useColorScheme } from "react-native";
import { PaperProvider } from "react-native-paper";
import { Provider as ReduxProvider } from "react-redux";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { AppDrawerContent } from "@/components/app-drawer-content";
import { OverdueDebtAlert } from "@/components/overdue-debt-alert";
import { paperDarkTheme, paperLightTheme } from "@/constants/paper-theme";
import { useDrawerWidth } from "@/hooks/use-drawer-width";
import { store } from "@/store";

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const paperTheme = colorScheme === "dark" ? paperDarkTheme : paperLightTheme;
  const drawerWidth = useDrawerWidth();

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <ReduxProvider store={store}>
          <PaperProvider theme={paperTheme}>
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
                    <MaterialCommunityIcons
                      name="home-variant-outline"
                      color={color as string}
                      size={size}
                    />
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
                name="suivi-lome"
                options={{
                  title: "Suivi Lomé",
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
                    <MaterialCommunityIcons
                      name="account-group-outline"
                      color={color as string}
                      size={size}
                    />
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
                name="client/[id]"
                options={{ title: "Fiche client", drawerItemStyle: { display: "none" } }}
              />
              <Drawer.Screen
                name="profile"
                options={{
                  title: "Profil",
                  headerShown: true,
                  drawerItemStyle: { display: "none" },
                }}
              />
            </Drawer>
            <OverdueDebtAlert />
          </PaperProvider>
        </ReduxProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
