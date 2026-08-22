import { MD3DarkTheme, MD3LightTheme } from "react-native-paper";

export const paperLightTheme = {
  ...MD3LightTheme,
  colors: {
    ...MD3LightTheme.colors,
    primary: "#0F6B64",
    onPrimary: "#FFFFFF",
    primaryContainer: "#E6F4F2",
    onPrimaryContainer: "#0B3C38",
  },
};

export const paperDarkTheme = {
  ...MD3DarkTheme,
  colors: {
    ...MD3DarkTheme.colors,
    primary: "#6FCFC5",
    onPrimary: "#00382F",
    primaryContainer: "#0F6B64",
    onPrimaryContainer: "#E6F4F2",
  },
};
