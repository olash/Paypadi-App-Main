import { goToAmount } from "@/components/scanner";
import { Screen } from "@/components/screen";
import { Icon } from "@/components/ui/icon";
import { Text } from "@/components/ui/text";
import { EmptyState } from "@/components/wallet";
import { api } from "@/lib/api";
import { errorMessage } from "@/lib/errors";
import { initials } from "@/lib/format";
import { haptic } from "@/lib/haptics";
import { keys, useBeneficiaries } from "@/lib/queries";
import { supabase } from "@/lib/supabase";
import { useQueryClient } from "@tanstack/react-query";
import { MoreHorizontalIcon, StarIcon, UsersIcon } from "lucide-react-native";
import * as React from "react";
import { Alert, Pressable, View } from "react-native";
import { toast } from "sonner-native";

type Beneficiary = NonNullable<ReturnType<typeof useBeneficiaries>["data"]>[number];
type BeneficiaryPatch = { is_favorite?: boolean; nickname?: string | null };

export default function Beneficiaries() {
  const queryClient = useQueryClient();
  const q = useBeneficiaries();

  const refresh = () => queryClient.invalidateQueries({ queryKey: keys.beneficiaries });

  async function update(b: Beneficiary, patch: BeneficiaryPatch) {
    const { error } = await supabase.from("beneficiaries").update(patch).eq("id", b.id);
    if (error) toast.error("Couldn't update");
    refresh();
  }

  function remove(b: Beneficiary) {
    return Alert.alert(`Remove ${b.nickname ?? b.display_name}?`, undefined, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Remove",
        style: "destructive",
        onPress: async () => {
          await supabase.from("beneficiaries").delete().eq("id", b.id);
          refresh();
        },
      },
    ]);
  }

  function rename(b: Beneficiary) {
    if (!Alert.prompt) return toast("Renaming is available on iPhone for now");
    return Alert.prompt(
      "Nickname",
      `For ${b.display_name}`,
      (text) => update(b, { nickname: text.trim() || null }),
      "plain-text",
      b.nickname ?? "",
    );
  }

  async function pay(b: Beneficiary) {
    try {
      goToAmount(await api.resolveAccount(b.recipient_id));
    } catch (e) {
      toast.error(errorMessage(e));
    }
  }

  function actions(b: Beneficiary) {
    haptic.tap();
    const options = [
      "Pay",
      b.is_favorite ? "Remove from favourites" : "Add to favourites",
      "Rename",
      "Remove",
      "Cancel",
    ];
    const run = (i: number) =>
      [
        () => pay(b),
        () => update(b, { is_favorite: !b.is_favorite }),
        () => rename(b),
        () => remove(b),
      ][i]?.();
    // NOTE: the bytecode only wires Pay, favourite, Remove and Cancel into the alert;
    // "Rename" (run(2)) is not reachable from here in the shipped build.
    Alert.alert(b.nickname ?? b.display_name, undefined, [
      { text: "Pay", onPress: () => run(0) },
      { text: options[1], onPress: () => run(1) },
      { text: "Remove", style: "destructive", onPress: () => run(3) },
      { text: "Cancel", style: "cancel" },
    ]);
  }

  return (
    <Screen
      title="Beneficiaries"
      subtitle="Saved people and drivers you pay often. Favourites appear first."
    >
      {q.data?.length ? (
        <View className="overflow-hidden rounded-2xl bg-card">
          {q.data.map((b, i) => (
            <View key={b.id}>
              {i > 0 ? <View className="ml-16 h-hairline bg-border" /> : null}
              <Pressable
                accessibilityRole="button"
                accessibilityHint="Pay this person"
                onPress={() => pay(b)}
                onLongPress={() => actions(b)}
                className="flex-row items-center gap-3 px-4 py-3 active:bg-secondary"
              >
                <View className="size-10 items-center justify-center rounded-full bg-accent">
                  <Text className="text-[14px] font-semibold text-accent-foreground">
                    {initials(b.nickname ?? b.display_name)}
                  </Text>
                </View>
                <View className="flex-1">
                  <Text className="text-[16px] font-medium">{b.nickname ?? b.display_name}</Text>
                  <Text className="text-[13px] text-muted-foreground">
                    {[b.nickname ? b.display_name : null, b.label].filter(Boolean).join(" · ")}
                  </Text>
                </View>
                {b.is_favorite ? (
                  <Icon as={StarIcon} size={16} className="text-warning" fill="currentColor" />
                ) : null}
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Options for ${b.display_name}`}
                  hitSlop={10}
                  onPress={() => actions(b)}
                  className="p-1"
                >
                  <Icon as={MoreHorizontalIcon} size={20} className="text-muted-foreground" />
                </Pressable>
              </Pressable>
            </View>
          ))}
        </View>
      ) : (
        <EmptyState
          icon={UsersIcon}
          title="No beneficiaries yet"
          body="After you pay someone, tap “Save as beneficiary” to pay them in one tap next time."
        />
      )}
    </Screen>
  );
}
