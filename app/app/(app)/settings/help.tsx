import { LEGAL } from "@/components/brand";
import { Row, Section } from "@/components/list";
import { Screen } from "@/components/screen";
import { Icon } from "@/components/ui/icon";
import { Text } from "@/components/ui/text";
import { haptic } from "@/lib/haptics";
import {
  ChevronDownIcon,
  MailIcon,
  MessageCircleIcon,
  MessageCircleWarningIcon,
} from "lucide-react-native";
import { router } from "expo-router";
import { FEES } from "@/lib/fees";
import { formatNaira, formatPhone } from "@/lib/format";
import * as React from "react";
import { Linking, Pressable, View } from "react-native";

const FAQS: { q: string; a: string }[] = [
  {
    q: "How do I add money?",
    a: "Go to Add money and transfer from any bank app to your personal Paypadi account number. It shows up in seconds. You can also pay by card, USSD or bank app through Paystack. Paystack’s fee is shown on the receipt.",
  },
  {
    q: "How do I pay a driver?",
    a: "Tap Pay and scan the driver's QR code, or type their cab number or phone number. Confirm with your PIN, Face ID or fingerprint.",
  },
  {
    q: "What does Paypadi charge?",
    a: `Commuters pay a ${formatNaira(FEES.commuterTx, { decimals: false })} Paypadi fee on each payment or transfer they send, shown before you confirm. Receiving money is free, and drivers pay no fee to receive fares. Drivers who keep SMS alerts on pay ${formatNaira(FEES.smsAlert, { decimals: false })} per SMS. Every receipt shows each fee and your balance after.`,
  },
  {
    q: "Can I withdraw my money?",
    a: "Commuter wallets are for paying fares and sending money to others, so they can't be withdrawn to a bank. Drivers can withdraw to their verified bank account.",
  },
  {
    q: "When do drivers get paid out?",
    a: "Drivers can withdraw anytime, and with automatic payout on, the balance is sent every night at 11pm. A ₦10–₦50 bank fee applies per payout.",
  },
  {
    q: "I paid the wrong person",
    a: "In-app payments are instant and can’t be reversed by us. Ask the person to send it back. If that fails, open the receipt and tap Report a problem.",
  },
  {
    q: "I forgot my PIN or password",
    a: "Settings → Security → Forgot transaction PIN. For your password, sign out and tap Forgot password on the sign-in screen.",
  },
  {
    q: "Is my money safe?",
    a: "Funds are held by Paystack, a licensed payment provider. Every payment needs your PIN or biometrics, and you can set a daily limit.",
  },
];

export default function Help() {
  const [open, setOpen] = React.useState<number | null>(0);

  return (
    <Screen title="Help & FAQs">
      <Section>
        {FAQS.map((item, i) => {
          const expanded = open === i;
          return (
            <Pressable
              key={item.q}
              accessibilityRole="button"
              accessibilityState={{ expanded }}
              onPress={() => {
                haptic.tap();
                setOpen(open !== i ? i : null);
              }}
              className="gap-2 px-4 py-4 active:bg-secondary"
            >
              <View className="flex-row items-center gap-3">
                <Text className="flex-1 text-[16px] font-medium">{item.q}</Text>
                <Icon
                  as={ChevronDownIcon}
                  size={18}
                  className="text-muted-foreground"
                  style={{ transform: [{ rotate: expanded ? "180deg" : "0deg" }] }}
                />
              </View>
              {expanded ? (
                <Text className="text-[15px] leading-6 text-muted-foreground">{item.a}</Text>
              ) : null}
            </Pressable>
          );
        })}
      </Section>
      <Section title="Still need help?">
        <Row
          icon={MessageCircleWarningIcon}
          label="Report a problem"
          sublabel="We reply within 24 hours"
          onPress={() => router.push("/settings/report-problem")}
        />
        <Row
          icon={MessageCircleIcon}
          label="Chat on WhatsApp"
          sublabel={formatPhone("+" + LEGAL.supportWhatsAppNumber)}
          onPress={() => Linking.openURL(LEGAL.supportWhatsApp)}
        />
        <Row
          icon={MailIcon}
          label="Email support"
          sublabel={LEGAL.supportEmail}
          onPress={() => Linking.openURL(`mailto:${LEGAL.supportEmail}`)}
        />
      </Section>
    </Screen>
  );
}
