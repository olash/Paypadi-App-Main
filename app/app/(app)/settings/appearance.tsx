import { Row, Section, SwitchRow } from "@/components/list";
import { Screen } from "@/components/screen";
import { Icon } from "@/components/ui/icon";
import { usePrefs } from "@/lib/store";
import { CheckIcon, EyeOffIcon, MoonIcon, SmartphoneIcon, SunIcon } from "lucide-react-native";
import * as React from "react";

const THEMES = [
  { value: "system", label: "Match phone", icon: SmartphoneIcon },
  { value: "light", label: "Light", icon: SunIcon },
  { value: "dark", label: "Dark", icon: MoonIcon },
] as const;

export default function Appearance() {
  const { theme, hideBalance, set } = usePrefs();

  return (
    <Screen title="Appearance">
      <Section title="Theme">
        {THEMES.map((option) => (
          <Row
            key={option.value}
            icon={option.icon}
            label={option.label}
            chevron={false}
            onPress={() => set({ theme: option.value })}
            right={
              theme === option.value ? (
                <Icon as={CheckIcon} size={20} className="text-link" />
              ) : null
            }
          />
        ))}
      </Section>
      <Section footer="Tap the balance on Home to show or hide it anytime.">
        <SwitchRow
          icon={EyeOffIcon}
          label="Hide balance by default"
          value={hideBalance}
          onValueChange={(v) => set({ hideBalance: v })}
        />
      </Section>
    </Screen>
  );
}
