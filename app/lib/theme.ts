import { DarkTheme, DefaultTheme, type Theme } from "expo-router/react-navigation";

export const THEME = {
  light: {
    background: "#f5f3f1",
    foreground: "#231a11",
    card: "#ffffff",
    primary: "#f39200",
    primaryForeground: "#150e07",
    muted: "#ebe8e4",
    mutedForeground: "#5d534a",
    destructive: "#b4312b",
    success: "#08795e",
    border: "#e8e6e3",
    link: "#935706",
  },
  dark: {
    background: "#150e07",
    foreground: "#f5f3f1",
    card: "#231a11",
    primary: "#f39200",
    primaryForeground: "#150e07",
    muted: "#332920",
    mutedForeground: "#a8a099",
    destructive: "#fe8477",
    success: "#3fc6a0",
    border: "#493f35",
    link: "#f39200",
  },
};

export const BRAND = {
  amber: "#f39200",
  ink: "#1a1714",
};

export const NAV_THEME: Record<"light" | "dark", Theme> = {
  light: {
    ...DefaultTheme,
    colors: {
      background: THEME.light.background,
      border: THEME.light.border,
      card: THEME.light.background,
      notification: THEME.light.destructive,
      primary: THEME.light.link,
      text: THEME.light.foreground,
    },
  },
  dark: {
    ...DarkTheme,
    colors: {
      background: THEME.dark.background,
      border: THEME.dark.border,
      card: THEME.dark.background,
      notification: THEME.dark.destructive,
      primary: THEME.dark.link,
      text: THEME.dark.foreground,
    },
  },
};
