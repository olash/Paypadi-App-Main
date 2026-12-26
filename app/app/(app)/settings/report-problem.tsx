import { ActionButton } from "@/components/action-button";
import { LEGAL } from "@/components/brand";
import { Screen } from "@/components/screen";
import { Icon } from "@/components/ui/icon";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Text } from "@/components/ui/text";
import { api } from "@/lib/api";
import { errorMessage } from "@/lib/errors";
import { haptic } from "@/lib/haptics";
import type { ProblemCategory } from "@/lib/types";
import { cn } from "@/lib/utils";
import * as Application from "expo-application";
import * as Device from "expo-device";
import { router, useLocalSearchParams } from "expo-router";
import { CheckIcon, MessageCircleIcon, ReceiptTextIcon } from "lucide-react-native";
import * as React from "react";
import { Linking, Platform, Pressable, View } from "react-native";
import { toast } from "sonner-native";

const CATEGORIES: { value: ProblemCategory; label: string }[] = [
  { value: "payment", label: "Payment or transfer" },
  { value: "top_up", label: "Adding money" },
  { value: "withdrawal", label: "Withdrawal" },
  { value: "account", label: "My account" },
  { value: "app", label: "The app" },
  { value: "other", label: "Something else" },
];

const MIN_LENGTH = 10;

export default function ReportProblem() {
  const params = useLocalSearchParams<{
    category?: ProblemCategory;
    entryId?: string;
    reference?: string;
  }>();
  const [category, setCategory] = React.useState<ProblemCategory | null>(params.category ?? null);
  const [message, setMessage] = React.useState("");
  const [sending, setSending] = React.useState(false);
  const [sent, setSent] = React.useState(false);
  const tooShort = message.trim().length < MIN_LENGTH;

  if (sent) {
    const whatsApp = () => {
      const text = params.reference
        ? `Hi Paypadi, I reported a problem with transaction ${params.reference}.`
        : "Hi Paypadi, I just reported a problem in the app.";
      Linking.openURL(`${LEGAL.supportWhatsApp}?text=${encodeURIComponent(text)}`);
    };

    return (
      <Screen
        footer={
          <>
            <ActionButton
              label="Also chat on WhatsApp"
              variant="secondary"
              icon={<Icon as={MessageCircleIcon} size={18} />}
              onPress={whatsApp}
            />
            <ActionButton label="Done" onPress={() => router.back()} />
          </>
        }
      >
        <View className="items-center gap-4 pt-16">
          <View className="size-20 items-center justify-center rounded-full bg-primary">
            <Icon as={CheckIcon} size={40} strokeWidth={3} className="text-primary-foreground" />
          </View>
          <Text className="text-center text-[24px] font-bold">Report sent</Text>
          <Text className="text-center text-[16px] leading-6 text-muted-foreground">
            Thanks for telling us. We usually reply within 24 hours by SMS, call or email.
            {"\n"}Your money is safe while we look into it.
          </Text>
        </View>
      </Screen>
    );
  }

  async function submit() {
    if (!category || tooShort) return;
    setSending(true);
    try {
      await api.reportProblem({
        category,
        message: message.trim(),
        entryId: params.entryId,
        reference: params.reference,
        appVersion: `${Application.nativeApplicationVersion ?? "?"} (${Application.nativeBuildVersion ?? "?"})`,
        // Platform.OS was inlined to "android" in the recovered (Android) bundle.
        device: `${Device.modelName ?? Platform.OS} · ${Platform.OS} ${Device.osVersion ?? ""}`
          .trim()
          .slice(0, 80),
      });
      haptic.success();
      setSent(true);
    } catch (e) {
      toast.error(errorMessage(e));
    } finally {
      setSending(false);
    }
  }

  return (
    <Screen
      title="Report a problem"
      subtitle="Tell us what went wrong and we'll sort it out."
      footer={
        <ActionButton
          label="Send report"
          loading={sending}
          disabled={!category || tooShort}
          onPress={submit}
        />
      }
    >
      {params.reference ? (
        <View className="mb-6 flex-row items-center gap-3 rounded-2xl bg-card px-4 py-3">
          <Icon as={ReceiptTextIcon} size={20} className="text-muted-foreground" />
          <View className="flex-1">
            <Text className="text-[13px] text-muted-foreground">About transaction</Text>
            <Text selectable className="text-[15px] font-medium">
              {params.reference}
            </Text>
          </View>
        </View>
      ) : null}
      <Text className="mb-3 text-sm font-medium text-muted-foreground">What's it about?</Text>
      <View accessibilityRole="radiogroup" className="mb-6 flex-row flex-wrap gap-2">
        {CATEGORIES.map((c) => {
          const selected = category === c.value;
          return (
            <Pressable
              key={c.value}
              accessibilityRole="radio"
              accessibilityState={{ checked: selected }}
              onPress={() => {
                haptic.tap();
                setCategory(c.value);
              }}
              className={cn(
                "min-h-[44px] justify-center rounded-full px-4",
                selected ? "bg-foreground" : "bg-secondary",
              )}
            >
              <Text className={cn("text-[15px] font-medium", selected && "text-background")}>
                {c.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
      <View className="gap-2">
        <Label nativeID="problem-message" className="text-sm font-medium text-muted-foreground">
          What happened?
        </Label>
        <Input
          aria-labelledby="problem-message"
          value={message}
          onChangeText={setMessage}
          multiline
          maxLength={2000}
          textAlignVertical="top"
          placeholder={
            params.reference
              ? "e.g. The driver says the fare didn’t arrive"
              : "Include the amount, time and who you paid if it’s about money"
          }
          className="min-h-[140px] rounded-2xl border border-input bg-card px-4 py-3 text-[17px] leading-6"
        />
        <Text className="text-[13px] text-muted-foreground">
          {tooShort && message.length > 0
            ? `A little more detail, please (at least ${MIN_LENGTH} characters)`
            : `${message.length}/2000`}
        </Text>
      </View>
      {!params.reference &&
      (category === "payment" || category === "top_up" || category === "withdrawal") ? (
        <Text className="mt-4 text-[14px] leading-5 text-muted-foreground">
          Tip: open the transaction in History and tap Report a problem on its receipt, so we can
          see exactly which one it is.
        </Text>
      ) : null}
    </Screen>
  );
}
