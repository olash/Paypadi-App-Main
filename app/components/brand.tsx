import { LOGO } from "@/components/logo-paths";
import { BRAND, THEME } from "@/lib/theme";
import { cn } from "@/lib/utils";
import { useColorScheme } from "nativewind";
import * as React from "react";
import { View } from "react-native";
import Svg, { Path } from "react-native-svg";

/** The Paypadi "p" symbol on its own. Defaults to the theme foreground colour. */
export function LogoSymbol({ size = 40, color }: { size?: number; color?: string }) {
  const { colorScheme } = useColorScheme();
  return (
    <Svg width={size} height={size} viewBox={LOGO.symbol.viewBox} accessibilityLabel="Paypadi">
      {LOGO.symbol.paths.map((d, i) => (
        <Path key={i} d={d} fill={color ?? THEME[colorScheme ?? "light"].foreground} />
      ))}
    </Svg>
  );
}

/** App-icon style mark: the symbol in ink on an amber rounded tile. */
export function LogoMark({ size = 44, className }: { size?: number; className?: string }) {
  return (
    <View
      accessibilityLabel="Paypadi"
      className={cn("items-center justify-center", className)}
      style={{
        width: size,
        height: size,
        borderRadius: size * 0.24,
        backgroundColor: BRAND.amber,
      }}
    >
      <LogoSymbol size={size * 0.78} color={BRAND.ink} />
    </View>
  );
}

/** Full horizontal lockup (symbol + "paypadi"), sized by height. */
export function Wordmark({ height = 30, color }: { height?: number; color?: string }) {
  const { colorScheme } = useColorScheme();
  const [, , vbWidth, vbHeight] = LOGO.lockup.viewBox.split(" ").map(Number);
  return (
    <Svg
      height={height}
      width={(height * vbWidth) / vbHeight}
      viewBox={LOGO.lockup.viewBox}
      accessibilityLabel="Paypadi"
    >
      {LOGO.lockup.paths.map((d, i) => (
        <Path key={i} d={d} fill={color ?? THEME[colorScheme ?? "light"].foreground} />
      ))}
    </Svg>
  );
}

export const LEGAL = {
  website: "https://paypadi-website-main.vercel.app",
  terms: "https://paypadi-website-main.vercel.app/legal.html#terms",
  privacy: "https://paypadi-website-main.vercel.app/legal.html#privacy",
  deleteAccount: "https://paypadi-website-main.vercel.app/legal.html#delete-account",
  supportEmail: "damilolash@gmail.com",
  supportWhatsAppNumber: "2348135975351",
  supportWhatsApp: "https://wa.me/2348135975351",
};
