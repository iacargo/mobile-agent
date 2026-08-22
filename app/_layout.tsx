import { Drawer } from "expo-router/drawer";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { useColorScheme } from "react-native";
import { PaperProvider } from "react-native-paper";
import { Provider as ReduxProvider } from "react-redux";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { AppDrawerContent } from "@/components/app-drawer-content";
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
                drawerStyle: { width: drawerWidth },
              }}
              drawerContent={(props) => <AppDrawerContent {...props} />}
            >
              <Drawer.Screen name="index" options={{ title: "Accueil" }} />
              <Drawer.Screen
                name="profile"
                options={{
                  title: "Profil",
                  drawerItemStyle: { display: "none" },
                }}
              />
            </Drawer>
          </PaperProvider>
        </ReduxProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
