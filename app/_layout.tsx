import { Drawer } from "expo-router/drawer";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { useWindowDimensions } from "react-native";
import { PaperProvider } from "react-native-paper";
import { Provider as ReduxProvider } from "react-redux";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { AppDrawerContent } from "@/components/app-drawer-content";
import { store } from "@/store";

const TABLET_BREAKPOINT = 768;

export default function RootLayout() {
  const { width } = useWindowDimensions();
  const isTablet = width >= TABLET_BREAKPOINT;
  const drawerWidth = width * (isTablet ? 0.5 : 0.8);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <ReduxProvider store={store}>
          <PaperProvider>
            <Drawer
              screenOptions={{
                drawerStyle: { width: drawerWidth },
              }}
              drawerContent={(props) => <AppDrawerContent {...props} />}
            >
              <Drawer.Screen name="index" options={{ title: "Accueil" }} />
            </Drawer>
          </PaperProvider>
        </ReduxProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
