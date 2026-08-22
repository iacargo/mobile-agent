import { Text } from "react-native-paper";
import { SafeAreaView } from "react-native-safe-area-context";

export default function MesVentesScreen() {
  return (
    <SafeAreaView
      style={{ flex: 1, alignItems: "center", justifyContent: "center" }}
      edges={["top", "bottom", "left", "right"]}
    >
      <Text variant="bodyLarge">Mes ventes</Text>
    </SafeAreaView>
  );
}
