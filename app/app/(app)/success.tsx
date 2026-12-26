import { ActionButton } from "@/components/action-button";
import { Icon } from "@/components/ui/icon";
import { Text } from "@/components/ui/text";
import { formatNaira } from "@/lib/format";
import { keys, useBeneficiaries } from "@/lib/queries";
import { supabase } from "@/lib/supabase";
import { useQueryClient } from "@tanstack/react-query";
import { router, useLocalSearchParams } from "expo-router";
import { CheckIcon } from "lucide-react-native";
import * as React from "react";
import { View } from "react-native";
import Animated, { FadeInDown, ZoomIn } from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";
import { toast } from "sonner-native";

type SuccessParams = {
  amount: string;
  entryId: string;
  name?: string;
  body?: string;
  recipientId?: string;
  label?: string;
};

export default function Success() {
  const params = useLocalSearchParams<SuccessParams>();
  const queryClient = useQueryClient();
  const beneficiaries = useBeneficiaries();
  const [saving, setSaving] = React.useState(false);

  const canSave =
    !!params.recipientId && !beneficiaries.data?.some((b) => b.recipient_id === params.recipientId);

  const save = async () => {
    setSaving(true);
    const { error } = await supabase.from("beneficiaries").insert({
      recipient_id: params.recipientId,
      display_name: params.name,
      label: params.label || null,
    });
    setSaving(false);
    if (error) return toast.error("Couldn't save beneficiary");
    toast.success(`${params.name} saved`);
    queryClient.invalidateQueries({ queryKey: keys.beneficiaries });
  };

  return (
    <SafeAreaView className="flex-1 bg-background">
      <View className="flex-1 items-center justify-center gap-6 px-8">
        <Animated.View
          entering={ZoomIn.springify().damping(14)}
          className="size-24 items-center justify-center rounded-full bg-primary"
        >
          <Icon as={CheckIcon} size={48} strokeWidth={3} className="text-primary-foreground" />
        </Animated.View>
        <Animated.View
          entering={FadeInDown.delay(150).duration(300)}
          className="items-center gap-2"
        >
          <Text
            className="text-[34px] font-extrabold tracking-tight"
            style={{ fontVariant: ["tabular-nums"] }}
          >
            {formatNaira(Number(params.amount), { decimals: false })}
          </Text>
          <Text className="text-center text-[17px] leading-6 text-muted-foreground">
            {params.body ?? `Sent to ${params.name}`}
          </Text>
        </Animated.View>
      </View>
      <Animated.View entering={FadeInDown.delay(250).duration(300)} className="gap-3 px-5 pb-3">
        {canSave ? (
          <ActionButton
            label="Save as beneficiary"
            variant="secondary"
            loading={saving}
            onPress={save}
          />
        ) : null}
        <ActionButton
          label="View receipt"
          variant="secondary"
          onPress={() =>
            router.replace({ pathname: "/receipt/[id]", params: { id: params.entryId } })
          }
        />
        <ActionButton label="Done" onPress={() => router.dismissTo("/")} />
      </Animated.View>
    </SafeAreaView>
  );
}
