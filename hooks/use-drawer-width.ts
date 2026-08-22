import { useWindowDimensions } from "react-native";

const TABLET_BREAKPOINT = 768;

export function useDrawerWidth() {
  const { width } = useWindowDimensions();
  const isTablet = width >= TABLET_BREAKPOINT;
  return width * (isTablet ? 0.5 : 0.8);
}
