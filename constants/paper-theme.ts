import { MD3DarkTheme, MD3LightTheme } from "react-native-paper";

export const paperLightTheme = {
  ...MD3LightTheme,
  colors: {
    ...MD3LightTheme.colors,
    primary: "#0D3B7A",
    onPrimary: "#FFFFFF",
    primaryContainer: "#D3E1FF",
    onPrimaryContainer: "#001B3D",
  },
};

export const paperDarkTheme = {
  ...MD3DarkTheme,
  colors: {
    ...MD3DarkTheme.colors,
    primary: "#AAC7FF",
    onPrimary: "#00234E",
    primaryContainer: "#0D3B7A",
    onPrimaryContainer: "#D3E1FF",
  },
};
