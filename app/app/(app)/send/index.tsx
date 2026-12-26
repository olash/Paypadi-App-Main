import { ActionButton } from "@/components/action-button";
import { Field } from "@/components/field";
import { Section } from "@/components/list";
import { goToAmount } from "@/components/scanner";
import { Screen } from "@/components/screen";
import { Icon } from "@/components/ui/icon";
import { Text } from "@/components/ui/text";
import { api } from "@/lib/api";
import { errorMessage } from "@/lib/errors";
import { initials } from "@/lib/format";
import { useBeneficiaries } from "@/lib/queries";
import type { Beneficiary } from "@/lib/types";
import { router } from "expo-router";
import { ChevronRightIcon, StarIcon, UsersIcon } from "lucide-react-native";
import * as React from "react";
import { ActivityIndicator, Pressable, View } from "react-native";
import { toast } from "sonner-native";

export default function SendRecipient() {
  const [input, setInput] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(false);
  const [openingId, setOpeningId] = React.useState<string | null>(null);
  const beneficiaries = useBeneficiaries();

  const lookup = async () => {
    if (input.trim().length < 3) return;
    setLoading(true);
    setError(null);
    try {
      const recipient = await api.resolveAccount(input.trim());
      goToAmount(recipient);
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setLoading(false);
    }
  };

  const openBeneficiary = async (b: Beneficiary) => {
    setOpeningId(b.id);
    try {
      goToAmount(await api.resolveAccount(b.recipient_id));
    } catch (e) {
      toast.error(errorMessage(e));
    } finally {
      setOpeningId(null);
    }
  };

  return (
    <Screen
      title="Send or pay"
      subtitle="Enter a phone number, or a driver's cab number."
      footer={
        <ActionButton
          label="Continue"
          loading={loading}
          disabled={input.trim().length < 3}
          onPress={lookup}
        />
      }
    >
      <View className="gap-8">
        <Field
          label="Phone number or cab number"
          placeholder="0801 234 5678 or CAB045"
          autoCapitalize="characters"
          autoCorrect={false}
          autoFocus
          value={input}
          onChangeText={(text) => {
            setInput(text);
            setError(null);
          }}
          error={error}
          returnKeyType="search"
          onSubmitEditing={lookup}
        />
        {beneficiaries.data?.length ? (
          <View>
            <View className="mb-2 flex-row items-center justify-between">
              <Text className="ml-1 text-[13px] font-semibold uppercase tracking-wide text-muted-foreground">
                Beneficiaries
              </Text>
              <Pressable
                accessibilityRole="link"
                onPress={() => router.push("/beneficiaries")}
                hitSlop={8}
              >
                <Text className="text-[14px] font-semibold text-link">Manage</Text>
              </Pressable>
            </View>
            <Section>
              {beneficiaries.data.slice(0, 8).map((b) => (
                <Pressable
                  key={b.id}
                  accessibilityRole="button"
                  onPress={() => openBeneficiary(b)}
                  className="flex-row items-center gap-3 px-4 py-3 active:bg-secondary"
                >
                  <View className="size-10 items-center justify-center rounded-full bg-accent">
                    <Text className="text-[14px] font-semibold text-accent-foreground">
                      {initials(b.nickname ?? b.display_name)}
                    </Text>
                  </View>
                  <View className="flex-1">
                    <Text className="text-[16px] font-medium">{b.nickname ?? b.display_name}</Text>
                    {b.label ? (
                      <Text className="text-[13px] text-muted-foreground">{b.label}</Text>
                    ) : null}
                  </View>
                  {b.is_favorite ? (
                    <Icon as={StarIcon} size={16} className="text-warning" fill="currentColor" />
                  ) : null}
                  {openingId !== b.id ? (
                    <Icon as={ChevronRightIcon} size={18} className="text-muted-foreground" />
                  ) : (
                    <ActivityIndicator />
                  )}
                </Pressable>
              ))}
            </Section>
          </View>
        ) : (
          <View className="flex-row items-center gap-3 rounded-2xl bg-card p-4">
            <Icon as={UsersIcon} size={20} className="text-muted-foreground" />
            <Text className="flex-1 text-[14px] leading-5 text-muted-foreground">
              People you pay can be saved as beneficiaries for one-tap payments next time.
            </Text>
          </View>
        )}
      </View>
    </Screen>
  );
}
