import { useAuthorize } from "@/components/authorize";
import { Row, Section } from "@/components/list";
import { Screen } from "@/components/screen";
import { Icon } from "@/components/ui/icon";
import { api } from "@/lib/api";
import { errorMessage } from "@/lib/errors";
import { formatNaira } from "@/lib/format";
import { keys, useProfile } from "@/lib/queries";
import { useQueryClient } from "@tanstack/react-query";
import { CheckIcon } from "lucide-react-native";
import * as React from "react";
import { toast } from "sonner-native";

/** Daily limit choices, in kobo (₦20k, ₦50k, ₦100k, ₦200k, ₦500k). */
const LIMITS = [2000000, 5000000, 10000000, 20000000, 50000000];

export default function Limits() {
  const queryClient = useQueryClient();
  const authorize = useAuthorize();
  // The bytecode reads profile fields without a null check: this screen is only reachable
  // once the profile has loaded.
  const profile = useProfile().data!;

  async function choose(kobo: number) {
    if (kobo === profile.daily_limit) return;
    try {
      const res = await authorize({
        title: "Change daily limit",
        subtitle: `New limit: ${formatNaira(kobo, { decimals: false })} per day`,
        purpose: "sensitive",
        run: (pin: string) => api.setDailyLimit(kobo, pin),
      });
      if (!res) return;
      await queryClient.invalidateQueries({ queryKey: keys.profile });
      toast.success("Daily limit updated");
    } catch (e) {
      toast.error(errorMessage(e));
    }
  }

  return (
    <Screen
      title="Transaction limit"
      subtitle="The most you can send or pay in a day. A lower limit protects you if your phone is lost."
    >
      <Section footer="Resets at midnight. Top-ups and money you receive don't count.">
        {LIMITS.map((kobo) => (
          <Row
            key={kobo}
            label={formatNaira(kobo, { decimals: false })}
            onPress={() => choose(kobo)}
            chevron={false}
            right={
              kobo === profile.daily_limit ? (
                <Icon as={CheckIcon} size={20} className="text-link" />
              ) : null
            }
          />
        ))}
      </Section>
    </Screen>
  );
}
