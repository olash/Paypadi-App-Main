import { useQueryClient } from "@tanstack/react-query";
import { router, useLocalSearchParams } from "expo-router";
import { CarFrontIcon, CheckIcon, UserRoundIcon } from "lucide-react-native";
import { useState } from "react";
import { View } from "react-native";
import { toast } from "sonner-native";

import { ActionButton } from "@/components/action-button";
import { Field } from "@/components/field";
import { PressableScale } from "@/components/pressable-scale";
import { Screen } from "@/components/screen";
import { Icon } from "@/components/ui/icon";
import { Text } from "@/components/ui/text";
import { api } from "@/lib/api";
import { errorMessage } from "@/lib/errors";
import { keys } from "@/lib/queries";
import { usePrefs } from "@/lib/store";
import { cn } from "@/lib/utils";

type Role = "commuter" | "driver";

const ROLES = [
  {
    role: "commuter" as const,
    icon: UserRoundIcon,
    title: "I'm a commuter",
    body: "Fund your wallet, pay fares by QR or cab number, and send money to friends. ₦5 per payment.",
  },
  {
    role: "driver" as const,
    icon: CarFrontIcon,
    title: "I'm a driver",
    body: "Receive fares instantly and get paid out to your bank account every day.",
  },
];

export default function RoleScreen() {
  const { name, email } = useLocalSearchParams<{ name: string; email: string }>();
  const qc = useQueryClient();
  const [role, setRole] = useState<Role | null>(null);
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    if (!role) return;
    setLoading(true);
    try {
      const res = await api.completeSignup(name, email, role);
      usePrefs.getState().set({ lastPhone: res.phone, lastFirstName: name.split(" ")[0] ?? null });
      if (role === "commuter" && code.trim()) {
        try {
          const applied = await api.applyReferralCode(code);
          toast.success(
            `${applied.referrer_name}'s code applied. You'll both get ₦200 after your first ₦1,000 in rides.`,
          );
        } catch (e) {
          // The account is already created; a bad referral code shouldn't block onboarding.
          toast.error(`${errorMessage(e)} You can add a code later in Settings.`);
        }
      }
      await qc.invalidateQueries({ queryKey: keys.profile });
      router.replace("/start");
    } catch (e) {
      toast.error(errorMessage(e));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Screen
      title="How will you use Paypadi?"
      subtitle="This decides what you see. It can't be changed later."
      footer={<ActionButton label="Continue" disabled={!role} loading={loading} onPress={submit} />}
    >
      <View className="gap-3" accessibilityRole="radiogroup">
        {ROLES.map((o) => {
          const selected = role === o.role;
          return (
            <PressableScale
              key={o.role}
              accessibilityRole="radio"
              accessibilityState={{ selected }}
              accessibilityLabel={o.title}
              onPress={() => setRole(o.role)}
              className={cn(
                "flex-row gap-4 rounded-3xl border-2 bg-card p-5",
                selected ? "border-link" : "border-transparent",
              )}
            >
              <View
                className={cn(
                  "size-12 items-center justify-center rounded-2xl",
                  selected ? "bg-primary" : "bg-secondary",
                )}
              >
                <Icon
                  as={o.icon}
                  size={24}
                  className={selected ? "text-primary-foreground" : "text-foreground"}
                />
              </View>
              <View className="flex-1 gap-1">
                <Text className="text-[17px] font-semibold">{o.title}</Text>
                <Text className="text-[15px] leading-5 text-muted-foreground">{o.body}</Text>
              </View>
              <View
                className={cn(
                  "size-6 items-center justify-center rounded-full border-2",
                  selected ? "border-primary bg-primary" : "border-input",
                )}
              >
                {selected ? (
                  <Icon as={CheckIcon} size={14} className="text-primary-foreground" />
                ) : null}
              </View>
            </PressableScale>
          );
        })}
        {role === "commuter" ? (
          <View className="mt-3">
            <Field
              label="Referral code (optional)"
              placeholder="e.g. ADA7K2"
              autoCapitalize="characters"
              autoCorrect={false}
              maxLength={10}
              value={code}
              onChangeText={(t) => setCode(t.toUpperCase().replace(/\s/g, ""))}
              hint="Got a code from a friend? You both get ₦200 after your first ₦1,000 in rides."
            />
          </View>
        ) : null}
      </View>
    </Screen>
  );
}
