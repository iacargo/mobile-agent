import { Text } from "react-native-paper";
import { SafeAreaView } from "react-native-safe-area-context";

export default function Index() {
  return (
    <SafeAreaView
      style={{
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
      }}
      edges={["top", "bottom", "left", "right"]}
    >
      <Text variant="bodyLarge">Edit app/index.tsx to edit this screen.</Text>
    </SafeAreaView>
  );
}
